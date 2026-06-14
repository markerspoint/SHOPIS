import React, { useState } from 'react';
import { Head, router } from '@inertiajs/react';
import Layout from '../components/Layout';
import { Icons } from '../components/Icons';

interface PatientRecord {
    id: number;
    name: string;
    address: string | null;
    phone: string | null;
    total_visits: number;
    last_visit: string;
}

interface SelectedPatientDetails {
    id: number;
    name: string;
    address: string | null;
    phone: string | null;
    total_visits: number;
    first_visit: string;
    latest_visit: string;
}

interface HistoryItem {
    date: string;
    medicine: string;
    generic_name: string;
    quantity: number;
    pharmacist: string;
    remarks: string | null;
}

interface PatientsProps {
    patients: PatientRecord[];
    selectedPatient: SelectedPatientDetails | null;
    history: HistoryItem[];
    filters: {
        patient_id: string | number | null;
        filter: string;
        start_date: string | null;
        end_date: string | null;
    };
}

export default function Patients({ patients, selectedPatient, history, filters }: PatientsProps) {
    const [searchQuery, setSearchQuery] = useState('');
    const [customStart, setCustomStart] = useState(filters.start_date || '');
    const [customEnd, setCustomEnd] = useState(filters.end_date || '');

    // Filter patients list locally for instant performance
    const filteredPatients = patients.filter(
        p => p.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
             (p.address && p.address.toLowerCase().includes(searchQuery.toLowerCase()))
    );

    const handleOpenModal = (patientId: number) => {
        router.get('/patients', { patient_id: patientId }, { preserveState: true });
    };

    const handleCloseModal = () => {
        router.get('/patients', {}, { preserveState: true });
    };

    const handleFilterChange = (filterType: string) => {
        if (!selectedPatient) return;
        const queryParams: any = { patient_id: selectedPatient.id, filter: filterType };
        
        if (filterType === 'custom') {
            if (!customStart || !customEnd) return;
            queryParams.start_date = customStart;
            queryParams.end_date = customEnd;
        }

        router.get('/patients', queryParams, { preserveState: true });
    };

    return (
        <Layout title="Patient Records Module">
            <Head title="Patient Records" />

            <div className="bg-white border border-slate-200 shadow-sm rounded-2xl overflow-hidden">
                {/* Search Bar / Actions */}
                <div className="p-6 border-b border-slate-100 flex flex-col sm:flex-row justify-between items-center gap-4 bg-slate-50/50">
                    <div className="relative w-full sm:max-w-md">
                        <input
                            type="text"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder="Search patients by name or address..."
                            className="w-full pl-10 pr-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500 text-sm bg-white"
                        />
                        <Icons.Search size={18} className="absolute left-3.5 top-3 text-slate-400" />
                    </div>

                    <span className="text-xs font-semibold text-slate-500">
                        Showing {filteredPatients.length} of {patients.length} patients
                    </span>
                </div>

                {/* Patients Table */}
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="border-b border-slate-100 bg-slate-50/50 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                                <th className="px-6 py-4">Patient ID</th>
                                <th className="px-6 py-4">Name</th>
                                <th className="px-6 py-4">Contact Phone</th>
                                <th className="px-6 py-4">Address</th>
                                <th className="px-6 py-4 text-center">Total Visits</th>
                                <th className="px-6 py-4">Last Visit</th>
                                <th className="px-6 py-4 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 text-sm">
                            {filteredPatients.length > 0 ? (
                                filteredPatients.map(p => (
                                    <tr key={p.id} className="hover:bg-slate-50/50 transition-colors">
                                        <td className="px-6 py-4 font-mono text-xs font-semibold text-slate-500">
                                            #{String(p.id).padStart(4, '0')}
                                        </td>
                                        <td className="px-6 py-4 font-bold text-slate-800">
                                            {p.name}
                                        </td>
                                        <td className="px-6 py-4 text-slate-500">
                                            {p.phone || 'N/A'}
                                        </td>
                                        <td className="px-6 py-4 text-slate-500 truncate max-w-[200px]">
                                            {p.address || 'N/A'}
                                        </td>
                                        <td className="px-6 py-4 text-center">
                                            <span className="px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-600 text-xs font-bold">
                                                {p.total_visits}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-slate-500 font-medium">
                                            {p.last_visit}
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <button
                                                onClick={() => handleOpenModal(p.id)}
                                                className="px-3.5 py-1.5 border border-slate-200 rounded-lg text-xs font-bold text-emerald-600 bg-white hover:bg-emerald-50 hover:border-emerald-200 transition-all cursor-pointer"
                                            >
                                                View History
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan={7} className="px-6 py-12 text-center text-slate-400 text-xs">
                                        No patients match your search.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* URL-Driven Patient History Modal */}
            {selectedPatient && (
                <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-2xl border border-slate-200 max-w-4xl w-full max-h-[85vh] overflow-hidden flex flex-col shadow-2xl animate-in fade-in zoom-in-95 duration-205">
                        {/* Modal Header */}
                        <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50/80">
                            <div>
                                <h3 className="font-extrabold text-slate-800 text-base">
                                    Patient Dispensing History
                                </h3>
                                <p className="text-xs text-slate-400">View demographic summary and dispensed items</p>
                            </div>
                            <button
                                onClick={handleCloseModal}
                                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-105 hover:text-slate-800 transition-all cursor-pointer"
                            >
                                <Icons.X size={20} />
                            </button>
                        </div>

                        {/* Modal Body */}
                        <div className="flex-1 overflow-y-auto p-6 space-y-6">
                            {/* Patient Info Cards */}
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                                <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Demographics</span>
                                    <h4 className="text-sm font-bold text-slate-800 mt-1">{selectedPatient.name}</h4>
                                    <span className="text-xs text-slate-500 block mt-0.5">{selectedPatient.phone || 'No phone'}</span>
                                    <span className="text-xs text-slate-500 block truncate">{selectedPatient.address || 'No address'}</span>
                                </div>
                                <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Visits Summary</span>
                                    <h4 className="text-sm font-bold text-slate-800 mt-1">{selectedPatient.total_visits} visits</h4>
                                    <span className="text-xs text-slate-500 block mt-0.5">First: {selectedPatient.first_visit}</span>
                                    <span className="text-xs text-slate-500 block">Latest: {selectedPatient.latest_visit}</span>
                                </div>
                                <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 flex flex-col justify-between">
                                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Patient Tag</span>
                                    <span className="font-mono text-xs font-bold text-slate-450 block mt-1">
                                        #PAT-{String(selectedPatient.id).padStart(4, '0')}
                                    </span>
                                    <span className="text-[10px] font-semibold text-emerald-600">Active Record</span>
                                </div>
                            </div>

                            {/* Dispensing History Filters */}
                            <div className="border-t border-slate-100 pt-5 space-y-4">
                                <div className="flex flex-wrap items-center justify-between gap-3">
                                    <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                                        Dispensing Ledger
                                    </h4>

                                    {/* Date range presets */}
                                    <div className="flex bg-slate-100 rounded-lg p-0.5 border border-slate-100">
                                        {['all', 'today', 'this_week', 'this_month', 'custom'].map((f) => (
                                            <button
                                                key={f}
                                                type="button"
                                                onClick={() => handleFilterChange(f)}
                                                className={`px-3 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider transition-all cursor-pointer ${
                                                    filters.filter === f
                                                        ? 'bg-white text-slate-800 shadow-sm'
                                                        : 'text-slate-500 hover:text-slate-800'
                                                }`}
                                            >
                                                {f.replace('_', ' ')}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                {/* Custom Date Range Picker */}
                                {filters.filter === 'custom' && (
                                    <div className="flex flex-wrap items-end gap-3 bg-slate-50 p-4 rounded-xl border border-slate-100 max-w-md animate-in fade-in slide-in-from-top-1 duration-200">
                                        <div>
                                            <label className="block text-[10px] font-bold text-slate-400 mb-1">Start Date</label>
                                            <input
                                                type="date"
                                                value={customStart}
                                                onChange={(e) => setCustomStart(e.target.value)}
                                                className="px-2.5 py-1.5 border border-slate-200 rounded-lg text-xs bg-white"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-[10px] font-bold text-slate-400 mb-1">End Date</label>
                                            <input
                                                type="date"
                                                value={customEnd}
                                                onChange={(e) => setCustomEnd(e.target.value)}
                                                className="px-2.5 py-1.5 border border-slate-200 rounded-lg text-xs bg-white"
                                            />
                                        </div>
                                        <button
                                            type="button"
                                            onClick={() => handleFilterChange('custom')}
                                            className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold shadow-sm transition-all cursor-pointer"
                                        >
                                            Apply
                                        </button>
                                    </div>
                                )}
                            </div>

                            {/* Dispensing History Table */}
                            <div className="border border-slate-100 rounded-xl overflow-hidden">
                                <table className="w-full text-left border-collapse">
                                    <thead>
                                        <tr className="border-b border-slate-100 bg-slate-50/50 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                                            <th className="px-4 py-3">Date</th>
                                            <th className="px-4 py-3">Medicine</th>
                                            <th className="px-4 py-3">Generic Name</th>
                                            <th className="px-4 py-3 text-center">Qty</th>
                                            <th className="px-4 py-3">Pharmacist</th>
                                            <th className="px-4 py-3">Remarks</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100 text-xs">
                                        {history.length > 0 ? (
                                            history.map((h, idx) => (
                                                <tr key={idx} className="hover:bg-slate-50/30">
                                                    <td className="px-4 py-2.5 font-medium text-slate-500">{h.date}</td>
                                                    <td className="px-4 py-2.5 font-bold text-slate-800">{h.medicine}</td>
                                                    <td className="px-4 py-2.5 text-slate-500 italic">{h.generic_name}</td>
                                                    <td className="px-4 py-2.5 text-center font-bold text-slate-700">{h.quantity}</td>
                                                    <td className="px-4 py-2.5 text-slate-500">{h.pharmacist}</td>
                                                    <td className="px-4 py-2.5 text-slate-500 font-medium">{h.remarks || 'None'}</td>
                                                </tr>
                                            ))
                                        ) : (
                                            <tr>
                                                <td colSpan={6} className="px-4 py-8 text-center text-slate-400 font-medium">
                                                    No dispensing records found for the selected period.
                                                </td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>

                        {/* Modal Footer */}
                        <div className="px-6 py-4 border-t border-slate-100 flex justify-between items-center bg-slate-50/80">
                            <button
                                onClick={() => router.get(`/dispense?patient_id=${selectedPatient.id}`)}
                                className="px-6 py-2 bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer shadow-xs hover:scale-[1.01] active:scale-[0.99] select-none"
                            >
                                <Icons.Plus size={14} className="stroke-[2.5]" />
                                <span>Dispense Medicine (Add Med)</span>
                            </button>
                            <button
                                onClick={handleCloseModal}
                                className="px-4 py-2 border border-slate-200 rounded-lg text-xs font-bold text-slate-600 bg-white hover:bg-slate-50 transition-all cursor-pointer"
                            >
                                Close Modal
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </Layout>
    );
}
