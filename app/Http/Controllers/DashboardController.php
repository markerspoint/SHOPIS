<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Inertia\Inertia;
use App\Models\Patient;
use App\Models\Medicine;
use App\Models\DispensingTransaction;
use App\Models\DispensingItem;
use Carbon\Carbon;
use Illuminate\Support\Facades\DB;

class DashboardController extends Controller
{
    /**
     * Display the dashboard view.
     */
    public function index()
    {
        $today = Carbon::today();
        $startOfWeek = Carbon::now()->startOfWeek();
        $startOfMonth = Carbon::now()->startOfMonth();

        // 1. Summary Cards Data
        $patientsToday = DispensingTransaction::whereDate('date_dispensed', $today)->distinct('patient_id')->count('patient_id');
        $patientsWeek = DispensingTransaction::whereBetween('date_dispensed', [$startOfWeek, Carbon::now()])->distinct('patient_id')->count('patient_id');
        $patientsMonth = DispensingTransaction::whereBetween('date_dispensed', [$startOfMonth, Carbon::now()])->distinct('patient_id')->count('patient_id');

        $medicinesToday = (int) DispensingItem::whereHas('transaction', function ($q) use ($today) {
            $q->whereDate('date_dispensed', $today);
        })->sum('quantity');

        $medicinesWeek = (int) DispensingItem::whereHas('transaction', function ($q) use ($startOfWeek) {
            $q->whereBetween('date_dispensed', [$startOfWeek, Carbon::now()]);
        })->sum('quantity');

        $medicinesMonth = (int) DispensingItem::whereHas('transaction', function ($q) use ($startOfMonth) {
            $q->whereBetween('date_dispensed', [$startOfMonth, Carbon::now()]);
        })->sum('quantity');

        // Total unique patients and catalog size
        $totalPatients = Patient::count();
        $totalMedicines = Medicine::active()->count();

        // 2. Charts / Statistics

        // Daily Patient Visits & Daily Dispensed Medicines (last 14 days)
        $dailyVisits = [];
        $dailyDispensed = [];
        $labels14Days = [];
        
        for ($i = 13; $i >= 0; $i--) {
            $date = Carbon::today()->subDays($i);
            $labels14Days[] = $date->format('M d');
            
            $visits = DispensingTransaction::whereDate('date_dispensed', $date)->count();
            $dailyVisits[] = $visits;
            
            $dispensed = DispensingItem::whereHas('transaction', function ($q) use ($date) {
                $q->whereDate('date_dispensed', $date);
            })->sum('quantity');
            $dailyDispensed[] = (int) $dispensed;
        }

        // Top Dispensed Medicines (this month)
        $topMedicines = DispensingItem::select('medicine_id', DB::raw('SUM(quantity) as total_qty'))
            ->whereHas('transaction', function ($q) use ($startOfMonth) {
                $q->whereBetween('date_dispensed', [$startOfMonth, Carbon::now()]);
            })
            ->groupBy('medicine_id')
            ->orderByDesc('total_qty')
            ->with('medicine')
            ->take(5)
            ->get()
            ->map(function ($item) {
                return [
                    'name' => $item->medicine ? $item->medicine->name : 'Unknown',
                    'quantity' => (int) $item->total_qty,
                ];
            });

        // Monthly Dispensing Trend (last 6 months)
        $monthlyTrendLabels = [];
        $monthlyTrendValues = [];
        for ($i = 5; $i >= 0; $i--) {
            $monthStart = Carbon::now()->subMonths($i)->startOfMonth();
            $monthEnd = Carbon::now()->subMonths($i)->endOfMonth();
            $monthlyTrendLabels[] = $monthStart->format('F');
            
            $qty = DispensingItem::whereHas('transaction', function ($q) use ($monthStart, $monthEnd) {
                $q->whereBetween('date_dispensed', [$monthStart, $monthEnd]);
            })->sum('quantity');
            $monthlyTrendValues[] = (int) $qty;
        }

        // Therapeutic Class Distribution (Dispensed drugs grouped by category this month)
        $categoryDistribution = DispensingItem::join('medicines', 'dispensing_items.medicine_id', '=', 'medicines.id')
            ->whereHas('transaction', function ($q) use ($startOfMonth) {
                $q->whereBetween('date_dispensed', [$startOfMonth, Carbon::now()]);
            })
            ->select('medicines.category', DB::raw('SUM(dispensing_items.quantity) as total_qty'))
            ->groupBy('medicines.category')
            ->orderByDesc('total_qty')
            ->take(3)
            ->get()
            ->map(function ($item) {
                return [
                    'category' => $item->category,
                    'total_qty' => (int) $item->total_qty,
                ];
            });

        // 3. Quick Insights
        // Most Dispensed Drug This Month
        $mostDispensedThisMonthItem = DispensingItem::select('medicine_id', DB::raw('SUM(quantity) as total_qty'))
            ->whereHas('transaction', function ($q) use ($startOfMonth) {
                $q->whereBetween('date_dispensed', [$startOfMonth, Carbon::now()]);
            })
            ->groupBy('medicine_id')
            ->orderByDesc('total_qty')
            ->with('medicine')
            ->first();
            
        $mostDispensedDrugThisMonth = $mostDispensedThisMonthItem && $mostDispensedThisMonthItem->medicine 
            ? $mostDispensedThisMonthItem->medicine->name . ' (' . $mostDispensedThisMonthItem->total_qty . ')'
            : 'None';

        // Highest Patient Visit Day
        $highestVisitDayQuery = DispensingTransaction::select('date_dispensed', DB::raw('COUNT(*) as visit_count'))
            ->whereBetween('date_dispensed', [Carbon::now()->subDays(30), Carbon::now()])
            ->groupBy('date_dispensed')
            ->orderByDesc('visit_count')
            ->first();
            
        $highestPatientVisitDay = $highestVisitDayQuery 
            ? Carbon::parse($highestVisitDayQuery->date_dispensed)->format('M d, Y') . ' (' . $highestVisitDayQuery->visit_count . ' visits)'
            : 'None';

        $totalQuantityDispensed = (int) DispensingItem::sum('quantity');

        return Inertia::render('Dashboard', [
            'summary' => [
                'patientsToday' => $patientsToday,
                'patientsWeek' => $patientsWeek,
                'patientsMonth' => $patientsMonth,
                'medicinesToday' => $medicinesToday,
                'medicinesWeek' => $medicinesWeek,
                'medicinesMonth' => $medicinesMonth,
                'totalPatients' => $totalPatients,
                'totalMedicines' => $totalMedicines,
            ],
            'charts' => [
                'dailyLabels' => $labels14Days,
                'dailyVisits' => $dailyVisits,
                'dailyDispensed' => $dailyDispensed,
                'topMedicines' => $topMedicines,
                'monthlyTrendLabels' => $monthlyTrendLabels,
                'monthlyTrendValues' => $monthlyTrendValues,
                'categoryDistribution' => $categoryDistribution,
            ],
            'insights' => [
                'mostDispensedDrugThisMonth' => $mostDispensedDrugThisMonth,
                'highestPatientVisitDay' => $highestPatientVisitDay,
                'totalQuantityDispensed' => $totalQuantityDispensed,
            ]
        ]);
    }
}
