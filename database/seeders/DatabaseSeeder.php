<?php

namespace Database\Seeders;

use App\Models\User;
use App\Models\Patient;
use App\Models\Medicine;
use App\Models\DispensingTransaction;
use App\Models\DispensingItem;
use App\Models\StockMovement;
use App\Models\AuditLog;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use Carbon\Carbon;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        // 1. Seed Users (Admin & Pharmacist)
        $admin = User::create([
            'name' => 'Admin User',
            'email' => 'admin@example.com',
            'password' => Hash::make('password'),
            'role' => 'admin',
        ]);

        $pharmacist = User::create([
            'name' => 'Pharmacist User',
            'email' => 'pharmacist@example.com',
            'password' => Hash::make('password'),
            'role' => 'pharmacist',
        ]);

        // 2. Seed Patients
        $patientData = [
            ['name' => 'John Doe', 'address' => '123 Main St, Cityville', 'phone' => '555-0199'],
            ['name' => 'Jane Smith', 'address' => '456 Elm St, Townsville', 'phone' => '555-0122'],
            ['name' => 'Robert Johnson', 'address' => '789 Pine Rd, Metrocity', 'phone' => '555-0144'],
            ['name' => 'Emily Davis', 'address' => '321 Oak Ln, Villageton', 'phone' => '555-0188'],
            ['name' => 'Michael Brown', 'address' => '654 Maple Dr, Suburbia', 'phone' => '555-0166'],
        ];

        $patients = [];
        foreach ($patientData as $p) {
            $patients[] = Patient::create($p);
        }

        // 3. Seed Medicines
        $medicineData = [
            [
                'name' => 'Paracetamol 500mg',
                'generic_name' => 'Paracetamol',
                'category' => 'Analgesics',
                'unit' => 'Tablet',
                'reorder_level' => 50,
                'initial_stock' => 500,
            ],
            [
                'name' => 'Amoxicillin 500mg',
                'generic_name' => 'Amoxicillin',
                'category' => 'Antibiotics',
                'unit' => 'Capsule',
                'reorder_level' => 30,
                'initial_stock' => 300,
            ],
            [
                'name' => 'Cetirizine 10mg',
                'generic_name' => 'Cetirizine',
                'category' => 'Antihistamines',
                'unit' => 'Tablet',
                'reorder_level' => 20,
                'initial_stock' => 150,
            ],
            [
                'name' => 'Metformin 500mg',
                'generic_name' => 'Metformin',
                'category' => 'Antidiabetics',
                'unit' => 'Tablet',
                'reorder_level' => 40,
                'initial_stock' => 400,
            ],
            [
                'name' => 'Amlodipine 5mg',
                'generic_name' => 'Amlodipine',
                'category' => 'Antihypertensives',
                'unit' => 'Tablet',
                'reorder_level' => 25,
                'initial_stock' => 200,
            ],
            [
                'name' => 'Salbutamol Inhaler',
                'generic_name' => 'Salbutamol',
                'category' => 'Bronchodilators',
                'unit' => 'Inhaler',
                'reorder_level' => 10,
                'initial_stock' => 25,
            ],
            [
                'name' => 'Ibuprofen 400mg',
                'generic_name' => 'Ibuprofen',
                'category' => 'Analgesics',
                'unit' => 'Tablet',
                'reorder_level' => 20,
                'initial_stock' => 18, // Low stock on purpose
            ],
            [
                'name' => 'Cough Syrup 100ml',
                'generic_name' => 'Guaifenesin',
                'category' => 'Antitussives',
                'unit' => 'Bottle',
                'reorder_level' => 5,
                'initial_stock' => 0, // Out of stock on purpose
            ],
        ];

        $medicines = [];
        foreach ($medicineData as $m) {
            $med = Medicine::create([
                'name' => $m['name'],
                'generic_name' => $m['generic_name'],
                'category' => $m['category'],
                'unit' => $m['unit'],
                'current_stock' => $m['initial_stock'],
                'reorder_level' => $m['reorder_level'],
                'status' => 'active',
            ]);

            $medicines[$m['name']] = $med;

            // Log beginning stock in movement (if initial stock > 0)
            if ($m['initial_stock'] > 0) {
                StockMovement::create([
                    'medicine_id' => $med->id,
                    'type' => 'in',
                    'quantity' => $m['initial_stock'],
                    'reference_type' => 'manual_in',
                    'reference_id' => null,
                    'date' => Carbon::now()->subDays(30),
                    'notes' => 'Beginning Stock',
                    'user_id' => $admin->id,
                ]);
            }
        }

        // 4. Seed Historical Dispensing Transactions
        $dispenseHistory = [
            // 25 Days Ago
            [
                'days_ago' => 25,
                'patient' => $patients[1], // Jane Smith
                'remarks' => 'Completed',
                'notes' => 'Routine follow-up',
                'items' => [
                    ['med' => 'Amoxicillin 500mg', 'qty' => 15],
                    ['med' => 'Paracetamol 500mg', 'qty' => 10],
                ],
            ],
            // 20 Days Ago
            [
                'days_ago' => 20,
                'patient' => $patients[4], // Michael Brown
                'remarks' => 'Signed by Dr. Carter',
                'notes' => 'Take with food',
                'items' => [
                    ['med' => 'Paracetamol 500mg', 'qty' => 20],
                    ['med' => 'Ibuprofen 400mg', 'qty' => 10],
                ],
            ],
            // 15 Days Ago
            [
                'days_ago' => 15,
                'patient' => $patients[3], // Emily Davis
                'remarks' => 'Standard dispensing',
                'notes' => 'Sugar control check',
                'items' => [
                    ['med' => 'Metformin 500mg', 'qty' => 30],
                ],
            ],
            // 10 Days Ago
            [
                'days_ago' => 10,
                'patient' => $patients[0], // John Doe
                'remarks' => 'Completed',
                'notes' => 'Asthma management',
                'items' => [
                    ['med' => 'Salbutamol Inhaler', 'qty' => 2],
                    ['med' => 'Paracetamol 500mg', 'qty' => 12],
                ],
            ],
            // 5 Days Ago (This Week)
            [
                'days_ago' => 5,
                'patient' => $patients[2], // Robert Johnson
                'remarks' => 'Completed',
                'notes' => 'Mild fever and cough',
                'items' => [
                    ['med' => 'Amoxicillin 500mg', 'qty' => 10],
                    ['med' => 'Cetirizine 10mg', 'qty' => 5],
                    ['med' => 'Paracetamol 500mg', 'qty' => 15],
                ],
            ],
            // Yesterday (This Week)
            [
                'days_ago' => 1,
                'patient' => $patients[1], // Jane Smith
                'remarks' => 'Dr. Jones order',
                'notes' => 'Monthly diabetes control',
                'items' => [
                    ['med' => 'Metformin 500mg', 'qty' => 30],
                    ['med' => 'Amlodipine 5mg', 'qty' => 15],
                ],
            ],
            // Today (Today, This Week, This Month)
            [
                'days_ago' => 0,
                'patient' => $patients[0], // John Doe
                'remarks' => 'Completed',
                'notes' => 'Mild cold symptoms',
                'items' => [
                    ['med' => 'Paracetamol 500mg', 'qty' => 10],
                    ['med' => 'Cetirizine 10mg', 'qty' => 10],
                ],
            ],
        ];

        $txCounter = 1000;
        foreach ($dispenseHistory as $h) {
            $txCounter++;
            $date = Carbon::now()->subDays($h['days_ago'])->setTime(10, 30);
            
            // Create Transaction
            $transaction = DispensingTransaction::create([
                'transaction_no' => 'TX-' . $date->format('Ymd') . '-' . $txCounter,
                'patient_id' => $h['patient']->id,
                'date_dispensed' => $date->toDateString(),
                'pharmacist_id' => $pharmacist->id,
                'remarks' => $h['remarks'],
                'notes' => $h['notes'],
            ]);

            // Add Items and Deduct Stock
            foreach ($h['items'] as $item) {
                $med = $medicines[$item['med']];
                
                // Create item link
                DispensingItem::create([
                    'dispensing_transaction_id' => $transaction->id,
                    'medicine_id' => $med->id,
                    'quantity' => $item['qty'],
                ]);

                // Create stock movement (out)
                StockMovement::create([
                    'medicine_id' => $med->id,
                    'type' => 'out',
                    'quantity' => $item['qty'],
                    'reference_type' => 'dispensing',
                    'reference_id' => $transaction->id,
                    'date' => $date,
                    'notes' => 'Dispensed to ' . $h['patient']->name . ' (Tx: ' . $transaction->transaction_no . ')',
                    'user_id' => $pharmacist->id,
                ]);

                // Update current stock
                $med->decrement('current_stock', $item['qty']);
            }
        }

        // 5. Seed Audit Logs
        $logs = [
            ['user' => $admin, 'action' => 'add_medicine', 'desc' => 'Added Paracetamol 500mg with initial stock of 500.', 'days_ago' => 30],
            ['user' => $admin, 'action' => 'add_medicine', 'desc' => 'Added Cough Syrup 100ml with initial stock of 0.', 'days_ago' => 30],
            ['user' => $admin, 'action' => 'add_medicine', 'desc' => 'Added Ibuprofen 400mg with initial stock of 18.', 'days_ago' => 30],
            ['user' => $pharmacist, 'action' => 'dispense', 'desc' => 'Dispensed Paracetamol 500mg (10), Amoxicillin 500mg (15) to Jane Smith.', 'days_ago' => 25],
            ['user' => $pharmacist, 'action' => 'dispense', 'desc' => 'Dispensed Metformin 500mg (30) to Emily Davis.', 'days_ago' => 15],
            ['user' => $admin, 'action' => 'adjust_stock', 'desc' => 'Manually adjusted stock of Ibuprofen 400mg (added 10 tablets).', 'days_ago' => 12],
            ['user' => $pharmacist, 'action' => 'dispense', 'desc' => 'Dispensed Paracetamol 500mg (10), Cetirizine 10mg (10) to John Doe.', 'days_ago' => 0],
        ];

        foreach ($logs as $l) {
            AuditLog::create([
                'user_id' => $l['user']->id,
                'action' => $l['action'],
                'description' => $l['desc'],
                'ip_address' => '127.0.0.1',
                'created_at' => Carbon::now()->subDays($l['days_ago']),
            ]);
        }
    }
}
