import { useState, useEffect } from 'react';
import { ChartData } from '../types/dashboardtypes';

export function useMounted() {
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
    }, []);

    return mounted;
}

export function useDashboardCharts(charts: ChartData) {
    const totalInv = charts.inventoryStatus.available + charts.inventoryStatus.lowStock + charts.inventoryStatus.outOfStock;

    // 1. Daily Visits Chart Config
    const visitsChartOptions = {
        chart: {
            id: 'daily-visits-chart',
            toolbar: { show: false },
            fontFamily: 'Instrument Sans, sans-serif',
        },
        xaxis: {
            categories: charts.dailyLabels,
            labels: {
                style: {
                    colors: '#94a3b8',
                    fontWeight: 600,
                    fontSize: '10px'
                }
            }
        },
        yaxis: {
            labels: {
                style: {
                    colors: '#94a3b8',
                }
            }
        },
        stroke: {
            curve: 'smooth' as const,
            width: 3
        },
        colors: ['#059669'],
        grid: {
            borderColor: '#f1f5f9',
            strokeDashArray: 4
        },
        markers: {
            size: 4,
            colors: ['#ffffff'],
            strokeColors: '#059669',
            strokeWidth: 2
        }
    };

    const visitsChartSeries = [{
        name: 'Patient Visits',
        data: charts.dailyVisits
    }];

    // 2. Daily Dispensed Chart Config
    const dispensedChartOptions = {
        chart: {
            id: 'daily-dispensed-chart',
            toolbar: { show: false },
            fontFamily: 'Instrument Sans, sans-serif'
        },
        xaxis: {
            categories: charts.dailyLabels,
            labels: {
                style: {
                    colors: '#94a3b8',
                    fontWeight: 600,
                    fontSize: '10px'
                }
            }
        },
        yaxis: {
            labels: {
                style: {
                    colors: '#94a3b8'
                }
            }
        },
        colors: ['#0d9488'],
        plotOptions: {
            bar: {
                borderRadius: 4,
                columnWidth: '50%'
            }
        },
        grid: {
            borderColor: '#f1f5f9',
            strokeDashArray: 4
        }
    };

    const dispensedChartSeries = [{
        name: 'Medicines Dispensed',
        data: charts.dailyDispensed
    }];

    // 3. Inventory Status Donut Config
    const inventoryDonutOptions = {
        chart: {
            id: 'inventory-donut-chart',
            fontFamily: 'Instrument Sans, sans-serif'
        },
        labels: ['Available', 'Low Stock', 'Out of Stock'],
        colors: ['#059669', '#d97706', '#dc2626'],
        dataLabels: {
            enabled: false
        },
        legend: {
            show: false
        },
        plotOptions: {
            pie: {
                donut: {
                    size: '72%',
                    labels: {
                        show: true,
                        total: {
                            show: true,
                            label: 'Total Drugs',
                            color: '#94a3b8',
                            fontSize: '10px',
                            fontWeight: 600,
                            formatter: () => totalInv.toString()
                        },
                        value: {
                            fontSize: '18px',
                            fontWeight: 700,
                            color: '#1e293b'
                        }
                    }
                }
            }
        }
    };

    const inventoryDonutSeries = [
        charts.inventoryStatus.available,
        charts.inventoryStatus.lowStock,
        charts.inventoryStatus.outOfStock
    ];

    return {
        totalInv,
        visitsChartOptions,
        visitsChartSeries,
        dispensedChartOptions,
        dispensedChartSeries,
        inventoryDonutOptions,
        inventoryDonutSeries,
    };
}
