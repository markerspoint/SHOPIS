import React, { useState, useEffect } from 'react';
import { Head, useForm } from '@inertiajs/react';
import Layout from '../components/Layout';
import { Icons } from '../components/Icons';

interface Patient {
    id: number;
    name: string;
    address: string | null;
    phone: string | null;
}

interface Medicine {
    id: number;
    name: string;
    generic_name: string;
    category: string;
    unit: string;
    current_stock: number;
    reorder_level: number;
}

interface DispensingProps {
    patients: Patient[];
    medicines: Medicine[];
    suggestedTransactionNo: string;
}

interface SelectedItem {
    medicine_id: string;
    quantity: number;
}

export default function Dispensing({ patients, medicines, suggestedTransactionNo }: DispensingProps) {
    const [patientSearch, setPatientSearch] = useState('');
    const [showPatientDropdown, setShowPatientDropdown] = useState(false);
    const [isNewPatient, setIsNewPatient] = useState(false);
    const [selectedPatientName, setSelectedPatientName] = useState('');

    const { data, setData, post, processing, errors, reset } = useForm({
        patient_id: '' as string | number,
        new_patient_name: '',
        new_patient_address: '',
        new_patient_phone: '',
        date_dispensed: new Date().toISOString().split('T')[0],
        remarks: '',
        notes: '',
        items: [{ medicine_id: '', quantity: 1 }] as SelectedItem[],
    });

    const filteredPatients = patients.filter(p =>
        p.name.toLowerCase().includes(patientSearch.toLowerCase())
    );

    const handleSelectPatient = (patient: Patient) => {
        setData(prev => ({
            ...prev,
            patient_id: patient.id,
            new_patient_name: '',
            new_patient_address: '',
            new_patient_phone: '',
        }));
        setSelectedPatientName(patient.name);
        setPatientSearch(patient.name);
        setShowPatientDropdown(false);
        setIsNewPatient(false);
    };

    const handleToggleNewPatient = (checked: boolean) => {
        setIsNewPatient(checked);
        if (checked) {
            setData(prev => ({ ...prev, patient_id: '' }));
            setSelectedPatientName('');
            setPatientSearch('');
        } else {
            setData(prev => ({
                ...prev,
                new_patient_name: '',
                new_patient_address: '',
                new_patient_phone: '',
            }));
        }
    };

    const handleAddItem = () => {
        setData('items', [...data.items, { medicine_id: '', quantity: 1 }]);
    };

    const handleRemoveItem = (index: number) => {
        const newItems = data.items.filter((_, i) => i !== index);
        setData('items', newItems);
    };

    const handleItemChange = (index: number, field: keyof SelectedItem, value: any) => {
        const newItems = data.items.map((item, i) => {
            if (i === index) {
                return { ...item, [field]: value };
            }
            return item;
        });
        setData('items', newItems);
    };

    const getMedicineDetails = (medId: string | number) => {
        return medicines.find(m => m.id === Number(medId));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        
        // Final frontend stock validation check before posting
        for (const item of data.items) {
            if (!item.medicine_id) continue;
            const med = getMedicineDetails(item.medicine_id);
            if (med && med.current_stock < item.quantity) {
                alert(`Insufficient stock for ${med.name}. Available: ${med.current_stock}.`);
                return;
            }
        }

        post('/dispense', {
            onSuccess: () => {
                reset();
                setPatientSearch('');
                setSelectedPatientName('');
                setIsNewPatient(false);
            }
        });
    };

    return (
        <Layout title="Patient Dispensing Module">
            <Head title="Dispense Medicine" />

            <div className="max-w-4xl mx-auto">
                <div className="bg-white border border-slate-200 shadow-xl rounded-2xl overflow-hidden">
                    <div className="bg-emerald-600 p-6 text-white flex justify-between items-center">
                        <div>
                            <h3 className="text-lg font-bold">Dispense Medicines Form</h3>
                            <p className="text-xs text-emerald-50 mt-0.5">Generate prescription dispensing slips and reduce stock</p>
                        </div>
                        <div className="text-right">
                            <span className="text-[10px] font-bold uppercase tracking-wider opacity-75 block">Transaction ID</span>
                            <span className="text-sm font-mono font-bold bg-white/10 px-2.5 py-1 rounded-md mt-1 inline-block">
                                {suggestedTransactionNo}
                            </span>
                        </div>
                    </div>

                    <form onSubmit={handleSubmit} className="p-8 space-y-6">
                        {(errors as any).error && (
                            <div className="p-4 bg-red-50 border border-red-200 rounded-xl flex items-center gap-3 text-xs font-semibold text-red-700">
                                <Icons.AlertTriangle size={18} />
                                <span>{(errors as any).error}</span>
                            </div>
                        )}

                        {/* Patient Lookup Section */}
                        <div className="bg-slate-50 p-5 rounded-2xl border border-slate-100 space-y-4">
                            <div className="flex items-center justify-between">
                                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                                    Patient Profile
                                </h4>
                                <label className="flex items-center gap-2 cursor-pointer text-xs font-bold text-emerald-605 select-none">
                                    <input
                                        type="checkbox"
                                        checked={isNewPatient}
                                        onChange={(e) => handleToggleNewPatient(e.target.checked)}
                                        className="rounded border-slate-300 text-emerald-500 focus:ring-emerald-500"
                                    />
                                    <span>Register New Patient</span>
                                </label>
                            </div>

                            {!isNewPatient ? (
                                <div className="relative">
                                    <label className="block text-xs font-bold text-slate-500 mb-1.5">Search Existing Patient</label>
                                    <div className="relative">
                                        <input
                                            type="text"
                                            value={patientSearch}
                                            onChange={(e) => {
                                                setPatientSearch(e.target.value);
                                                setShowPatientDropdown(true);
                                            }}
                                            onFocus={() => setShowPatientDropdown(true)}
                                            placeholder="Type patient name to search..."
                                            className="w-full pl-10 pr-4 py-3 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500 text-sm bg-white"
                                        />
                                        <Icons.Search size={18} className="absolute left-3.5 top-3.5 text-slate-400" />
                                    </div>

                                    {showPatientDropdown && patientSearch.trim() !== '' && (
                                        <div className="absolute w-full mt-1.5 bg-white border border-slate-200 rounded-xl shadow-xl z-30 max-h-48 overflow-y-auto">
                                            {filteredPatients.length > 0 ? (
                                                filteredPatients.map(p => (
                                                    <button
                                                        key={p.id}
                                                        type="button"
                                                        onClick={() => handleSelectPatient(p)}
                                                        className="w-full text-left px-4 py-2.5 hover:bg-slate-50 text-sm text-slate-700 flex justify-between items-center"
                                                    >
                                                        <span className="font-semibold">{p.name}</span>
                                                        <span className="text-xs text-slate-400 truncate max-w-[200px]">{p.address || 'No address'}</span>
                                                    </button>
                                                ))
                                            ) : (
                                                <div className="px-4 py-3 text-xs text-slate-400 text-center">
                                                    No patient found. Click "Register New Patient" above to add them.
                                                </div>
                                            )}
                                        </div>
                                    )}

                                    {selectedPatientName && (
                                        <div className="mt-3 p-3 bg-emerald-50 border border-emerald-100 rounded-xl text-xs font-semibold text-emerald-800 flex items-center gap-2">
                                            <Icons.CheckCircle size={15} />
                                            <span>Active Selection: <strong>{selectedPatientName}</strong> (ID: {data.patient_id})</span>
                                        </div>
                                    )}
                                    {errors.patient_id && <span className="text-red-500 text-xs block mt-1">{errors.patient_id}</span>}
                                </div>
                            ) : (
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                    <div className="md:col-span-1">
                                        <label className="block text-xs font-bold text-slate-500 mb-1.5">Full Name</label>
                                        <input
                                            type="text"
                                            value={data.new_patient_name}
                                            onChange={(e) => setData('new_patient_name', e.target.value)}
                                            placeholder="Enter Patient Name"
                                            className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500 text-sm bg-white"
                                        />
                                        {errors.new_patient_name && <span className="text-red-500 text-xs block mt-1">{errors.new_patient_name}</span>}
                                    </div>
                                    <div className="md:col-span-1">
                                        <label className="block text-xs font-bold text-slate-500 mb-1.5">Contact Phone</label>
                                        <input
                                            type="text"
                                            value={data.new_patient_phone}
                                            onChange={(e) => setData('new_patient_phone', e.target.value)}
                                            placeholder="Phone Number"
                                            className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500 text-sm bg-white"
                                        />
                                        {errors.new_patient_phone && <span className="text-red-500 text-xs block mt-1">{errors.new_patient_phone}</span>}
                                    </div>
                                    <div className="md:col-span-1">
                                        <label className="block text-xs font-bold text-slate-500 mb-1.5">Home Address</label>
                                        <input
                                            type="text"
                                            value={data.new_patient_address}
                                            onChange={(e) => setData('new_patient_address', e.target.value)}
                                            placeholder="Complete Address"
                                            className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500 text-sm bg-white"
                                        />
                                        {errors.new_patient_address && <span className="text-red-500 text-xs block mt-1">{errors.new_patient_address}</span>}
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Date Dispensed */}
                        <div>
                            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">Date Dispensed</label>
                            <input
                                type="date"
                                value={data.date_dispensed}
                                onChange={(e) => setData('date_dispensed', e.target.value)}
                                className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500 text-sm bg-white"
                            />
                            {errors.date_dispensed && <span className="text-red-500 text-xs block mt-1">{errors.date_dispensed}</span>}
                        </div>

                        {/* Medicines List Section */}
                        <div>
                            <div className="flex justify-between items-center mb-3">
                                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500">
                                    Prescribed Medicine(s)
                                </label>
                                <button
                                    type="button"
                                    onClick={handleAddItem}
                                    className="flex items-center gap-1 text-xs font-bold text-emerald-600 hover:text-emerald-700 cursor-pointer"
                                >
                                    <Icons.Plus size={14} />
                                    <span>Add Medicine</span>
                                </button>
                            </div>

                            <div className="space-y-4">
                                {data.items.map((item, idx) => {
                                    const selectedMed = getMedicineDetails(item.medicine_id);
                                    const isOutOfStock = selectedMed ? selectedMed.current_stock <= 0 : false;
                                    const isInsufficient = selectedMed ? selectedMed.current_stock < item.quantity : false;

                                    return (
                                        <div key={idx} className="flex flex-col md:flex-row gap-4 items-start bg-slate-50 p-4 rounded-2xl border border-slate-100 relative">
                                            {/* Select Medicine */}
                                            <div className="flex-1 w-full">
                                                <label className="block text-[10px] font-bold text-slate-400 mb-1">Select Medicine</label>
                                                <select
                                                    value={item.medicine_id}
                                                    onChange={(e) => handleItemChange(idx, 'medicine_id', e.target.value)}
                                                    className="w-full px-3 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/30 text-sm bg-white"
                                                >
                                                    <option value="">-- Choose Medicine --</option>
                                                    {medicines.map(m => (
                                                        <option key={m.id} value={m.id} disabled={m.current_stock <= 0}>
                                                            {m.name} {m.current_stock <= 0 ? '(Out of Stock)' : `(Avail: ${m.current_stock} ${m.unit})`}
                                                        </option>
                                                    ))}
                                                </select>
                                            </div>

                                            {/* Dispensed quantity */}
                                            <div className="w-full md:w-32">
                                                <label className="block text-[10px] font-bold text-slate-400 mb-1">Quantity</label>
                                                <input
                                                    type="number"
                                                    min="1"
                                                    value={item.quantity}
                                                    onChange={(e) => handleItemChange(idx, 'quantity', Number(e.target.value))}
                                                    className={`w-full px-3 py-2.5 border rounded-xl focus:outline-none focus:ring-2 text-sm bg-white ${
                                                        isInsufficient 
                                                            ? 'border-red-300 focus:ring-red-500/30 text-red-650' 
                                                            : 'border-slate-205 focus:ring-emerald-500/30'
                                                    }`}
                                                />
                                            </div>

                                            {/* Status Badge / Stock warning */}
                                            {selectedMed && (
                                                <div className="w-full md:w-44 flex flex-col justify-end h-[58px]">
                                                    <div className="text-[10px] leading-tight">
                                                        <span className="text-slate-400 block font-semibold">Stock Check:</span>
                                                        {isInsufficient ? (
                                                            <span className="text-red-600 font-bold">Insufficient stock! Only {selectedMed.current_stock} left.</span>
                                                        ) : (
                                                            <span className="text-emerald-600 font-semibold">{selectedMed.current_stock - item.quantity} {selectedMed.unit}s remaining.</span>
                                                        )}
                                                    </div>
                                                </div>
                                            )}

                                            {/* Remove row */}
                                            {data.items.length > 1 && (
                                                <button
                                                    type="button"
                                                    onClick={() => handleRemoveItem(idx)}
                                                    className="absolute md:relative right-2 top-2 md:right-0 md:top-0 md:mt-[23px] p-2 text-slate-450 hover:text-red-500 rounded-lg hover:bg-red-50 transition-all cursor-pointer"
                                                >
                                                    <Icons.X size={18} />
                                                </button>
                                            )}
                                        </div>
                                    );
                                })}
                            </div>
                            {errors.items && <span className="text-red-500 text-xs block mt-1">{errors.items}</span>}
                        </div>

                        {/* Remarks & Notes */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">Remarks / Signature Initials</label>
                                <input
                                    type="text"
                                    value={data.remarks}
                                    onChange={(e) => setData('remarks', e.target.value)}
                                    placeholder="Leave initials (e.g. JB, RPh)"
                                    className="w-full px-4 py-3 border border-slate-205 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/30 text-sm bg-white"
                                />
                                {errors.remarks && <span className="text-red-500 text-xs block mt-1">{errors.remarks}</span>}
                            </div>
                            <div>
                                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">Optional Prescription Notes</label>
                                <textarea
                                    value={data.notes}
                                    onChange={(e) => setData('notes', e.target.value)}
                                    placeholder="Dosage directions or special medical logs..."
                                    rows={1}
                                    className="w-full px-4 py-3 border border-slate-205 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/30 text-sm bg-white"
                                />
                                {errors.notes && <span className="text-red-500 text-xs block mt-1">{errors.notes}</span>}
                            </div>
                        </div>

                        {/* Submit Button */}
                        <div className="pt-4 flex justify-end">
                            <button
                                type="submit"
                                disabled={processing}
                                className="px-6 py-3.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl shadow-md text-sm font-bold flex items-center gap-2 cursor-pointer disabled:opacity-50 transition-all"
                            >
                                <Icons.CheckCircle size={18} />
                                <span>{processing ? 'Saving record...' : 'Submit Dispensing Record'}</span>
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </Layout>
    );
}
