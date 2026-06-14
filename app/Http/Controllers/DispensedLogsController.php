<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Inertia\Inertia;
use App\Models\Medicine;
use App\Models\DispensingItem;
use App\Models\AuditLog;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Carbon\Carbon;

class DispensedLogsController extends Controller
{
    /**
     * Display the dispensing logs, day/week/month reports, and the medicine catalog.
     */
    public function index(Request $request)
    {
        $searchQuery = $request->input('search', '');
        
        // 1. Get Paginated Dispensing Logs
        $logs = DispensingItem::with(['medicine', 'transaction.patient', 'transaction.pharmacist'])
            ->join('dispensing_transactions', 'dispensing_items.dispensing_transaction_id', '=', 'dispensing_transactions.id')
            ->join('medicines', 'dispensing_items.medicine_id', '=', 'medicines.id')
            ->join('patients', 'dispensing_transactions.patient_id', '=', 'patients.id')
            ->select('dispensing_items.*')
            ->when($searchQuery, function ($query, $search) {
                $query->where(function ($q) use ($search) {
                    $q->where('medicines.name', 'like', "%{$search}%")
                      ->orWhere('medicines.generic_name', 'like', "%{$search}%")
                      ->orWhere('patients.name', 'like', "%{$search}%")
                      ->orWhere('dispensing_transactions.transaction_no', 'like', "%{$search}%");
                });
            })
            ->orderBy('dispensing_transactions.date_dispensed', 'desc')
            ->orderBy('dispensing_items.id', 'desc')
            ->paginate(15)
            ->withQueryString()
            ->through(function ($item) {
                return [
                    'id' => $item->id,
                    'transaction_no' => $item->transaction->transaction_no,
                    'date_dispensed' => Carbon::parse($item->transaction->date_dispensed)->format('Y-m-d'),
                    'patient_name' => $item->transaction->patient->name,
                    'medicine_name' => $item->medicine->name,
                    'generic_name' => $item->medicine->generic_name,
                    'quantity' => $item->quantity,
                    'unit' => $item->medicine->unit,
                    'pharmacist_name' => $item->transaction->pharmacist ? $item->transaction->pharmacist->name : 'System',
                    'remarks' => $item->transaction->remarks,
                    'notes' => $item->transaction->notes,
                ];
            });

        // 2. Calculate Day, Week, Month summaries (total quantities)
        $today = Carbon::today();
        $startOfWeek = Carbon::now()->startOfWeek();
        $endOfWeek = Carbon::now()->endOfWeek();
        $startOfMonth = Carbon::now()->startOfMonth();
        $endOfMonth = Carbon::now()->endOfMonth();

        $todayQty = DispensingItem::join('dispensing_transactions', 'dispensing_items.dispensing_transaction_id', '=', 'dispensing_transactions.id')
            ->whereDate('dispensing_transactions.date_dispensed', $today)
            ->sum('quantity');

        $weekQty = DispensingItem::join('dispensing_transactions', 'dispensing_items.dispensing_transaction_id', '=', 'dispensing_transactions.id')
            ->whereBetween('dispensing_transactions.date_dispensed', [$startOfWeek, $endOfWeek])
            ->sum('quantity');

        $monthQty = DispensingItem::join('dispensing_transactions', 'dispensing_items.dispensing_transaction_id', '=', 'dispensing_transactions.id')
            ->whereBetween('dispensing_transactions.date_dispensed', [$startOfMonth, $endOfMonth])
            ->sum('quantity');

        // 3. Grouped breakdown of quantities dispensed per medicine for the report panel
        $todayBreakdown = DispensingItem::join('dispensing_transactions', 'dispensing_items.dispensing_transaction_id', '=', 'dispensing_transactions.id')
            ->join('medicines', 'dispensing_items.medicine_id', '=', 'medicines.id')
            ->whereDate('dispensing_transactions.date_dispensed', $today)
            ->select('medicines.name', 'medicines.generic_name', DB::raw('SUM(dispensing_items.quantity) as total_qty'))
            ->groupBy('medicines.id', 'medicines.name', 'medicines.generic_name')
            ->orderByDesc('total_qty')
            ->take(5)
            ->get();

        $weekBreakdown = DispensingItem::join('dispensing_transactions', 'dispensing_items.dispensing_transaction_id', '=', 'dispensing_transactions.id')
            ->join('medicines', 'dispensing_items.medicine_id', '=', 'medicines.id')
            ->whereBetween('dispensing_transactions.date_dispensed', [$startOfWeek, $endOfWeek])
            ->select('medicines.name', 'medicines.generic_name', DB::raw('SUM(dispensing_items.quantity) as total_qty'))
            ->groupBy('medicines.id', 'medicines.name', 'medicines.generic_name')
            ->orderByDesc('total_qty')
            ->take(5)
            ->get();

        $monthBreakdown = DispensingItem::join('dispensing_transactions', 'dispensing_items.dispensing_transaction_id', '=', 'dispensing_transactions.id')
            ->join('medicines', 'dispensing_items.medicine_id', '=', 'medicines.id')
            ->whereBetween('dispensing_transactions.date_dispensed', [$startOfMonth, $endOfMonth])
            ->select('medicines.name', 'medicines.generic_name', DB::raw('SUM(dispensing_items.quantity) as total_qty'))
            ->groupBy('medicines.id', 'medicines.name', 'medicines.generic_name')
            ->orderByDesc('total_qty')
            ->take(5)
            ->get();

        // 4. Fetch Medicine Catalog (for simple list/management of available drugs)
        $medicines = Medicine::orderBy('name')->get()->map(function ($med) {
            return [
                'id' => $med->id,
                'name' => $med->name,
                'generic_name' => $med->generic_name,
                'category' => $med->category,
                'unit' => $med->unit,
                'status' => $med->status,
            ];
        });

        return Inertia::render('DispensedLogs', [
            'logs' => $logs,
            'medicines' => $medicines,
            'filters' => [
                'search' => $searchQuery
            ],
            'reports' => [
                'today_qty' => (int) $todayQty,
                'week_qty' => (int) $weekQty,
                'month_qty' => (int) $monthQty,
                'today_breakdown' => $todayBreakdown,
                'week_breakdown' => $weekBreakdown,
                'month_breakdown' => $monthBreakdown,
            ]
        ]);
    }

    /**
     * Store a new medicine in the catalog.
     */
    public function storeMedicine(Request $request)
    {
        if (!Auth::user()->isAdmin()) {
            return back()->withErrors(['error' => 'Unauthorized. Administrator access required.']);
        }

        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'generic_name' => 'required|string|max:255',
            'category' => 'required|string|max:255',
            'unit' => 'required|string|max:50',
        ]);

        try {
            $medicine = Medicine::create([
                'name' => $validated['name'],
                'generic_name' => $validated['generic_name'],
                'category' => $validated['category'],
                'unit' => $validated['unit'],
                'current_stock' => 99999, // default stock count placeholder since inventory is removed
                'reorder_level' => 0,
                'status' => 'active',
            ]);

            AuditLog::create([
                'user_id' => Auth::id(),
                'action' => 'add_medicine',
                'description' => "Registered new drug catalog item '{$medicine->name}' (Generic: {$medicine->generic_name}).",
                'ip_address' => $request->ip(),
            ]);

            return back()->with('success', 'Medicine registered successfully in the catalog!');
        } catch (\Exception $e) {
            return back()->withErrors(['error' => $e->getMessage()]);
        }
    }

    /**
     * Update medicine details in the catalog.
     */
    public function updateMedicine(Request $request, Medicine $medicine)
    {
        if (!Auth::user()->isAdmin()) {
            return back()->withErrors(['error' => 'Unauthorized. Administrator access required.']);
        }

        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'generic_name' => 'required|string|max:255',
            'category' => 'required|string|max:255',
            'unit' => 'required|string|max:50',
            'status' => 'required|in:active,archived',
        ]);

        $medicine->update($validated);

        AuditLog::create([
            'user_id' => Auth::id(),
            'action' => 'edit_medicine',
            'description' => "Updated drug details for '{$medicine->name}' (ID: {$medicine->id}).",
            'ip_address' => $request->ip(),
        ]);

        return back()->with('success', 'Medicine updated successfully!');
    }

    /**
     * Archive/delete medicine.
     */
    public function destroyMedicine(Request $request, Medicine $medicine)
    {
        if (!Auth::user()->isAdmin()) {
            return back()->withErrors(['error' => 'Unauthorized. Administrator access required.']);
        }

        $medicine->update(['status' => 'archived']);

        AuditLog::create([
            'user_id' => Auth::id(),
            'action' => 'archive_medicine',
            'description' => "Archived medicine catalog item '{$medicine->name}' (ID: {$medicine->id}).",
            'ip_address' => $request->ip(),
        ]);

        return back()->with('success', 'Medicine archived successfully!');
    }
}
