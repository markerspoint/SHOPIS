export interface SummaryData {
    patientsToday: number;
    patientsWeek: number;
    patientsMonth: number;
    medicinesToday: number;
    medicinesWeek: number;
    medicinesMonth: number;
    totalPatients: number;
    totalMedicines: number;
}

export interface TopMedicine {
    name: string;
    quantity: number;
}

export interface CategoryDistribution {
    category: string;
    total_qty: number;
}

export interface ChartData {
    dailyLabels: string[];
    dailyVisits: number[];
    dailyDispensed: number[];
    topMedicines: TopMedicine[];
    monthlyTrendLabels: string[];
    monthlyTrendValues: number[];
    categoryDistribution: CategoryDistribution[];
}

export interface InsightsData {
    mostDispensedDrugThisMonth: string;
    highestPatientVisitDay: string;
    totalQuantityDispensed: number;
}

export interface DashboardProps {
    summary: SummaryData;
    charts: ChartData;
    insights: InsightsData;
}
