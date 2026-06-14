export interface SummaryData {
    patientsToday: number;
    patientsWeek: number;
    patientsMonth: number;
    medicinesToday: number;
    medicinesWeek: number;
    medicinesMonth: number;
    currentInventory: number;
    lowStockCount: number;
    outOfStockCount: number;
}

export interface TopMedicine {
    name: string;
    quantity: number;
}

export interface ChartData {
    dailyLabels: string[];
    dailyVisits: number[];
    dailyDispensed: number[];
    topMedicines: TopMedicine[];
    monthlyTrendLabels: string[];
    monthlyTrendValues: number[];
    inventoryStatus: {
        available: number;
        lowStock: number;
        outOfStock: number;
    };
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
