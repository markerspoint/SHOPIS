<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Inertia\Inertia;
use App\Models\Patient;
use App\Models\DispensingTransaction;
use Carbon\Carbon;

class PatientController extends Controller
{
    /**
     * Display a listing of patient records.
     */
    public function index(Request $request)
    {
        // Fetch all patients with their total visits count
        $patients = Patient::withCount('dispensingTransactions')
            ->get()
            ->map(function ($patient) {
                $lastTx = $patient->dispensingTransactions()->orderByDesc('date_dispensed')->first();
                return [
                    'id' => $patient->id,
                    'name' => $patient->name,
                    'address' => $patient->address,
                    'phone' => $patient->phone,
                    'total_visits' => $patient->dispensing_transactions_count,
                    'last_visit' => $lastTx ? $lastTx->date_dispensed->format('Y-m-d') : 'Never',
                ];
            });

        $selectedPatient = null;
        $history = [];

        // If a specific patient is selected for details
        if ($request->has('patient_id')) {
            $patient = Patient::find($request->patient_id);
            if ($patient) {
                $firstTx = $patient->dispensingTransactions()->orderBy('date_dispensed')->first();
                $lastTx = $patient->dispensingTransactions()->orderByDesc('date_dispensed')->first();
                
                $selectedPatient = [
                    'id' => $patient->id,
                    'name' => $patient->name,
                    'address' => $patient->address,
                    'phone' => $patient->phone,
                    'total_visits' => $patient->dispensingTransactions()->count(),
                    'first_visit' => $firstTx ? $firstTx->date_dispensed->format('Y-m-d') : 'N/A',
                    'latest_visit' => $lastTx ? $lastTx->date_dispensed->format('Y-m-d') : 'N/A',
                ];

                // Fetch history
                $query = $patient->dispensingTransactions()->with(['items.medicine', 'pharmacist']);

                // Apply date filters
                $filter = $request->input('filter', 'all');
                if ($filter === 'today') {
                    $query->whereDate('date_dispensed', Carbon::today());
                } elseif ($filter === 'this_week') {
                    $query->whereBetween('date_dispensed', [Carbon::now()->startOfWeek(), Carbon::now()->endOfWeek()]);
                } elseif ($filter === 'this_month') {
                    $query->whereBetween('date_dispensed', [Carbon::now()->startOfMonth(), Carbon::now()->endOfMonth()]);
                } elseif ($filter === 'custom' && $request->has('start_date') && $request->has('end_date')) {
                    $query->whereBetween('date_dispensed', [$request->start_date, $request->end_date]);
                }

                $history = $query->orderByDesc('date_dispensed')->get()->flatMap(function ($tx) {
                    return $tx->items->map(function ($item) use ($tx) {
                        return [
                            'date' => $tx->date_dispensed->format('Y-m-d'),
                            'medicine' => $item->medicine ? $item->medicine->name : 'Unknown',
                            'generic_name' => $item->medicine ? $item->medicine->generic_name : 'Unknown',
                            'quantity' => $item->quantity,
                            'pharmacist' => $tx->pharmacist ? $tx->pharmacist->name : 'Unknown',
                            'remarks' => $tx->remarks,
                        ];
                    });
                });
            }
        }

        return Inertia::render('Patients', [
            'patients' => $patients,
            'selectedPatient' => $selectedPatient,
            'history' => $history,
            'filters' => [
                'patient_id' => $request->patient_id,
                'filter' => $request->input('filter', 'all'),
                'start_date' => $request->start_date,
                'end_date' => $request->end_date,
            ]
        ]);
    }
}
