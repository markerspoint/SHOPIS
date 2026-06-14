<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Inertia\Inertia;
use App\Models\DispensingItem;
use App\Models\DispensingTransaction;
use Illuminate\Support\Facades\DB;
use Carbon\Carbon;

class ReportController extends Controller
{
    /**
     * Generate dispensing reports.
     */
    public function index(Request $request)
    {
        $type = $request->input('type', 'daily'); // daily, weekly, monthly, custom
        $dateStr = $request->input('date', Carbon::today()->toDateString());
        $startDateStr = $request->input('start_date');
        $endDateStr = $request->input('end_date');

        $date = Carbon::parse($dateStr);
        $title = '';
        
        $query = DispensingItem::query()
            ->join('dispensing_transactions', 'dispensing_items.dispensing_transaction_id', '=', 'dispensing_transactions.id')
            ->join('medicines', 'dispensing_items.medicine_id', '=', 'medicines.id')
            ->select(
                'medicines.name as medicine_name',
                'medicines.generic_name',
                'medicines.category',
                'medicines.unit',
                DB::raw('SUM(dispensing_items.quantity) as total_qty'),
                DB::raw('COUNT(distinct dispensing_transactions.id) as transaction_count')
            )
            ->groupBy('medicines.id', 'medicines.name', 'medicines.generic_name', 'medicines.category', 'medicines.unit');

        // Apply filters
        if ($type === 'daily') {
            $query->whereDate('dispensing_transactions.date_dispensed', $date);
            $title = 'Daily Dispensing Report - ' . $date->format('F d, Y');
        } elseif ($type === 'weekly') {
            $startOfWeek = $date->copy()->startOfWeek();
            $endOfWeek = $date->copy()->endOfWeek();
            $query->whereBetween('dispensing_transactions.date_dispensed', [$startOfWeek, $endOfWeek]);
            $title = 'Weekly Dispensing Report - Week ' . $date->weekOfYear . ' (' . $startOfWeek->format('M d') . ' to ' . $endOfWeek->format('M d, Y') . ')';
        } elseif ($type === 'monthly') {
            $query->whereMonth('dispensing_transactions.date_dispensed', $date->month)
                  ->whereYear('dispensing_transactions.date_dispensed', $date->year);
            $title = 'Monthly Dispensing Report - ' . $date->format('F Y');
        } elseif ($type === 'custom') {
            $start = $startDateStr ? Carbon::parse($startDateStr) : Carbon::today()->startOfMonth();
            $end = $endDateStr ? Carbon::parse($endDateStr) : Carbon::today();
            $query->whereBetween('dispensing_transactions.date_dispensed', [$start, $end]);
            $title = 'Custom Dispensing Report (' . $start->format('M d, Y') . ' to ' . $end->format('M d, Y') . ')';
        }

        $reportData = $query->orderByDesc('total_qty')->get()->map(function($row) {
            return [
                'medicine_name' => $row->medicine_name,
                'generic_name' => $row->generic_name,
                'category' => $row->category,
                'unit' => $row->unit,
                'total_qty' => (int) $row->total_qty,
                'transaction_count' => (int) $row->transaction_count,
            ];
        });

        // Summary metrics
        $totalItemsDispensed = $reportData->sum('total_qty');
        
        $totalTransactions = DispensingTransaction::query();
        if ($type === 'daily') {
            $totalTransactions->whereDate('date_dispensed', $date);
        } elseif ($type === 'weekly') {
            $totalTransactions->whereBetween('date_dispensed', [$date->copy()->startOfWeek(), $date->copy()->endOfWeek()]);
        } elseif ($type === 'monthly') {
            $totalTransactions->whereMonth('date_dispensed', $date->month)->whereYear('date_dispensed', $date->year);
        } elseif ($type === 'custom') {
            $start = $startDateStr ? Carbon::parse($startDateStr) : Carbon::today()->startOfMonth();
            $end = $endDateStr ? Carbon::parse($endDateStr) : Carbon::today();
            $totalTransactions->whereBetween('date_dispensed', [$start, $end]);
        }
        $transactionCount = $totalTransactions->count();

        return Inertia::render('Reports', [
            'reportData' => $reportData,
            'title' => $title,
            'summary' => [
                'totalItems' => $totalItemsDispensed,
                'totalTransactions' => $transactionCount,
            ],
            'filters' => [
                'type' => $type,
                'date' => $dateStr,
                'start_date' => $startDateStr,
                'end_date' => $endDateStr,
            ]
        ]);
    }

    /**
     * Export the report data as a CSV stream.
     */
    public function export(Request $request)
    {
        $type = $request->input('type', 'daily');
        $dateStr = $request->input('date', Carbon::today()->toDateString());
        $startDateStr = $request->input('start_date');
        $endDateStr = $request->input('end_date');

        $date = Carbon::parse($dateStr);
        $filename = 'dispensing_report_' . $type . '_' . ($type === 'custom' ? $startDateStr . '_to_' . $endDateStr : $dateStr) . '.csv';

        $query = DispensingItem::query()
            ->join('dispensing_transactions', 'dispensing_items.dispensing_transaction_id', '=', 'dispensing_transactions.id')
            ->join('medicines', 'dispensing_items.medicine_id', '=', 'medicines.id')
            ->select(
                'medicines.name as medicine_name',
                'medicines.generic_name',
                'medicines.category',
                'medicines.unit',
                DB::raw('SUM(dispensing_items.quantity) as total_qty'),
                DB::raw('COUNT(distinct dispensing_transactions.id) as transaction_count')
            )
            ->groupBy('medicines.id', 'medicines.name', 'medicines.generic_name', 'medicines.category', 'medicines.unit');

        if ($type === 'daily') {
            $query->whereDate('dispensing_transactions.date_dispensed', $date);
        } elseif ($type === 'weekly') {
            $query->whereBetween('dispensing_transactions.date_dispensed', [$date->copy()->startOfWeek(), $date->copy()->endOfWeek()]);
        } elseif ($type === 'monthly') {
            $query->whereMonth('dispensing_transactions.date_dispensed', $date->month)
                  ->whereYear('dispensing_transactions.date_dispensed', $date->year);
        } elseif ($type === 'custom') {
            $start = $startDateStr ? Carbon::parse($startDateStr) : Carbon::today()->startOfMonth();
            $end = $endDateStr ? Carbon::parse($endDateStr) : Carbon::today();
            $query->whereBetween('dispensing_transactions.date_dispensed', [$start, $end]);
        }

        $data = $query->orderByDesc('total_qty')->get();

        $headers = [
            "Content-type"        => "text/csv",
            "Content-Disposition" => "attachment; filename=$filename",
            "Pragma"              => "no-cache",
            "Cache-Control"       => "must-revalidate, post-check=0, pre-check=0",
            "Expires"             => "0"
        ];

        $callback = function() use ($data) {
            $file = fopen('php://output', 'w');
            fputcsv($file, ['Medicine Name', 'Generic Name', 'Category', 'Unit', 'Total Quantity Dispensed', 'Transaction Count']);

            foreach ($data as $row) {
                fputcsv($file, [
                    $row->medicine_name,
                    $row->generic_name,
                    $row->category,
                    $row->unit,
                    $row->total_qty,
                    $row->transaction_count
                ]);
            }

            fclose($file);
        };

        return response()->stream($callback, 200, $headers);
    }
}
