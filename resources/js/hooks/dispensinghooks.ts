import { useState, useEffect } from 'react';
import { useForm } from '@inertiajs/react';
import { Patient, Medicine, SelectedItem } from '../types/dispensing';

export function useDispenseForm(patients: Patient[], medicines: Medicine[], preselectedPatientId?: string | number) {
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
        items: [{ medicine_name: '', quantity: 1 }] as SelectedItem[],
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

    useEffect(() => {
        if (preselectedPatientId && patients.length > 0) {
            const patient = patients.find(p => p.id === Number(preselectedPatientId));
            if (patient) {
                handleSelectPatient(patient);
            }
        }
    }, [preselectedPatientId, patients]);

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
        setData('items', [...data.items, { medicine_name: '', quantity: 1 }]);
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

    const getMedicineDetails = (medName: string) => {
        if (!medName) return undefined;
        return medicines.find(m => m.name.toLowerCase() === medName.trim().toLowerCase());
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        post('/dispense', {
            onSuccess: () => {
                reset();
                setPatientSearch('');
                setSelectedPatientName('');
                setIsNewPatient(false);
            }
        });
    };

    return {
        patientSearch,
        setPatientSearch,
        showPatientDropdown,
        setShowPatientDropdown,
        isNewPatient,
        setIsNewPatient,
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
    };
}
