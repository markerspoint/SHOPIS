<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Inertia\Inertia;
use App\Models\Medicine;
use App\Models\StockMovement;
use App\Models\AuditLog;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Carbon\Carbon;

class MedicineController extends Controller
{
    /**
     * Display the inventory listing and stock history.
     */
    public function index(Request $request)
    {
        // Load all medicines (active and archived)
        $medicines = Medicine::orderBy('name')->get()->map(function ($med) {
            return [
                'id' => $med->id,
                'name' => $med->name,
                'generic_name' => $med->generic_name,
                'category' => $med->category,
                'unit' => $med->unit,
                'current_stock' => $med->current_stock,
                'reorder_level' => $med->reorder_level,
                'status' => $med->status,
                'is_low_stock' => $med->is_low_stock,
                'is_out_of_stock' => $med->is_out_of_stock,
            ];
        });

        $selectedMedicineHistory = [];
        $selectedMedicine = null;

        if ($request->has('history_medicine_id')) {
            $selectedMedicine = Medicine::find($request->history_medicine_id);
            if ($selectedMedicine) {
                $selectedMedicineHistory = StockMovement::where('medicine_id', $selectedMedicine->id)
                    ->with('user')
                    ->orderByDesc('date')
                    ->get()
                    ->map(function ($movement) {
                        return [
                            'id' => $movement->id,
                            'type' => $movement->type,
                            'quantity' => $movement->quantity,
                            'reference_type' => $movement->reference_type,
                            'date' => $movement->date->format('Y-m-d H:i:s'),
                            'notes' => $movement->notes,
                            'user' => $movement->user ? $movement->user->name : 'System',
                        ];
                    });
            }
        }

        return Inertia::render('Inventory', [
            'medicines' => $medicines,
            'selectedMedicine' => $selectedMedicine,
            'history' => $selectedMedicineHistory,
        ]);
    }

    /**
     * Store a newly created medicine.
     */
    public function store(Request $request)
    {
        if (!Auth::user()->isAdmin()) {
            return back()->withErrors(['error' => 'Unauthorized. Administrator access required.']);
        }

        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'generic_name' => 'required|string|max:255',
            'category' => 'required|string|max:255',
            'unit' => 'required|string|max:50',
            'reorder_level' => 'required|integer|min:0',
            'initial_stock' => 'required|integer|min:0',
        ]);

        try {
            DB::transaction(function () use ($validated, $request) {
                $medicine = Medicine::create([
                    'name' => $validated['name'],
                    'generic_name' => $validated['generic_name'],
                    'category' => $validated['category'],
                    'unit' => $validated['unit'],
                    'current_stock' => $validated['initial_stock'],
                    'reorder_level' => $validated['reorder_level'],
                    'status' => 'active',
                ]);

                if ($validated['initial_stock'] > 0) {
                    StockMovement::create([
                        'medicine_id' => $medicine->id,
                        'type' => 'in',
                        'quantity' => $validated['initial_stock'],
                        'reference_type' => 'manual_in',
                        'date' => Carbon::now(),
                        'notes' => 'Initial inventory setup',
                        'user_id' => Auth::id(),
                    ]);
                }

                AuditLog::create([
                    'user_id' => Auth::id(),
                    'action' => 'add_medicine',
                    'description' => "Added medicine '{$medicine->name}' with initial stock of {$medicine->current_stock}.",
                    'ip_address' => $request->ip(),
                ]);
            });

            return redirect()->route('inventory.index')->with('success', 'Medicine added successfully!');
        } catch (\Exception $e) {
            return back()->withErrors(['error' => $e->getMessage()]);
        }
    }

    /**
     * Update the specified medicine.
     */
    public function update(Request $request, Medicine $medicine)
    {
        if (!Auth::user()->isAdmin()) {
            return back()->withErrors(['error' => 'Unauthorized. Administrator access required.']);
        }

        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'generic_name' => 'required|string|max:255',
            'category' => 'required|string|max:255',
            'unit' => 'required|string|max:50',
            'reorder_level' => 'required|integer|min:0',
            'status' => 'required|in:active,archived',
        ]);

        $medicine->update($validated);

        AuditLog::create([
            'user_id' => Auth::id(),
            'action' => 'edit_medicine',
            'description' => "Updated medicine details for '{$medicine->name}' (ID: {$medicine->id}).",
            'ip_address' => $request->ip(),
        ]);

        return redirect()->route('inventory.index')->with('success', 'Medicine updated successfully!');
    }

    /**
     * Archive the specified medicine (instead of deleting).
     */
    public function destroy(Request $request, Medicine $medicine)
    {
        if (!Auth::user()->isAdmin()) {
            return back()->withErrors(['error' => 'Unauthorized. Administrator access required.']);
        }

        $medicine->update(['status' => 'archived']);

        AuditLog::create([
            'user_id' => Auth::id(),
            'action' => 'archive_medicine',
            'description' => "Archived medicine '{$medicine->name}' (ID: {$medicine->id}).",
            'ip_address' => $request->ip(),
        ]);

        return redirect()->route('inventory.index')->with('success', 'Medicine archived successfully!');
    }

    /**
     * Manually adjust medicine stock levels.
     */
    public function adjust(Request $request, Medicine $medicine)
    {
        if (!Auth::user()->isAdmin()) {
            return back()->withErrors(['error' => 'Unauthorized. Administrator access required.']);
        }

        $validated = $request->validate([
            'type' => 'required|in:in,out,adjustment',
            'quantity' => 'required|integer|min:0',
            'notes' => 'required|string|max:255',
        ]);

        try {
            DB::transaction(function () use ($validated, $medicine, $request) {
                $qty = $validated['quantity'];
                $type = $validated['type'];

                if ($type === 'in') {
                    $medicine->increment('current_stock', $qty);
                    $referenceType = 'manual_in';
                } elseif ($type === 'out') {
                    if ($medicine->current_stock < $qty) {
                        throw new \Exception("Cannot deduct {$qty} from stock. Current stock is only {$medicine->current_stock}.");
                    }
                    $medicine->decrement('current_stock', $qty);
                    $referenceType = 'manual_out';
                } else {
                    $oldStock = $medicine->current_stock;
                    $medicine->current_stock = $qty;
                    $medicine->save();
                    $referenceType = 'manual_adjustment';
                    
                    $diff = $qty - $oldStock;
                    StockMovement::create([
                        'medicine_id' => $medicine->id,
                        'type' => $diff >= 0 ? 'in' : 'out',
                        'quantity' => abs($diff),
                        'reference_type' => $referenceType,
                        'date' => Carbon::now(),
                        'notes' => "Stock adjusted from {$oldStock} to {$qty}. Reason: " . $validated['notes'],
                        'user_id' => Auth::id(),
                    ]);
                    
                    AuditLog::create([
                        'user_id' => Auth::id(),
                        'action' => 'adjust_stock',
                        'description' => "Manually adjusted stock of '{$medicine->name}' from {$oldStock} to {$qty}. Reason: " . $validated['notes'],
                        'ip_address' => $request->ip(),
                    ]);
                    return;
                }

                // Log movement for in/out
                StockMovement::create([
                    'medicine_id' => $medicine->id,
                    'type' => $type,
                    'quantity' => $qty,
                    'reference_type' => $referenceType,
                    'date' => Carbon::now(),
                    'notes' => $validated['notes'],
                    'user_id' => Auth::id(),
                ]);

                AuditLog::create([
                    'user_id' => Auth::id(),
                    'action' => 'adjust_stock',
                    'description' => "Adjusted stock of '{$medicine->name}' (Type: {$type}, Quantity: {$qty}). Notes: " . $validated['notes'],
                    'ip_address' => $request->ip(),
                ]);
            });

            return redirect()->route('inventory.index')->with('success', 'Stock adjusted successfully!');
        } catch (\Exception $e) {
            return back()->withErrors(['error' => $e->getMessage()]);
        }
    }
}
