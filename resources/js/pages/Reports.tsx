import React, { useState } from 'react';
import { Head, router } from '@inertiajs/react';
import Layout from '../components/Layout';
import { Icons } from '../components/Icons';

interface ReportRow {
    medicine_name: string;
    generic_name: string;
    category: string;
    unit: string;
    total_qty: number;
    transaction_count: number;
}

interface ReportsProps {
    reportData: ReportRow[];
    title: string;
    summary: {
        totalItems: number;
        totalTransactions: number;
    };
    filters: {
        type: 'daily' | 'weekly' | 'monthly' | 'custom';
        date: string;
        start_date: string | null;
        end_date: string | null;
    };
}

export default function Reports({ reportData, title, summary, filters }: ReportsProps) {
    const [reportType, setReportType] = useState<'daily' | 'weekly' | 'monthly' | 'custom'>(filters.type || 'daily');
    const [targetDate, setTargetDate] = useState(filters.date || new Date().toISOString().split('T')[0]);
    const [startDate, setStartDate] = useState(filters.start_date || '');
    const [endDate, setEndDate] = useState(filters.end_date || '');

    const handleApplyFilters = (e: React.FormEvent) => {
        e.preventDefault();
        const queryParams: any = { type: reportType };
        
        if (reportType === 'custom') {
            if (!startDate || !endDate) return;
            queryParams.start_date = startDate;
            queryParams.end_date = endDate;
        } else {
            queryParams.date = targetDate;
        }

        router.get('/reports', queryParams);
    };

    const triggerCSVExport = () => {
        let exportUrl = `/reports/export?type=${reportType}`;
        if (reportType === 'custom') {
            if (!startDate || !endDate) return;
            exportUrl += `&start_date=${startDate}&end_date=${endDate}`;
        } else {
            exportUrl += `&date=${targetDate}`;
        }
        window.location.href = exportUrl;
    };

    const triggerBrowserPrint = () => {
        window.print();
    };

    return (
        <Layout title="System Reports Module">
            <Head title="Dispensing Reports" />

            {/* Filter Panel (no-print) */}
            <div className="no-print bg-white border border-slate-200 rounded-2xl p-6 mb-8 shadow-sm">
                <h3 className="font-bold text-xs uppercase tracking-wider text-slate-400 mb-4 flex items-center gap-1.5">
                    <Icons.Filter size={14} />
                    <span>Report Configuration</span>
                </h3>

                <form onSubmit={handleApplyFilters} className="flex flex-wrap items-end gap-5">
                    {/* Select Report Type */}
                    <div className="w-full sm:w-44">
                        <label className="block text-[10px] font-bold text-slate-400 mb-1.5 uppercase">Range Type</label>
                        <select
                            value={reportType}
                            onChange={(e) => setReportType(e.target.value as any)}
                            className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs bg-white focus:ring-2 focus:ring-emerald-500/30"
                        >
                            <option value="daily">Daily Report</option>
                            <option value="weekly">Weekly Report</option>
                            <option value="monthly">Monthly Report</option>
                            <option value="custom">Custom Date Range</option>
                        </select>
                    </div>

                    {/* Standard Date Input */}
                    {reportType !== 'custom' && (
                        <div className="w-full sm:w-48">
                            <label className="block text-[10px] font-bold text-slate-400 mb-1.5 uppercase">
                                {reportType === 'daily' ? 'Target Date' : reportType === 'weekly' ? 'Date in Target Week' : 'Date in Target Month'}
                            </label>
                            <input
                                type={reportType === 'monthly' ? 'month' : 'date'}
                                value={targetDate}
                                onChange={(e) => setTargetDate(e.target.value)}
                                className="w-full px-3 py-2 border border-slate-205 rounded-xl text-xs bg-white"
                            />
                        </div>
                    )}

                    {/* Custom Range Picker */}
                    {reportType === 'custom' && (
                        <>
                            <div className="w-full sm:w-40">
                                <label className="block text-[10px] font-bold text-slate-400 mb-1.5 uppercase">Start Date</label>
                                <input
                                    type="date"
                                    value={startDate}
                                    onChange={(e) => setStartDate(e.target.value)}
                                    className="w-full px-3 py-2 border border-slate-205 rounded-xl text-xs bg-white"
                                />
                            </div>
                            <div className="w-full sm:w-40">
                                <label className="block text-[10px] font-bold text-slate-400 mb-1.5 uppercase">End Date</label>
                                <input
                                    type="date"
                                    value={endDate}
                                    onChange={(e) => setEndDate(e.target.value)}
                                    className="w-full px-3 py-2 border border-slate-205 rounded-xl text-xs bg-white"
                                />
                            </div>
                        </>
                    )}

                    {/* Buttons */}
                    <div className="flex gap-2">
                        <button
                            type="submit"
                            className="px-5 py-2.5 bg-slate-800 hover:bg-slate-900 text-white rounded-xl text-xs font-bold transition-all shadow-md cursor-pointer"
                        >
                            Generate Report
                        </button>

                        <button
                            type="button"
                            onClick={triggerCSVExport}
                            className="px-4 py-2.5 border border-slate-200 text-slate-650 rounded-xl text-xs font-bold hover:bg-slate-50 transition-all flex items-center gap-1.5 cursor-pointer"
                        >
                            <Icons.Download size={14} />
                            <span>Export CSV</span>
                        </button>

                        <button
                            type="button"
                            onClick={triggerBrowserPrint}
                            className="px-4 py-2.5 border border-slate-200 text-slate-650 rounded-xl text-xs font-bold hover:bg-slate-50 transition-all flex items-center gap-1.5 cursor-pointer"
                        >
                            <Icons.Print size={14} />
                            <span>Print Report</span>
                        </button>
                    </div>
                </form>
            </div>

            {/* Visual Report Output */}
            <div className="bg-white border border-slate-200 shadow-xl rounded-2xl overflow-hidden p-8 print-full-width">
                {/* Print Header */}
                <div className="border-b border-slate-200 pb-6 mb-8 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                    <div>
                        <div className="flex items-center gap-2 mb-2">
                            <div className="h-8 w-8 rounded-lg bg-emerald-600 flex items-center justify-center text-white">
                                <Icons.Dispense size={18} />
                            </div>
                            <h2 className="font-bold text-lg text-slate-900">
                                PRIMARY CARE HEALTH CENTER
                            </h2>
                        </div>
                        <h1 className="text-xl font-extrabold text-slate-850 tracking-tight">
                            {title}
                        </h1>
                        <p className="text-xs text-slate-450 mt-1">
                            Printed on: {new Date().toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                        </p>
                    </div>

                    <div className="flex gap-6 border-l border-slate-100 pl-6 text-xs font-semibold text-slate-500">
                        <div>
                            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Total Items Dispensed</span>
                            <span className="text-lg font-black text-slate-800 mt-1 block">
                                {summary.totalItems} units
                            </span>
                        </div>
                        <div>
                            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Total Visits</span>
                            <span className="text-lg font-black text-slate-800 mt-1 block">
                                {summary.totalTransactions} patients
                            </span>
                        </div>
                    </div>
                </div>

                {/* Report Data Table */}
                <div className="border border-slate-150 rounded-xl overflow-hidden">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="border-b border-slate-150 bg-slate-50/50 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                                <th className="px-6 py-4">Medicine Name</th>
                                <th className="px-6 py-4">Generic Name</th>
                                <th className="px-6 py-4">Category</th>
                                <th className="px-6 py-4">Unit Type</th>
                                <th className="px-6 py-4 text-center">Quantity Dispensed</th>
                                <th className="px-6 py-4 text-center">Included in Visits</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 text-sm">
                            {reportData.length > 0 ? (
                                reportData.map((row, idx) => (
                                    <tr key={idx} className="hover:bg-slate-50/30">
                                        <td className="px-6 py-4 font-bold text-slate-800">
                                            {row.medicine_name}
                                        </td>
                                        <td className="px-6 py-4 text-slate-505 italic">
                                            {row.generic_name}
                                        </td>
                                        <td className="px-6 py-4 text-slate-505 font-semibold">
                                            {row.category}
                                        </td>
                                        <td className="px-6 py-4 text-slate-400 text-xs">
                                            {row.unit}
                                        </td>
                                        <td className="px-6 py-4 text-center font-black text-slate-800">
                                            {row.total_qty}
                                        </td>
                                        <td className="px-6 py-4 text-center text-slate-500 font-medium">
                                            {row.transaction_count}
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan={6} className="px-6 py-12 text-center text-slate-400 text-xs font-semibold">
                                        No dispensing records exist for the selected date range.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Print Signatures Block */}
                <div className="hidden print:block border-t border-slate-205 mt-16 pt-8 text-xs text-slate-600">
                    <div className="flex justify-between">
                        <div>
                            <span className="block opacity-75">Prepared By:</span>
                            <div className="mt-8 border-b border-slate-400 w-48 h-4" />
                            <span className="block font-bold mt-1.5">Sign: Pharmacy Clerk / Pharmacist</span>
                        </div>
                        <div>
                            <span className="block opacity-75">Verified By:</span>
                            <div className="mt-8 border-b border-slate-400 w-48 h-4" />
                            <span className="block font-bold mt-1.5">Sign: Administrator / Health Director</span>
                        </div>
                    </div>
                </div>
            </div>
        </Layout>
    );
}
