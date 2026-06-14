import React, { useState } from 'react';
import { Head, useForm, router, usePage } from '@inertiajs/react';
import Layout from '../components/Layout';
import { Icons } from '../components/Icons';

interface LogRecord {
    id: number;
    transaction_no: string;
    date_dispensed: string;
    patient_name: string;
    medicine_name: string;
    generic_name: string;
    quantity: number;
    unit: string;
    pharmacist_name: string;
    remarks: string | null;
    notes: string | null;
}

interface MedicineRecord {
    id: number;
    name: string;
    generic_name: string;
    category: string;
    unit: string;
    status: 'active' | 'archived';
}

interface BreakdownRecord {
    name: string;
    generic_name: string;
    total_qty: number | string;
}

interface DispensedLogsProps {
    logs: {
        data: LogRecord[];
        links: any[];
        current_page: number;
        last_page: number;
    };
    medicines: MedicineRecord[];
    filters: {
        search: string;
    };
    reports: {
        today_qty: number;
        week_qty: number;
        month_qty: number;
        today_breakdown: BreakdownRecord[];
        week_breakdown: BreakdownRecord[];
        month_breakdown: BreakdownRecord[];
    };
}

export default function DispensedLogs({ logs, medicines, filters, reports }: DispensedLogsProps) {
    const { auth } = usePage().props as any;
    const isAdmin = auth?.user?.role === 'admin';

    const [activeTab, setActiveTab] = useState<'logs' | 'catalog'>('logs');
    const [searchQuery, setSearchQuery] = useState(filters.search || '');
    const [catalogSearch, setCatalogSearch] = useState('');
    
    // Modal states for medicine catalog
    const [showAddModal, setShowAddModal] = useState(false);
    const [editMedicine, setEditMedicine] = useState<MedicineRecord | null>(null);

    // Forms
    const addForm = useForm({
        name: '',
        generic_name: '',
        category: '',
        unit: 'Tablet',
    });

    const editForm = useForm({
        name: '',
        generic_name: '',
        category: '',
        unit: '',
        status: 'active' as 'active' | 'archived',
    });

    // Handle Search Submit for Logs
    const handleSearchSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        router.get('/dispensed-logs', { search: searchQuery }, { preserveState: true });
    };

    // Reset search
    const handleClearSearch = () => {
        setSearchQuery('');
        router.get('/dispensed-logs', { search: '' }, { preserveState: true });
    };

    // Handle Medicine submit
    const handleAddSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        addForm.post('/dispensed-logs/medicine', {
            onSuccess: () => {
                addForm.reset();
                setShowAddModal(false);
            }
        });
    };

    const handleEditSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!editMedicine) return;
        editForm.put(`/dispensed-logs/medicine/${editMedicine.id}`, {
            onSuccess: () => {
                setEditMedicine(null);
            }
        });
    };

    const triggerArchive = (medicine: MedicineRecord) => {
        if (!confirm(`Are you sure you want to archive ${medicine.name} from the catalog?`)) return;
        router.delete(`/dispensed-logs/medicine/${medicine.id}`);
    };

    // Filter Medicines for Catalog Tab
    const filteredMedicines = medicines.filter(m => {
        const query = catalogSearch.toLowerCase();
        return m.name.toLowerCase().includes(query) ||
               m.generic_name.toLowerCase().includes(query) ||
               m.category.toLowerCase().includes(query);
    });

    return (
        <Layout title="Dispensed Drugs & Catalog">
            <Head title="Dispensed Logs" />

            <div className="space-y-6">
                {/* Reports Summary Cards */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {/* Today card */}
                    <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs flex items-center justify-between">
                        <div className="space-y-2">
                            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Dispensed Today</span>
                            <h3 className="text-3xl font-extrabold text-slate-900 leading-none">
                                {reports.today_qty} <span className="text-xs font-semibold text-slate-450">units</span>
                            </h3>
                            <p className="text-[10px] text-emerald-600 font-semibold flex items-center gap-1">
                                <span className="inline-block w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping"></span>
                                Live Daily Counter
                            </p>
                        </div>
                        <div className="h-12 w-12 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-center text-slate-500 shrink-0">
                            <Icons.Calendar size={20} className="stroke-[2.2]" />
                        </div>
                    </div>

                    {/* Week card */}
                    <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs flex items-center justify-between">
                        <div className="space-y-2">
                            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Dispensed This Week</span>
                            <h3 className="text-3xl font-extrabold text-slate-900 leading-none">
                                {reports.week_qty} <span className="text-xs font-semibold text-slate-450">units</span>
                            </h3>
                            <p className="text-[10px] text-slate-400 font-medium">Monday to Sunday range</p>
                        </div>
                        <div className="h-12 w-12 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-center text-slate-500 shrink-0">
                            <Icons.Reports size={20} className="stroke-[2.2]" />
                        </div>
                    </div>

                    {/* Month card */}
                    <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs flex items-center justify-between">
                        <div className="space-y-2">
                            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Dispensed This Month</span>
                            <h3 className="text-3xl font-extrabold text-slate-900 leading-none">
                                {reports.month_qty} <span className="text-xs font-semibold text-slate-450">units</span>
                            </h3>
                            <p className="text-[10px] text-slate-400 font-medium">Current calendar month</p>
                        </div>
                        <div className="h-12 w-12 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-center text-slate-500 shrink-0">
                            <Icons.Dispense size={20} className="stroke-[2.2]" />
                        </div>
                    </div>
                </div>

                {/* Main Content Area: Split into Top Drug breakdown & Main Logs Table */}
                <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
                    
                    {/* Left Column: Top Dispensed Drugs Summary (1 span) */}
                    <div className="lg:col-span-1 space-y-6">
                        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-5">
                            <div>
                                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-550 flex items-center gap-1.5">
                                    <Icons.Reports size={14} className="text-slate-400" />
                                    Top Dispensed Drugs
                                </h4>
                                <p className="text-[10px] text-slate-400 mt-1 leading-normal">Breakdown of quantities served for reference</p>
                            </div>

                            {/* Today Breakdown */}
                            <div className="space-y-2.5">
                                <span className="text-[9px] font-extrabold uppercase tracking-widest text-slate-400 block pb-1 border-b border-slate-100">Today</span>
                                {reports.today_breakdown.length > 0 ? (
                                    reports.today_breakdown.map((b, idx) => (
                                        <div key={idx} className="flex justify-between items-center text-xs">
                                            <div className="min-w-0 pr-2">
                                                <p className="font-semibold text-slate-700 truncate">{b.name}</p>
                                                <p className="text-[9px] text-slate-400 truncate">{b.generic_name}</p>
                                            </div>
                                            <span className="font-mono font-bold bg-slate-50 text-slate-700 border border-slate-100 px-2 py-0.5 rounded text-[10px] shrink-0">
                                                {b.total_qty} Qty
                                            </span>
                                        </div>
                                    ))
                                ) : (
                                    <span className="text-[10px] text-slate-400 italic block">No drugs dispensed today.</span>
                                )}
                            </div>

                            {/* This Week Breakdown */}
                            <div className="space-y-2.5">
                                <span className="text-[9px] font-extrabold uppercase tracking-widest text-slate-400 block pb-1 border-b border-slate-100">This Week</span>
                                {reports.week_breakdown.length > 0 ? (
                                    reports.week_breakdown.map((b, idx) => (
                                        <div key={idx} className="flex justify-between items-center text-xs">
                                            <div className="min-w-0 pr-2">
                                                <p className="font-semibold text-slate-700 truncate">{b.name}</p>
                                                <p className="text-[9px] text-slate-400 truncate">{b.generic_name}</p>
                                            </div>
                                            <span className="font-mono font-bold bg-slate-50 text-slate-700 border border-slate-100 px-2 py-0.5 rounded text-[10px] shrink-0">
                                                {b.total_qty} Qty
                                            </span>
                                        </div>
                                    ))
                                ) : (
                                    <span className="text-[10px] text-slate-400 italic block">No drugs dispensed this week.</span>
                                )}
                            </div>

                            {/* This Month Breakdown */}
                            <div className="space-y-2.5">
                                <span className="text-[9px] font-extrabold uppercase tracking-widest text-slate-400 block pb-1 border-b border-slate-100">This Month</span>
                                {reports.month_breakdown.length > 0 ? (
                                    reports.month_breakdown.map((b, idx) => (
                                        <div key={idx} className="flex justify-between items-center text-xs">
                                            <div className="min-w-0 pr-2">
                                                <p className="font-semibold text-slate-700 truncate">{b.name}</p>
                                                <p className="text-[9px] text-slate-400 truncate">{b.generic_name}</p>
                                            </div>
                                            <span className="font-mono font-bold bg-slate-50 text-slate-700 border border-slate-100 px-2 py-0.5 rounded text-[10px] shrink-0">
                                                {b.total_qty} Qty
                                            </span>
                                        </div>
                                    ))
                                ) : (
                                    <span className="text-[10px] text-slate-400 italic block">No drugs dispensed this month.</span>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Right Column: Main Tab Control + Lists (3 spans) */}
                    <div className="lg:col-span-3 space-y-6">
                        
                        {/* Tab header buttons */}
                        <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 bg-white border border-slate-200 rounded-2xl p-3 shadow-xs">
                            <div className="flex bg-slate-100 p-1 rounded-xl w-fit">
                                <button
                                    onClick={() => setActiveTab('logs')}
                                    className={`px-4 py-2 rounded-lg text-xs font-bold tracking-wider transition-all cursor-pointer ${
                                        activeTab === 'logs'
                                            ? 'bg-white text-emerald-700 shadow-sm'
                                            : 'text-slate-500 hover:text-slate-800'
                                    }`}
                                >
                                    Dispensed Records
                                </button>
                                <button
                                    onClick={() => setActiveTab('catalog')}
                                    className={`px-4 py-2 rounded-lg text-xs font-bold tracking-wider transition-all cursor-pointer ${
                                        activeTab === 'catalog'
                                            ? 'bg-white text-emerald-700 shadow-sm'
                                            : 'text-slate-500 hover:text-slate-800'
                                    }`}
                                >
                                    Medicine Catalog
                                </button>
                            </div>

                            {/* Right search controls based on Tab */}
                            {activeTab === 'logs' ? (
                                <form onSubmit={handleSearchSubmit} className="flex gap-2">
                                    <div className="relative">
                                        <input
                                            type="text"
                                            value={searchQuery}
                                            onChange={(e) => setSearchQuery(e.target.value)}
                                            placeholder="Search drug, patient, tx..."
                                            className="w-56 pl-10 pr-8 py-2 border border-slate-200 rounded-xl text-xs bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                                        />
                                        <Icons.Search size={14} className="absolute left-3.5 top-2.5 text-slate-400" />
                                        {searchQuery && (
                                            <button
                                                type="button"
                                                onClick={handleClearSearch}
                                                className="absolute right-2.5 top-2.5 text-slate-450 hover:text-slate-600 cursor-pointer"
                                            >
                                                <Icons.X size={13} />
                                            </button>
                                        )}
                                    </div>
                                    <button
                                        type="submit"
                                        className="px-3.5 py-2 bg-slate-800 hover:bg-slate-900 text-white text-xs font-bold rounded-xl shadow-2xs cursor-pointer transition-all"
                                    >
                                        Search
                                    </button>
                                </form>
                            ) : (
                                <div className="flex gap-2 items-center">
                                    <div className="relative">
                                        <input
                                            type="text"
                                            value={catalogSearch}
                                            onChange={(e) => setCatalogSearch(e.target.value)}
                                            placeholder="Search catalog catalog..."
                                            className="w-56 pl-10 pr-4 py-2 border border-slate-200 rounded-xl text-xs bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                                        />
                                        <Icons.Search size={14} className="absolute left-3.5 top-2.5 text-slate-400" />
                                    </div>
                                    {isAdmin && (
                                        <button
                                            onClick={() => setShowAddModal(true)}
                                            className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl shadow-2xs text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-all"
                                        >
                                            <Icons.Plus size={13} className="stroke-[2.5]" />
                                            <span>Add Medicine</span>
                                        </button>
                                    )}
                                </div>
                            )}
                        </div>

                        {/* TABLE VIEW 1: DISPENSING LOGS */}
                        {activeTab === 'logs' && (
                            <div className="bg-white border border-slate-200 shadow-xs rounded-2xl overflow-hidden space-y-4 p-1">
                                <div className="overflow-x-auto">
                                    <table className="w-full text-left border-collapse">
                                        <thead>
                                            <tr className="border-b border-slate-100 bg-slate-50/50 text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                                                <th className="px-6 py-4">Date</th>
                                                <th className="px-6 py-4">Transaction</th>
                                                <th className="px-6 py-4">Patient</th>
                                                <th className="px-6 py-4">Dispensed Drug</th>
                                                <th className="px-6 py-4 text-center">Qty</th>
                                                <th className="px-6 py-4">Remarks</th>
                                                <th className="px-6 py-4">Dispensed By</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-slate-100 text-xs">
                                            {logs.data.length > 0 ? (
                                                logs.data.map(l => (
                                                    <tr key={l.id} className="hover:bg-slate-50/40 transition-colors">
                                                        <td className="px-6 py-4 font-semibold text-slate-500 truncate max-w-[100px]">
                                                            {l.date_dispensed}
                                                        </td>
                                                        <td className="px-6 py-4 font-mono font-bold text-slate-700">
                                                            {l.transaction_no}
                                                        </td>
                                                        <td className="px-6 py-4 font-bold text-slate-800">
                                                            {l.patient_name}
                                                        </td>
                                                        <td className="px-6 py-4">
                                                            <div className="font-bold text-emerald-700">{l.medicine_name}</div>
                                                            <div className="text-[10px] text-slate-400 mt-0.5 italic">{l.generic_name}</div>
                                                        </td>
                                                        <td className="px-6 py-4 text-center">
                                                            <span className="px-2.5 py-1 bg-slate-100 border border-slate-200 text-slate-850 rounded-lg font-mono font-bold text-xs">
                                                                {l.quantity} {l.unit}s
                                                            </span>
                                                        </td>
                                                        <td className="px-6 py-4 text-slate-500 font-medium">
                                                            {l.remarks || <span className="text-slate-350 italic">None</span>}
                                                        </td>
                                                        <td className="px-6 py-4 text-slate-500 font-semibold">
                                                            {l.pharmacist_name}
                                                        </td>
                                                    </tr>
                                                ))
                                            ) : (
                                                <tr>
                                                    <td colSpan={7} className="px-6 py-12 text-center text-slate-400 italic">
                                                        No dispensing logs recorded.
                                                    </td>
                                                </tr>
                                            )}
                                        </tbody>
                                    </table>
                                </div>

                                {/* Pagination Controls */}
                                {logs.last_page > 1 && (
                                    <div className="border-t border-slate-100 p-4 flex items-center justify-between bg-slate-50/50">
                                        <span className="text-[10px] font-bold text-slate-400 uppercase">
                                            Page {logs.current_page} of {logs.last_page}
                                        </span>
                                        <div className="flex gap-1">
                                            {logs.links.map((link, i) => {
                                                if (!link.url) return null;
                                                const isActive = link.active;
                                                return (
                                                    <button
                                                        key={i}
                                                        onClick={() => router.get(link.url, {}, { preserveState: true })}
                                                        dangerouslySetInnerHTML={{ __html: link.label }}
                                                        className={`px-3 py-1.5 border text-xs font-bold rounded-lg transition-all cursor-pointer ${
                                                            isActive
                                                                ? 'bg-emerald-600 border-emerald-600 text-white'
                                                                : 'bg-white border-slate-200 text-slate-650 hover:bg-slate-50'
                                                        }`}
                                                    />
                                                );
                                            })}
                                        </div>
                                    </div>
                                )}
                            </div>
                        )}

                        {/* TABLE VIEW 2: MEDICINE CATALOG */}
                        {activeTab === 'catalog' && (
                            <div className="bg-white border border-slate-200 shadow-xs rounded-2xl overflow-hidden p-1">
                                <div className="overflow-x-auto">
                                    <table className="w-full text-left border-collapse">
                                        <thead>
                                            <tr className="border-b border-slate-100 bg-slate-50/50 text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                                                <th className="px-6 py-4">Brand Name</th>
                                                <th className="px-6 py-4">Generic Name</th>
                                                <th className="px-6 py-4">Category</th>
                                                <th className="px-6 py-4">Dispensing Unit</th>
                                                <th className="px-6 py-4">Status</th>
                                                {isAdmin && <th className="px-6 py-4 text-right">Actions</th>}
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-slate-100 text-xs">
                                            {filteredMedicines.length > 0 ? (
                                                filteredMedicines.map(m => (
                                                    <tr key={m.id} className="hover:bg-slate-50/40 transition-colors">
                                                        <td className="px-6 py-4 font-bold text-slate-800">
                                                            {m.name}
                                                        </td>
                                                        <td className="px-6 py-4 text-slate-500 italic font-medium">
                                                            {m.generic_name}
                                                        </td>
                                                        <td className="px-6 py-4 text-slate-550 font-semibold">
                                                            {m.category}
                                                        </td>
                                                        <td className="px-6 py-4 text-slate-400 font-bold">
                                                            {m.unit}
                                                        </td>
                                                        <td className="px-6 py-4">
                                                            <span className={`px-2 py-0.5 rounded-full text-[9px] font-extrabold uppercase tracking-wider ${
                                                                m.status === 'active'
                                                                    ? 'bg-emerald-50 text-emerald-600'
                                                                    : 'bg-slate-100 text-slate-500'
                                                            }`}>
                                                                {m.status}
                                                            </span>
                                                        </td>
                                                        {isAdmin && (
                                                            <td className="px-6 py-4 text-right">
                                                                <div className="flex justify-end gap-1.5">
                                                                    <button
                                                                        onClick={() => {
                                                                            setEditMedicine(m);
                                                                            editForm.setData({
                                                                                name: m.name,
                                                                                generic_name: m.generic_name,
                                                                                category: m.category,
                                                                                unit: m.unit,
                                                                                status: m.status,
                                                                            });
                                                                        }}
                                                                        className="p-1.5 border border-slate-200 hover:border-slate-300 text-slate-500 hover:text-slate-800 bg-white rounded-lg cursor-pointer shadow-2xs transition-colors"
                                                                        title="Edit Details"
                                                                    >
                                                                        <Icons.Edit size={13} />
                                                                    </button>
                                                                    {m.status === 'active' && (
                                                                        <button
                                                                            onClick={() => triggerArchive(m)}
                                                                            className="p-1.5 border border-slate-200 hover:border-red-200 text-slate-400 hover:text-red-600 bg-white rounded-lg cursor-pointer shadow-2xs transition-colors"
                                                                            title="Archive Item"
                                                                        >
                                                                            <Icons.Archive size={13} />
                                                                        </button>
                                                                    )}
                                                                </div>
                                                            </td>
                                                        )}
                                                    </tr>
                                                ))
                                            ) : (
                                                <tr>
                                                    <td colSpan={isAdmin ? 6 : 5} className="px-6 py-12 text-center text-slate-400 italic">
                                                        No medicines found matching catalog catalog query.
                                                    </td>
                                                </tr>
                                            )}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* MODAL 1: ADD MEDICINE TO CATALOG (Admins Only) */}
            {showAddModal && isAdmin && (
                <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-2xl border border-slate-200 max-w-md w-full p-6 shadow-2xl animate-in fade-in zoom-in-95 duration-200">
                        <div className="flex justify-between items-center mb-6">
                            <h3 className="font-bold text-slate-900 text-base flex items-center gap-1.5">
                                <Icons.Pill size={16} className="text-emerald-600" />
                                Add Drug to Catalog
                            </h3>
                            <button onClick={() => setShowAddModal(false)} className="text-slate-400 hover:text-slate-600 cursor-pointer">
                                <Icons.X size={18} />
                            </button>
                        </div>
                        <form onSubmit={handleAddSubmit} className="space-y-4">
                            <div>
                                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">Brand / Dose Name</label>
                                <input
                                    type="text"
                                    required
                                    value={addForm.data.name}
                                    onChange={e => addForm.setData('name', e.target.value)}
                                    placeholder="e.g. Paracetamol 500mg"
                                    className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                                />
                            </div>
                            <div>
                                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">Generic Active Ingredient</label>
                                <input
                                    type="text"
                                    required
                                    value={addForm.data.generic_name}
                                    onChange={e => addForm.setData('generic_name', e.target.value)}
                                    placeholder="e.g. Paracetamol"
                                    className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">Therapeutic Category</label>
                                    <input
                                        type="text"
                                        required
                                        value={addForm.data.category}
                                        onChange={e => addForm.setData('category', e.target.value)}
                                        placeholder="e.g. Analgesics"
                                        className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                                    />
                                </div>
                                <div>
                                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">Dispensing Unit</label>
                                    <select
                                        value={addForm.data.unit}
                                        onChange={e => addForm.setData('unit', e.target.value)}
                                        className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm bg-white text-slate-700 font-semibold cursor-pointer focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                                    >
                                        <option value="Tablet">Tablet</option>
                                        <option value="Capsule">Capsule</option>
                                        <option value="Syrup">Syrup (Bottle)</option>
                                        <option value="Inhaler">Inhaler</option>
                                        <option value="Ointment">Ointment</option>
                                    </select>
                                </div>
                            </div>

                            <button
                                type="submit"
                                disabled={addForm.processing}
                                className="w-full mt-4 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl shadow-md cursor-pointer disabled:opacity-50 transition-all flex items-center justify-center gap-2"
                            >
                                <Icons.CheckCircle size={16} />
                                <span>{addForm.processing ? 'Registering...' : 'Register Catalog Drug'}</span>
                            </button>
                        </form>
                    </div>
                </div>
            )}

            {/* MODAL 2: EDIT CATALOG MEDICINE DETAILS (Admins Only) */}
            {editMedicine && isAdmin && (
                <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-2xl border border-slate-200 max-w-md w-full p-6 shadow-2xl animate-in fade-in zoom-in-95 duration-200">
                        <div className="flex justify-between items-center mb-6">
                            <h3 className="font-bold text-slate-900 text-base flex items-center gap-1.5">
                                <Icons.Edit size={16} className="text-emerald-600" />
                                Edit Catalog Medicine
                            </h3>
                            <button onClick={() => setEditMedicine(null)} className="text-slate-400 hover:text-slate-600 cursor-pointer">
                                <Icons.X size={18} />
                            </button>
                        </div>
                        <form onSubmit={handleEditSubmit} className="space-y-4">
                            <div>
                                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">Brand / Dose Name</label>
                                <input
                                    type="text"
                                    required
                                    value={editForm.data.name}
                                    onChange={e => editForm.setData('name', e.target.value)}
                                    className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm bg-white text-slate-805 font-medium focus:outline-none"
                                />
                            </div>
                            <div>
                                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">Generic Ingredient</label>
                                <input
                                    type="text"
                                    required
                                    value={editForm.data.generic_name}
                                    onChange={e => editForm.setData('generic_name', e.target.value)}
                                    className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm bg-white text-slate-805 font-medium focus:outline-none"
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">Category</label>
                                    <input
                                        type="text"
                                        required
                                        value={editForm.data.category}
                                        onChange={e => editForm.setData('category', e.target.value)}
                                        className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm bg-white text-slate-805 font-medium focus:outline-none"
                                    />
                                </div>
                                <div>
                                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">Dispensing Unit</label>
                                    <input
                                        type="text"
                                        required
                                        value={editForm.data.unit}
                                        onChange={e => editForm.setData('unit', e.target.value)}
                                        className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm bg-white text-slate-805 font-medium focus:outline-none"
                                    />
                                </div>
                            </div>
                            <div>
                                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">Catalog Status</label>
                                <select
                                    value={editForm.data.status}
                                    onChange={e => editForm.setData('status', e.target.value as any)}
                                    className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm bg-white text-slate-700 font-semibold cursor-pointer focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                                >
                                    <option value="active">Active</option>
                                    <option value="archived">Archived</option>
                                </select>
                            </div>

                            <button
                                type="submit"
                                disabled={editForm.processing}
                                className="w-full mt-4 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl shadow-md cursor-pointer disabled:opacity-50 transition-all flex items-center justify-center gap-2"
                            >
                                <Icons.CheckCircle size={16} />
                                <span>{editForm.processing ? 'Saving...' : 'Save Catalog Changes'}</span>
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </Layout>
    );
}
