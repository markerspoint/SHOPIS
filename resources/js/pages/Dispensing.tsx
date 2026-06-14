import React from 'react';
import { Head } from '@inertiajs/react';
import Layout from '../components/Layout';
import { Icons } from '../components/Icons';
import { DispensingProps } from '../types/dispensing';
import { useDispenseForm } from '../hooks/dispensinghooks';

export default function Dispensing({
    patients,
    medicines,
    suggestedTransactionNo,
    preselectedPatientId,
}: DispensingProps) {
    const {
        patientSearch,
        setPatientSearch,
        showPatientDropdown,
        setShowPatientDropdown,
        isNewPatient,
        selectedPatientName,
        setSelectedPatientName,
        data,
        setData,
        errors,
        processing,
        filteredPatients,
        handleSelectPatient,
        handleToggleNewPatient,
        handleAddItem,
        handleRemoveItem,
        handleItemChange,
        getMedicineDetails,
        handleSubmit,
    } = useDispenseForm(patients, medicines, preselectedPatientId);

    return (
        <Layout title="Patient Dispensing Module">
            <Head title="Dispense Medicine" />

            <div className="mx-auto max-w-5xl space-y-6">
                {/* Form Header Card */}
                <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:flex-row sm:items-center">
                    <div className="flex items-center gap-4">
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-emerald-100 bg-emerald-50 text-emerald-600 shadow-xs">
                            <Icons.Dispense
                                size={24}
                                className="stroke-[2.2]"
                            />
                        </div>
                        <div>
                            <h3 className="text-xl leading-tight font-bold text-slate-900">
                                Patient Dispensing Slip
                            </h3>
                            <p className="mt-1 text-xs text-slate-500">
                                Register patient, check generic stocks, and
                                dispense medicines
                            </p>
                        </div>
                    </div>
                    <div className="flex items-center gap-2.5 self-start rounded-xl border border-slate-200 bg-slate-50 px-4 py-2 sm:self-auto">
                        <span className="text-[10px] font-bold tracking-wider text-slate-400 uppercase">
                            TX NO:
                        </span>
                        <span className="font-mono text-sm font-bold text-slate-700">
                            {suggestedTransactionNo}
                        </span>
                    </div>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6">
                    {/* Error Alerts */}
                    {(errors as any).error && (
                        <div className="flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-xs font-semibold text-red-700 shadow-xs">
                            <Icons.AlertTriangle
                                size={18}
                                className="shrink-0 text-red-500"
                            />
                            <span>{(errors as any).error}</span>
                        </div>
                    )}

                    {/* Top Section Grid (Patient Profile + Date/Info) */}
                    <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
                        {/* Patient Profile Card (2 columns) */}
                        <div className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs lg:col-span-2">
                            <div className="flex flex-col justify-between gap-4 border-b border-slate-100 pb-2 sm:flex-row sm:items-center">
                                <div className="flex items-center gap-2">
                                    <Icons.User
                                        size={18}
                                        className="text-slate-400"
                                    />
                                    <h4 className="text-xs font-bold tracking-wider text-slate-500 uppercase">
                                        Patient Demographics
                                    </h4>
                                </div>

                                {/* Segmented Tab Control */}
                                <div className="flex w-fit self-start rounded-xl bg-slate-100 p-1 sm:self-auto">
                                    <button
                                        type="button"
                                        onClick={() =>
                                            handleToggleNewPatient(false)
                                        }
                                        className={`cursor-pointer rounded-lg px-3.5 py-1.5 text-xs font-bold transition-all ${
                                            !isNewPatient
                                                ? 'bg-white text-emerald-700 shadow-xs'
                                                : 'text-slate-500 hover:text-slate-800'
                                        }`}
                                    >
                                        Search Patient
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() =>
                                            handleToggleNewPatient(true)
                                        }
                                        className={`cursor-pointer rounded-lg px-3.5 py-1.5 text-xs font-bold transition-all ${
                                            isNewPatient
                                                ? 'bg-white text-emerald-700 shadow-xs'
                                                : 'text-slate-500 hover:text-slate-800'
                                        }`}
                                    >
                                        Register New
                                    </button>
                                </div>
                            </div>

                            {/* Search Mode */}
                            {!isNewPatient ? (
                                <div className="relative">
                                    <label className="mb-2 block text-xs font-bold text-slate-500">
                                        Search Existing Patient
                                    </label>
                                    <div className="relative">
                                        <input
                                            type="text"
                                            value={patientSearch}
                                            onChange={(e) => {
                                                setPatientSearch(
                                                    e.target.value,
                                                );
                                                setShowPatientDropdown(true);
                                            }}
                                            onFocus={() =>
                                                setShowPatientDropdown(true)
                                            }
                                            placeholder="Type patient name to search..."
                                            className="w-full rounded-xl border border-slate-200 bg-white py-3 pr-4 pl-10 text-sm font-medium text-slate-800 transition-all focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 focus:outline-none"
                                        />
                                        <Icons.Search
                                            size={18}
                                            className="absolute top-3.5 left-3.5 text-slate-400"
                                        />
                                    </div>

                                    {showPatientDropdown &&
                                        patientSearch.trim() !== '' && (
                                            <div className="absolute z-30 mt-2 max-h-48 w-full divide-y divide-slate-100 overflow-y-auto rounded-xl border border-slate-200 bg-white shadow-lg">
                                                {filteredPatients.length > 0 ? (
                                                    filteredPatients.map(
                                                        (p) => (
                                                            <button
                                                                key={p.id}
                                                                type="button"
                                                                onClick={() =>
                                                                    handleSelectPatient(
                                                                        p,
                                                                    )
                                                                }
                                                                className="flex w-full cursor-pointer items-center justify-between px-4 py-3 text-left text-sm text-slate-700 transition-colors hover:bg-slate-50/80"
                                                            >
                                                                <span className="font-semibold text-slate-800">
                                                                    {p.name}
                                                                </span>
                                                                <span className="max-w-[200px] truncate text-xs text-slate-400">
                                                                    {p.address ||
                                                                        'No address'}
                                                                </span>
                                                            </button>
                                                        ),
                                                    )
                                                ) : (
                                                    <div className="px-4 py-4 text-center text-xs text-slate-400">
                                                        No patient found. Check
                                                        spelling or register
                                                        new.
                                                    </div>
                                                )}
                                            </div>
                                        )}

                                    {selectedPatientName && (
                                        <div className="mt-4 flex items-center justify-between gap-4 rounded-xl border border-emerald-100 bg-emerald-50/50 p-4 shadow-2xs">
                                            <div className="flex items-center gap-3">
                                                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-emerald-200 bg-emerald-100 text-sm font-bold text-emerald-700">
                                                    {selectedPatientName.charAt(
                                                        0,
                                                    )}
                                                </div>
                                                <div>
                                                    <h5 className="text-sm leading-none font-bold text-slate-800">
                                                        {selectedPatientName}
                                                    </h5>
                                                    <p className="mt-1.5 text-[10px] font-semibold text-slate-500">
                                                        Selected Outpatient
                                                        &bull; ID: #
                                                        {data.patient_id}
                                                    </p>
                                                </div>
                                            </div>
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    setData('patient_id', '');
                                                    setSelectedPatientName('');
                                                    setPatientSearch('');
                                                }}
                                                className="cursor-pointer rounded-lg border border-emerald-200 bg-white px-3 py-1.5 text-xs font-bold text-emerald-700 shadow-2xs transition-all hover:border-emerald-300 hover:text-emerald-800"
                                            >
                                                Change
                                            </button>
                                        </div>
                                    )}
                                    {errors.patient_id && (
                                        <span className="mt-1.5 block text-xs text-red-500">
                                            {errors.patient_id}
                                        </span>
                                    )}
                                </div>
                            ) : (
                                /* New Patient Registration Form */
                                <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                                    <div className="md:col-span-1">
                                        <label className="mb-2 block text-xs font-bold text-slate-500">
                                            Full Name
                                        </label>
                                        <div className="relative">
                                            <input
                                                type="text"
                                                value={data.new_patient_name}
                                                onChange={(e) =>
                                                    setData(
                                                        'new_patient_name',
                                                        e.target.value,
                                                    )
                                                }
                                                placeholder="Enter Patient Name"
                                                className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pr-4 pl-10 text-sm font-medium text-slate-800 transition-all focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 focus:outline-none"
                                            />
                                            <Icons.User
                                                size={16}
                                                className="absolute top-3.5 left-3.5 text-slate-400"
                                            />
                                        </div>
                                        {errors.new_patient_name && (
                                            <span className="mt-1.5 block text-xs text-red-500">
                                                {errors.new_patient_name}
                                            </span>
                                        )}
                                    </div>
                                    <div className="md:col-span-1">
                                        <label className="mb-2 block text-xs font-bold text-slate-500">
                                            Contact Phone
                                        </label>
                                        <div className="relative">
                                            <input
                                                type="text"
                                                value={data.new_patient_phone}
                                                onChange={(e) =>
                                                    setData(
                                                        'new_patient_phone',
                                                        e.target.value,
                                                    )
                                                }
                                                placeholder="Phone Number"
                                                className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pr-4 pl-10 text-sm font-medium text-slate-800 transition-all focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 focus:outline-none"
                                            />
                                            <Icons.Phone
                                                size={16}
                                                className="absolute top-3.5 left-3.5 text-slate-400"
                                            />
                                        </div>
                                        {errors.new_patient_phone && (
                                            <span className="mt-1.5 block text-xs text-red-500">
                                                {errors.new_patient_phone}
                                            </span>
                                        )}
                                    </div>
                                    <div className="md:col-span-1">
                                        <label className="mb-2 block text-xs font-bold text-slate-500">
                                            Home Address
                                        </label>
                                        <div className="relative">
                                            <input
                                                type="text"
                                                value={data.new_patient_address}
                                                onChange={(e) =>
                                                    setData(
                                                        'new_patient_address',
                                                        e.target.value,
                                                    )
                                                }
                                                placeholder="Complete Address"
                                                className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pr-4 pl-10 text-sm font-medium text-slate-800 transition-all focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 focus:outline-none"
                                            />
                                            <Icons.MapPin
                                                size={16}
                                                className="absolute top-3.5 left-3.5 text-slate-400"
                                            />
                                        </div>
                                        {errors.new_patient_address && (
                                            <span className="mt-1.5 block text-xs text-red-500">
                                                {errors.new_patient_address}
                                            </span>
                                        )}
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Date Dispensed Card (1 column) */}
                        <div className="flex flex-col justify-between space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs lg:col-span-1">
                            <div>
                                <div className="mb-2 flex items-center gap-2">
                                    <Icons.Calendar
                                        size={18}
                                        className="text-slate-400"
                                    />
                                    <label className="block text-xs font-bold tracking-wider text-slate-500 uppercase">
                                        Date Dispensed
                                    </label>
                                </div>
                                <div className="relative">
                                    <input
                                        type="date"
                                        value={data.date_dispensed}
                                        onChange={(e) =>
                                            setData(
                                                'date_dispensed',
                                                e.target.value,
                                            )
                                        }
                                        className="w-full cursor-pointer rounded-xl border border-slate-200 bg-white py-2.5 pr-4 pl-10 text-sm font-medium text-slate-800 transition-all focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 focus:outline-none"
                                    />
                                    <Icons.Calendar
                                        size={16}
                                        className="pointer-events-none absolute top-3 left-3.5 text-slate-400"
                                    />
                                </div>
                                {errors.date_dispensed && (
                                    <span className="mt-1.5 block text-xs text-red-500">
                                        {errors.date_dispensed}
                                    </span>
                                )}
                            </div>
                            <div className="flex items-start gap-2.5 rounded-xl border border-slate-100 bg-slate-50 p-3.5">
                                <Icons.Info
                                    size={16}
                                    className="mt-0.5 shrink-0 text-slate-400"
                                />
                                <p className="text-[10px] leading-normal font-medium text-slate-500">
                                    Double-check that the transaction date
                                    matches prescription records for accurate
                                    inventory audit logs.
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Prescribed Medicines Section */}
                    <div className="space-y-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
                        <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                            <div className="flex items-center gap-2">
                                <Icons.Dispense
                                    size={18}
                                    className="text-slate-400"
                                />
                                <label className="block text-xs font-bold tracking-wider text-slate-500 uppercase">
                                    Prescribed Medicine(s)
                                </label>
                            </div>
                            <button
                                type="button"
                                onClick={handleAddItem}
                                className="flex cursor-pointer items-center gap-1.5 rounded-lg border border-emerald-100 bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-600 shadow-2xs transition-all hover:bg-emerald-100 hover:text-emerald-700"
                            >
                                <Icons.Plus
                                    size={14}
                                    className="stroke-[2.5]"
                                />
                                <span>Add Medicine</span>
                            </button>
                        </div>

                        <div className="space-y-6">
                            {data.items.map((item, idx) => {
                                const selectedMed = getMedicineDetails(
                                    item.medicine_name,
                                );

                                return (
                                    <div
                                        key={idx}
                                        className="group relative flex flex-col items-stretch gap-4 rounded-2xl border border-slate-200/80 bg-slate-50/50 p-5 pt-8 transition-all hover:bg-slate-50/80 md:flex-row md:pt-5"
                                    >
                                        {/* Overlap Item Index Badge */}
                                        <div className="absolute -top-3 left-4 z-10 rounded-full bg-slate-900 px-2.5 py-0.5 text-[10px] font-bold tracking-wider text-white shadow-xs">
                                            DRUG{' '}
                                            {String(idx + 1).padStart(2, '0')}
                                        </div>

                                        {/* Medicine Autocomplete Text Input */}
                                        <div className="min-w-0 flex-1">
                                            <label className="mb-1.5 block text-[10px] font-bold tracking-wider text-slate-400 uppercase">
                                                Select or Add Medicine
                                            </label>
                                            <div className="relative">
                                                <input
                                                    type="text"
                                                    list="medicines-list"
                                                    value={item.medicine_name}
                                                    onChange={(e) =>
                                                        handleItemChange(
                                                            idx,
                                                            'medicine_name',
                                                            e.target.value,
                                                        )
                                                    }
                                                    placeholder="Type brand/generic name..."
                                                    className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pr-4 pl-10 text-sm font-semibold text-slate-800 transition-all focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 focus:outline-none"
                                                />
                                                <Icons.Pill
                                                    size={16}
                                                    className="pointer-events-none absolute top-3.5 left-3.5 text-slate-400"
                                                />
                                            </div>
                                        </div>

                                        {/* Dispensed quantity */}
                                        <div className="w-full md:w-36">
                                            <label className="mb-1.5 block text-[10px] font-bold tracking-wider text-slate-400 uppercase">
                                                Quantity
                                            </label>
                                            <div className="relative">
                                                <input
                                                    type="number"
                                                    min="1"
                                                    value={item.quantity}
                                                    onChange={(e) =>
                                                        handleItemChange(
                                                            idx,
                                                            'quantity',
                                                            e.target.value ===
                                                                ''
                                                                ? ''
                                                                : Number(
                                                                      e.target
                                                                          .value,
                                                                  ),
                                                        )
                                                    }
                                                    className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pr-4 pl-10 text-sm font-bold text-slate-800 transition-all focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 focus:outline-none"
                                                />
                                                <Icons.Hash
                                                    size={16}
                                                    className="absolute top-3.5 left-3.5 text-slate-400"
                                                />
                                            </div>
                                        </div>

                                        {/* Medicine Info Details */}
                                        <div className="flex w-full flex-col justify-end md:w-64">
                                            <div className="flex h-[42px] items-center">
                                                {selectedMed ? (
                                                    <div className="text-slate-650 flex w-full flex-col justify-center rounded-xl border border-slate-200 bg-slate-100 px-3.5 py-2 text-[10px] leading-normal font-semibold shadow-2xs">
                                                        <div>
                                                            <span className="text-slate-405 font-bold tracking-wider uppercase">
                                                                Generic:
                                                            </span>{' '}
                                                            {
                                                                selectedMed.generic_name
                                                            }
                                                        </div>
                                                        <div className="mt-0.5">
                                                            <span className="text-slate-405 font-bold tracking-wider uppercase">
                                                                Category:
                                                            </span>{' '}
                                                            {
                                                                selectedMed.category
                                                            }
                                                        </div>
                                                    </div>
                                                ) : item.medicine_name.trim() !==
                                                  '' ? (
                                                    <div className="flex w-full flex-col justify-center rounded-xl border border-amber-100 bg-amber-50 px-3.5 py-2 text-[10px] leading-normal font-semibold text-amber-800 shadow-2xs">
                                                        <div className="font-bold tracking-wider text-amber-700 uppercase">
                                                            New Medicine
                                                        </div>
                                                        <div className="mt-0.5 text-[9px] font-medium text-amber-600">
                                                            Will be registered
                                                            in catalog
                                                        </div>
                                                    </div>
                                                ) : (
                                                    <div className="pl-1 text-xs text-slate-400 italic select-none">
                                                        Type medicine to view
                                                        details
                                                    </div>
                                                )}
                                            </div>
                                        </div>

                                        {/* Remove row */}
                                        {data.items.length > 1 && (
                                            <div className="flex flex-col justify-end">
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        handleRemoveItem(idx)
                                                    }
                                                    className="flex h-[42px] shrink-0 cursor-pointer items-center justify-center rounded-xl border border-slate-200 p-3 text-slate-400 shadow-2xs transition-all hover:border-red-200 hover:bg-red-50/50 hover:text-red-600"
                                                    title="Remove Medicine"
                                                >
                                                    <Icons.X size={16} />
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                );
                            })}

                            {/* Datalist helper for autocomplete */}
                            <datalist id="medicines-list">
                                {medicines.map((m) => (
                                    <option key={m.id} value={m.name}>
                                        {m.generic_name
                                            ? `${m.generic_name} (${m.category})`
                                            : m.category}
                                    </option>
                                ))}
                            </datalist>
                        </div>
                        {errors.items && (
                            <span className="mt-1 block text-xs text-red-500">
                                {errors.items}
                            </span>
                        )}
                    </div>

                    {/* Remarks & Notes Section */}
                    <div className="grid grid-cols-1 gap-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs md:grid-cols-2">
                        <div>
                            <div className="mb-2 flex items-center gap-2">
                                <Icons.Edit
                                    size={16}
                                    className="text-slate-400"
                                />
                                <label className="block text-xs font-bold tracking-wider text-slate-500 uppercase">
                                    Remarks / Signature Initials
                                </label>
                            </div>
                            <div className="relative">
                                <input
                                    type="text"
                                    value={data.remarks}
                                    onChange={(e) =>
                                        setData('remarks', e.target.value)
                                    }
                                    placeholder="Leave initials (e.g. JB, RPh)"
                                    className="text-slate-805 w-full rounded-xl border border-slate-200 bg-white py-2.5 pr-4 pl-10 text-sm font-medium transition-all focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 focus:outline-none"
                                />
                                <Icons.Edit
                                    size={16}
                                    className="absolute top-3.5 left-3.5 text-slate-400"
                                />
                            </div>
                            {errors.remarks && (
                                <span className="mt-1.5 block text-xs text-red-500">
                                    {errors.remarks}
                                </span>
                            )}
                        </div>
                        <div>
                            <div className="mb-2 flex items-center gap-2">
                                <Icons.Notebook
                                    size={16}
                                    className="text-slate-400"
                                />
                                <label className="block text-xs font-bold tracking-wider text-slate-500 uppercase">
                                    Prescription Notes (Optional)
                                </label>
                            </div>
                            <div className="relative">
                                <textarea
                                    value={data.notes}
                                    onChange={(e) =>
                                        setData('notes', e.target.value)
                                    }
                                    placeholder="Dosage directions or special medical logs..."
                                    rows={1}
                                    className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pr-4 pl-10 text-sm font-medium text-slate-800 transition-all focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 focus:outline-none"
                                />
                                <Icons.Notebook
                                    size={16}
                                    className="absolute top-3.5 left-3.5 text-slate-400"
                                />
                            </div>
                            {errors.notes && (
                                <span className="mt-1.5 block text-xs text-red-500">
                                    {errors.notes}
                                </span>
                            )}
                        </div>
                    </div>

                    {/* Action Bar / Form Footer */}
                    <div className="flex justify-end rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
                        <button
                            type="submit"
                            disabled={processing}
                            className="flex cursor-pointer items-center gap-2 rounded-xl bg-emerald-600 px-6 py-3 text-sm font-bold text-white shadow-xs transition-all select-none hover:bg-emerald-700 active:bg-emerald-800 disabled:opacity-50"
                        >
                            {processing ? (
                                <>
                                    <svg
                                        className="mr-2 -ml-1 h-4 w-4 animate-spin text-white"
                                        fill="none"
                                        viewBox="0 0 24 24"
                                    >
                                        <circle
                                            className="opacity-25"
                                            cx="12"
                                            cy="12"
                                            r="10"
                                            stroke="currentColor"
                                            strokeWidth="4"
                                        />
                                        <path
                                            className="opacity-75"
                                            fill="currentColor"
                                            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                                        />
                                    </svg>
                                    <span>Saving record...</span>
                                </>
                            ) : (
                                <>
                                    <Icons.CheckCircle
                                        size={18}
                                        className="stroke-[2.2]"
                                    />
                                    <span>Submit Dispensing Record</span>
                                </>
                            )}
                        </button>
                    </div>
                </form>
            </div>
        </Layout>
    );
}
