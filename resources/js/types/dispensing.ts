export interface Patient {
    id: number;
    name: string;
    address: string | null;
    phone: string | null;
}

export interface Medicine {
    id: number;
    name: string;
    generic_name: string;
    category: string;
    unit: string;
    current_stock: number;
    reorder_level: number;
}

export interface DispensingProps {
    patients: Patient[];
    medicines: Medicine[];
    suggestedTransactionNo: string;
    preselectedPatientId?: string | number;
}

export interface SelectedItem {
    medicine_name: string;
    quantity: number | '';
}
