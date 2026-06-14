import React, { useState } from 'react';
import { Head, useForm, router, usePage } from '@inertiajs/react';
import Layout from '../components/Layout';
import { Icons } from '../components/Icons';

interface MedicineRecord {
    id: number;
    name: string;
    generic_name: string;
    category: string;
    unit: string;
    current_stock: number;
    reorder_level: number;
    status: 'active' | 'archived';
    is_low_stock: boolean;
    is_out_of_stock: boolean;
}

interface SelectedMedicineHistory {
    id: number;
    type: 'in' | 'out' | 'adjustment';
    quantity: number;
    reference_type: string;
    date: string;
    notes: string | null;
    user: string;
}

interface InventoryProps {
    medicines: MedicineRecord[];
    selectedMedicine: MedicineRecord | null;
    history: SelectedMedicineHistory[];
}

export default function Inventory({ medicines, selectedMedicine, history }: InventoryProps) {
    const { auth } = usePage().props as any;
    const isAdmin = auth?.user?.role === 'admin';

    const [searchQuery, setSearchQuery] = useState('');
    const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'archived'>('active');
    
    // Modal controls
    const [showAddModal, setShowAddModal] = useState(false);
    const [editMedicine, setEditMedicine] = useState<MedicineRecord | null>(null);
    const [adjustMedicine, setAdjustMedicine] = useState<MedicineRecord | null>(null);

    // Form Hooks
    const addForm = useForm({
        name: '',
        generic_name: '',
        category: '',
        unit: 'Tablet',
        reorder_level: 10,
        initial_stock: 0,
    });

    const editForm = useForm({
        name: '',
        generic_name: '',
        category: '',
        unit: '',
        reorder_level: 0,
        status: 'active' as 'active' | 'archived',
    });

    const adjustForm = useForm({
        type: 'in' as 'in' | 'out' | 'adjustment',
        quantity: 0,
        notes: '',
    });

    // Fuzzy matching filter
    const filteredMedicines = medicines.filter(m => {
        const matchesSearch = m.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                              m.generic_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                              m.category.toLowerCase().includes(searchQuery.toLowerCase());
        
        if (statusFilter === 'all') return matchesSearch;
        return matchesSearch && m.status === statusFilter;
    });

    // Handle forms submit
    const handleAddSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        addForm.post('/inventory', {
            onSuccess: () => {
                addForm.reset();
                setShowAddModal(false);
            }
        });
    };

    const handleEditSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!editMedicine) return;
        editForm.put(`/inventory/${editMedicine.id}`, {
            onSuccess: () => {
                setEditMedicine(null);
            }
        });
    };

    const handleAdjustSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!adjustMedicine) return;
        adjustForm.post(`/inventory/${adjustMedicine.id}/adjust`, {
            onSuccess: () => {
                adjustForm.reset();
                setAdjustMedicine(null);
            }
        });
    };

    const handleOpenHistory = (medicineId: number) => {
        router.get('/inventory', { history_medicine_id: medicineId }, { preserveState: true });
    };

    const handleCloseHistory = () => {
        router.get('/inventory', {}, { preserveState: true });
    };

    const triggerArchive = (medicine: MedicineRecord) => {
        if (!confirm(`Are you sure you want to archive ${medicine.name}?`)) return;
        router.delete(`/inventory/${medicine.id}`);
    };

    return (
        <Layout title="Medicine Inventory Module">
            <Head title="Medicine Inventory" />

            {/* Header controls */}
            <div className="mb-6 flex flex-col sm:flex-row justify-between items-center gap-4">
                <div className="flex gap-2 bg-slate-100 rounded-lg p-0.5 border border-slate-150">
                    <button
                        onClick={() => setStatusFilter('active')}
                        className={`px-3.5 py-1.5 rounded-md text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
                            statusFilter === 'active'
                                ? 'bg-white text-slate-800 shadow-sm'
                                : 'text-slate-500 hover:text-slate-855'
                        }`}
                    >
                        Active
                    </button>
                    <button
                        onClick={() => setStatusFilter('archived')}
                        className={`px-3.5 py-1.5 rounded-md text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
                            statusFilter === 'archived'
                                ? 'bg-white text-slate-800 shadow-sm'
                                : 'text-slate-505 hover:text-slate-855'
                        }`}
                    >
                        Archived
                    </button>
                    <button
                        onClick={() => setStatusFilter('all')}
                        className={`px-3.5 py-1.5 rounded-md text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
                            statusFilter === 'all'
                                ? 'bg-white text-slate-800 shadow-sm'
                                : 'text-slate-505 hover:text-slate-855'
                        }`}
                    >
                        All
                    </button>
                </div>

                <div className="flex items-center gap-3 w-full sm:w-auto">
                    <div className="relative flex-1 sm:flex-none">
                        <input
                            type="text"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder="Search generic, name, category..."
                            className="w-full sm:w-64 pl-10 pr-4 py-2 border border-slate-200 rounded-xl text-xs bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
                        />
                        <Icons.Search size={14} className="absolute left-3.5 top-2.5 text-slate-400" />
                    </div>

                    {isAdmin && (
                        <button
                            onClick={() => setShowAddModal(true)}
                            className="px-4 py-2 bg-emerald-600 text-white rounded-xl shadow-sm text-xs font-bold flex items-center gap-1.5 cursor-pointer hover:bg-emerald-700 hover:shadow-md transition-all"
                        >
                            <Icons.Plus size={14} />
                            <span>Add Medicine</span>
                        </button>
                    )}
                </div>
            </div>

            {/* Medicines List Table */}
            <div className="bg-white border border-slate-205 shadow-sm rounded-2xl overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="border-b border-slate-100 bg-slate-50/50 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                                <th className="px-6 py-4">Medicine Name</th>
                                <th className="px-6 py-4">Generic Name</th>
                                <th className="px-6 py-4">Category</th>
                                <th className="px-6 py-4">Unit</th>
                                <th className="px-6 py-4 text-center">Current Stock</th>
                                <th className="px-6 py-4 text-center">Reorder Lvl</th>
                                <th className="px-6 py-4">Status</th>
                                <th className="px-6 py-4 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 text-sm">
                            {filteredMedicines.length > 0 ? (
                                filteredMedicines.map(m => {
                                    let badgeColor = 'bg-emerald-100 text-emerald-800';
                                    let badgeText = 'Available';
                                    
                                    if (m.is_out_of_stock) {
                                        badgeColor = 'bg-red-50 text-red-750';
                                        badgeText = 'Out of Stock';
                                    } else if (m.is_low_stock) {
                                        badgeColor = 'bg-amber-50 text-amber-750';
                                        badgeText = 'Low Stock';
                                    }

                                    return (
                                        <tr key={m.id} className="hover:bg-slate-50/50 transition-colors">
                                            <td className="px-6 py-4 font-bold text-slate-805">
                                                {m.name}
                                            </td>
                                            <td className="px-6 py-4 text-slate-555 italic">
                                                {m.generic_name}
                                            </td>
                                            <td className="px-6 py-4 text-slate-555 font-semibold">
                                                {m.category}
                                            </td>
                                            <td className="px-6 py-4 text-slate-500 text-xs">
                                                {m.unit}
                                            </td>
                                            <td className="px-6 py-4 text-center">
                                                <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${badgeColor}`}>
                                                    {m.current_stock}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 text-center text-slate-400 font-semibold">
                                                {m.reorder_level}
                                            </td>
                                            <td className="px-6 py-4">
                                                <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                                                    m.status === 'active' 
                                                        ? 'bg-emerald-50 text-emerald-600' 
                                                        : 'bg-slate-100 text-slate-500'
                                                }`}>
                                                    {m.status}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 text-right">
                                                <div className="flex justify-end gap-2">
                                                    <button
                                                        onClick={() => handleOpenHistory(m.id)}
                                                        title="View History"
                                                        className="p-1.5 border border-slate-200 rounded-lg text-slate-500 bg-white hover:bg-slate-50 cursor-pointer"
                                                    >
                                                        <Icons.History size={14} />
                                                    </button>
                                                    
                                                    {isAdmin ? (
                                                        <>
                                                            <button
                                                                onClick={() => {
                                                                    setAdjustMedicine(m);
                                                                    adjustForm.setData({ type: 'in', quantity: 0, notes: '' });
                                                                }}
                                                                title="Adjust Stock"
                                                                className="px-2 py-1.5 border border-slate-200 rounded-lg text-xs font-bold text-amber-600 bg-white hover:bg-amber-50 cursor-pointer"
                                                            >
                                                                Adjust
                                                            </button>
                                                            <button
                                                                onClick={() => {
                                                                    setEditMedicine(m);
                                                                    editForm.setData({
                                                                        name: m.name,
                                                                        generic_name: m.generic_name,
                                                                        category: m.category,
                                                                        unit: m.unit,
                                                                        reorder_level: m.reorder_level,
                                                                        status: m.status,
                                                                    });
                                                                }}
                                                                title="Edit Profile"
                                                                className="p-1.5 border border-slate-200 rounded-lg text-slate-600 bg-white hover:bg-slate-50 cursor-pointer"
                                                            >
                                                                <Icons.Edit size={14} />
                                                            </button>
                                                            {m.status === 'active' && (
                                                                <button
                                                                    onClick={() => triggerArchive(m)}
                                                                    title="Archive"
                                                                    className="p-1.5 border border-slate-200 rounded-lg text-red-500 bg-white hover:bg-red-50 cursor-pointer"
                                                                >
                                                                    <Icons.Archive size={14} />
                                                                </button>
                                                            )}
                                                        </>
                                                    ) : (
                                                        <span className="text-xs text-slate-400 font-medium italic select-none">View only</span>
                                                    )}
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })
                            ) : (
                                <tr>
                                    <td colSpan={8} className="px-6 py-12 text-center text-slate-400 text-xs">
                                        No medicines found matching the filters.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* MODAL 1: ADD MEDICINE */}
            {showAddModal && (
                <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-2xl border border-slate-200 max-w-md w-full p-6 shadow-2xl animate-in fade-in zoom-in-95 duration-200">
                        <div className="flex justify-between items-center mb-6">
                            <h3 className="font-bold text-slate-800 text-base">Register New Medicine</h3>
                            <button onClick={() => setShowAddModal(false)} className="text-slate-400 hover:text-slate-600 cursor-pointer">
                                <Icons.X size={18} />
                            </button>
                        </div>
                        <form onSubmit={handleAddSubmit} className="space-y-4">
                            <div>
                                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Brand Name</label>
                                <input
                                    type="text"
                                    required
                                    value={addForm.data.name}
                                    onChange={e => addForm.setData('name', e.target.value)}
                                    placeholder="e.g. Paracetamol 500mg"
                                    className="w-full px-3 py-2 border border-slate-250 rounded-xl text-sm bg-white"
                                />
                            </div>
                            <div>
                                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Generic Name</label>
                                <input
                                    type="text"
                                    required
                                    value={addForm.data.generic_name}
                                    onChange={e => addForm.setData('generic_name', e.target.value)}
                                    placeholder="e.g. Paracetamol"
                                    className="w-full px-3 py-2 border border-slate-250 rounded-xl text-sm bg-white"
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Category</label>
                                    <input
                                        type="text"
                                        required
                                        value={addForm.data.category}
                                        onChange={e => addForm.setData('category', e.target.value)}
                                        placeholder="e.g. Analgesics"
                                        className="w-full px-3 py-2 border border-slate-250 rounded-xl text-sm bg-white"
                                    />
                                </div>
                                <div>
                                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Unit</label>
                                    <select
                                        value={addForm.data.unit}
                                        onChange={e => addForm.setData('unit', e.target.value)}
                                        className="w-full px-3 py-2 border border-slate-250 rounded-xl text-sm bg-white"
                                    >
                                        <option value="Tablet">Tablet</option>
                                        <option value="Capsule">Capsule</option>
                                        <option value="Syrup">Syrup (Bottle)</option>
                                        <option value="Inhaler">Inhaler</option>
                                        <option value="Ointment">Ointment</option>
                                    </select>
                                </div>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Reorder Level</label>
                                    <input
                                        type="number"
                                        min="0"
                                        value={addForm.data.reorder_level}
                                        onChange={e => addForm.setData('reorder_level', Number(e.target.value))}
                                        className="w-full px-3 py-2 border border-slate-250 rounded-xl text-sm bg-white"
                                    />
                                </div>
                                <div>
                                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Starting Stock</label>
                                    <input
                                        type="number"
                                        min="0"
                                        value={addForm.data.initial_stock}
                                        onChange={e => addForm.setData('initial_stock', Number(e.target.value))}
                                        className="w-full px-3 py-2 border border-slate-250 rounded-xl text-sm bg-white"
                                    />
                                </div>
                            </div>

                            <button
                                type="submit"
                                disabled={addForm.processing}
                                className="w-full mt-4 py-3 bg-emerald-650 hover:bg-emerald-700 text-white font-bold rounded-xl shadow-md cursor-pointer"
                            >
                                Register Drug
                            </button>
                        </form>
                    </div>
                </div>
            )}

            {/* MODAL 2: EDIT MEDICINE PROFILE */}
            {editMedicine && (
                <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-2xl border border-slate-200 max-w-md w-full p-6 shadow-2xl animate-in fade-in zoom-in-95 duration-200">
                        <div className="flex justify-between items-center mb-6">
                            <h3 className="font-bold text-slate-800 text-base">Edit Medicine Details</h3>
                            <button onClick={() => setEditMedicine(null)} className="text-slate-400 hover:text-slate-600 cursor-pointer">
                                <Icons.X size={18} />
                            </button>
                        </div>
                        <form onSubmit={handleEditSubmit} className="space-y-4">
                            <div>
                                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Brand Name</label>
                                <input
                                    type="text"
                                    required
                                    value={editForm.data.name}
                                    onChange={e => editForm.setData('name', e.target.value)}
                                    className="w-full px-3 py-2 border border-slate-250 rounded-xl text-sm bg-white"
                                />
                            </div>
                            <div>
                                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Generic Name</label>
                                <input
                                    type="text"
                                    required
                                    value={editForm.data.generic_name}
                                    onChange={e => editForm.setData('generic_name', e.target.value)}
                                    className="w-full px-3 py-2 border border-slate-250 rounded-xl text-sm bg-white"
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Category</label>
                                    <input
                                        type="text"
                                        required
                                        value={editForm.data.category}
                                        onChange={e => editForm.setData('category', e.target.value)}
                                        className="w-full px-3 py-2 border border-slate-250 rounded-xl text-sm bg-white"
                                    />
                                </div>
                                <div>
                                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Unit</label>
                                    <input
                                        type="text"
                                        required
                                        value={editForm.data.unit}
                                        onChange={e => editForm.setData('unit', e.target.value)}
                                        className="w-full px-3 py-2 border border-slate-250 rounded-xl text-sm bg-white"
                                    />
                                </div>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Reorder Level</label>
                                    <input
                                        type="number"
                                        min="0"
                                        value={editForm.data.reorder_level}
                                        onChange={e => editForm.setData('reorder_level', Number(e.target.value))}
                                        className="w-full px-3 py-2 border border-slate-250 rounded-xl text-sm bg-white"
                                    />
                                </div>
                                <div>
                                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Status</label>
                                    <select
                                        value={editForm.data.status}
                                        onChange={e => editForm.setData('status', e.target.value as any)}
                                        className="w-full px-3 py-2 border border-slate-250 rounded-xl text-sm bg-white"
                                    >
                                        <option value="active">Active</option>
                                        <option value="archived">Archived</option>
                                    </select>
                                </div>
                            </div>

                            <button
                                type="submit"
                                disabled={editForm.processing}
                                className="w-full mt-4 py-3 bg-emerald-650 hover:bg-emerald-700 text-white font-bold rounded-xl shadow-md cursor-pointer"
                            >
                                Save Changes
                            </button>
                        </form>
                    </div>
                </div>
            )}

            {/* MODAL 3: PERFORM STOCK ADJUSTMENT */}
            {adjustMedicine && (
                <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-2xl border border-slate-200 max-w-md w-full p-6 shadow-2xl animate-in fade-in zoom-in-95 duration-200">
                        <div className="flex justify-between items-center mb-6">
                            <div>
                                <h3 className="font-bold text-slate-800 text-base">Adjust Stock Level</h3>
                                <span className="text-xs text-slate-400 block mt-0.5">{adjustMedicine.name} (Stock: {adjustMedicine.current_stock})</span>
                            </div>
                            <button onClick={() => setAdjustMedicine(null)} className="text-slate-400 hover:text-slate-655 cursor-pointer">
                                <Icons.X size={18} />
                            </button>
                        </div>
                        <form onSubmit={handleAdjustSubmit} className="space-y-4">
                            <div>
                                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Adjustment Type</label>
                                <select
                                    value={adjustForm.data.type}
                                    onChange={e => adjustForm.setData('type', e.target.value as any)}
                                    className="w-full px-3 py-2.5 border border-slate-250 rounded-xl text-sm bg-white"
                                >
                                    <option value="in">Stock In (Receive Supply)</option>
                                    <option value="out">Stock Out (Deduct Stock)</option>
                                    <option value="adjustment">Manual Correction (Override Count)</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                                    {adjustForm.data.type === 'adjustment' ? 'Final Count Override' : 'Quantity to Apply'}
                                </label>
                                <input
                                    type="number"
                                    min="0"
                                    required
                                    value={adjustForm.data.quantity}
                                    onChange={e => adjustForm.setData('quantity', Number(e.target.value))}
                                    className="w-full px-3 py-2 border border-slate-250 rounded-xl text-sm bg-white"
                                />
                            </div>
                            <div>
                                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Reason / Reference Notes</label>
                                <textarea
                                    required
                                    value={adjustForm.data.notes}
                                    onChange={e => adjustForm.setData('notes', e.target.value)}
                                    placeholder="e.g. Received shipment #908, Corrected audit mismatch..."
                                    rows={2}
                                    className="w-full px-3 py-2 border border-slate-250 rounded-xl text-sm bg-white"
                                />
                            </div>

                            <button
                                type="submit"
                                disabled={adjustForm.processing}
                                className="w-full mt-4 py-3 bg-emerald-650 hover:bg-emerald-700 text-white font-bold rounded-xl shadow-md cursor-pointer"
                            >
                                Apply Stock Change
                            </button>
                        </form>
                    </div>
                </div>
            )}

            {/* MODAL 4: VIEW STOCK MOVEMENT HISTORY */}
            {selectedMedicine && (
                <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-2xl border border-slate-200 max-w-2xl w-full max-h-[80vh] flex flex-col shadow-2xl animate-in fade-in zoom-in-95 duration-200">
                        <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50/80">
                            <div>
                                <h3 className="font-extrabold text-slate-805 text-base">
                                    Stock Movement Ledger
                                </h3>
                                <p className="text-xs text-slate-400">{selectedMedicine.name} (Stock: {selectedMedicine.current_stock})</p>
                            </div>
                            <button
                                onClick={handleCloseHistory}
                                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-105 hover:text-slate-800 transition-all cursor-pointer"
                            >
                                <Icons.X size={20} />
                            </button>
                        </div>

                        <div className="flex-1 overflow-y-auto p-6">
                            <div className="border border-slate-150 rounded-xl overflow-hidden">
                                <table className="w-full text-left border-collapse">
                                    <thead>
                                        <tr className="border-b border-slate-150 bg-slate-50/50 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                                            <th className="px-4 py-3">Timestamp</th>
                                            <th className="px-4 py-3">Type</th>
                                            <th className="px-4 py-3 text-center">Qty</th>
                                            <th className="px-4 py-3">Reference / Cause</th>
                                            <th className="px-4 py-3">User</th>
                                            <th className="px-4 py-3">Notes</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100 text-xs">
                                        {history.length > 0 ? (
                                            history.map((h, idx) => (
                                                <tr key={idx} className="hover:bg-slate-50/30">
                                                    <td className="px-4 py-2.5 font-medium text-slate-500 truncate max-w-[120px]">{h.date}</td>
                                                    <td className="px-4 py-2.5">
                                                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                                                            h.type === 'in'
                                                                ? 'bg-emerald-50 text-emerald-600'
                                                                : h.type === 'out'
                                                                ? 'bg-red-50 text-red-655'
                                                                : 'bg-amber-50 text-amber-655'
                                                        }`}>
                                                            {h.type}
                                                        </span>
                                                    </td>
                                                    <td className="px-4 py-2.5 text-center font-bold">{h.quantity}</td>
                                                    <td className="px-4 py-2.5 text-slate-505 font-semibold uppercase text-[9px]">{h.reference_type}</td>
                                                    <td className="px-4 py-2.5 text-slate-505">{h.user}</td>
                                                    <td className="px-4 py-2.5 text-slate-505 italic font-medium">{h.notes || 'None'}</td>
                                                </tr>
                                            ))
                                        ) : (
                                            <tr>
                                                <td colSpan={6} className="px-4 py-8 text-center text-slate-400 font-medium">
                                                    No stock adjustments logged for this medicine.
                                                </td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>

                        <div className="px-6 py-4 border-t border-slate-100 flex justify-end bg-slate-50/80">
                            <button
                                onClick={handleCloseHistory}
                                className="px-4 py-2 border border-slate-205 rounded-lg text-xs font-bold text-slate-655 bg-white hover:bg-slate-50 transition-all cursor-pointer"
                            >
                                Close Ledger
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </Layout>
    );
}
