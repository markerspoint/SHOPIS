<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Inertia\Inertia;
use App\Models\Patient;
use App\Models\Medicine;
use App\Models\DispensingTransaction;
use App\Models\DispensingItem;
use App\Models\StockMovement;
use App\Models\AuditLog;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Auth;
use Carbon\Carbon;

class DispensingController extends Controller
{
    /**
     * Display the dispensing page with patients and active medicines.
     */
    public function index()
    {
        $patients = Patient::orderBy('name')->get();
        $medicines = Medicine::active()->orderBy('name')->get();
        
        // Generate a suggested transaction number
        $todayStr = Carbon::today()->format('Ymd');
        $countToday = DispensingTransaction::whereDate('created_at', Carbon::today())->count();
        $transactionNo = 'TX-' . $todayStr . '-' . str_pad($countToday + 1, 4, '0', STR_PAD_LEFT);

        return Inertia::render('Dispensing', [
            'patients' => $patients,
            'medicines' => $medicines,
            'suggestedTransactionNo' => $transactionNo,
        ]);
    }

    /**
     * Store a new dispensing transaction and adjust stock levels transactionally.
     */
    public function store(Request $request)
    {
        $request->validate([
            'patient_id' => 'nullable|exists:patients,id',
            'new_patient_name' => 'required_without:patient_id|string|max:255',
            'new_patient_address' => 'nullable|string',
            'new_patient_phone' => 'nullable|string|max:50',
            'date_dispensed' => 'required|date',
            'remarks' => 'nullable|string|max:255',
            'notes' => 'nullable|string',
            'items' => 'required|array|min:1',
            'items.*.medicine_id' => 'required|exists:medicines,id',
            'items.*.quantity' => 'required|integer|min:1',
        ]);

        try {
            $transactionNo = DB::transaction(function () use ($request) {
                // 1. Resolve Patient
                if ($request->patient_id) {
                    $patientId = $request->patient_id;
                    $patient = Patient::find($patientId);
                } else {
                    $patient = Patient::create([
                        'name' => $request->new_patient_name,
                        'address' => $request->new_patient_address,
                        'phone' => $request->new_patient_phone,
                    ]);
                    $patientId = $patient->id;

                    // Log new patient audit log
                    AuditLog::create([
                        'user_id' => Auth::id(),
                        'action' => 'create_patient',
                        'description' => "Created new patient '{$patient->name}' inline during dispensing.",
                        'ip_address' => $request->ip(),
                    ]);
                }

                // 2. Generate Transaction Number
                $todayStr = Carbon::today()->format('Ymd');
                $countToday = DispensingTransaction::whereDate('created_at', Carbon::today())->count();
                $txNo = 'TX-' . $todayStr . '-' . str_pad($countToday + 1, 4, '0', STR_PAD_LEFT);

                // 3. Create Transaction
                $transaction = DispensingTransaction::create([
                    'transaction_no' => $txNo,
                    'patient_id' => $patientId,
                    'date_dispensed' => $request->date_dispensed,
                    'pharmacist_id' => Auth::id(),
                    'remarks' => $request->remarks,
                    'notes' => $request->notes,
                ]);

                // 4. Process Items & Deduct Stocks
                $dispensedSummary = [];
                foreach ($request->items as $item) {
                    $medicine = Medicine::lockForUpdate()->find($item['medicine_id']);
                    $qty = $item['quantity'];

                    if ($medicine->current_stock < $qty) {
                        throw new \Exception("Insufficient stock for medicine '{$medicine->name}'. Current stock: {$medicine->current_stock}, requested: {$qty}.");
                    }

                    // Create Dispensing Item record
                    DispensingItem::create([
                        'dispensing_transaction_id' => $transaction->id,
                        'medicine_id' => $medicine->id,
                        'quantity' => $qty,
                    ]);

                    // Deduct stock
                    $medicine->decrement('current_stock', $qty);

                    // Create stock movement
                    StockMovement::create([
                        'medicine_id' => $medicine->id,
                        'type' => 'out',
                        'quantity' => $qty,
                        'reference_type' => 'dispensing',
                        'reference_id' => $transaction->id,
                        'date' => Carbon::now(),
                        'notes' => "Dispensed to Patient: {$patient->name}",
                        'user_id' => Auth::id(),
                    ]);

                    $dispensedSummary[] = "{$medicine->name} ({$qty})";
                }

                // 5. Create Audit Log
                $summaryStr = implode(', ', $dispensedSummary);
                AuditLog::create([
                    'user_id' => Auth::id(),
                    'action' => 'dispense',
                    'description' => "Dispensed medicines to patient '{$patient->name}'. Transaction: {$txNo}. Dispensed: {$summaryStr}.",
                    'ip_address' => $request->ip(),
                ]);

                return $txNo;
            });

            return redirect()->route('dashboard')->with('success', "Dispensing transaction {$transactionNo} completed successfully!");

        } catch (\Exception $e) {
            return back()->withErrors(['error' => $e->getMessage()]);
        }
    }
}
