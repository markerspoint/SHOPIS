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
    const categoryLabels = charts.categoryDistribution.map(c => c.category);
    const categorySeries = charts.categoryDistribution.map(c => c.total_qty);
    const totalCategoryQty = categorySeries.reduce((a, b) => a + b, 0);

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

    // 3. Category Distribution Donut Config
    const categoryDonutOptions = {
        chart: {
            id: 'category-donut-chart',
            fontFamily: 'Instrument Sans, sans-serif'
        },
        labels: categoryLabels.length > 0 ? categoryLabels : ['No Data'],
        colors: ['#059669', '#0d9488', '#4f46e5'],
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
                            label: 'Total Dispensed',
                            color: '#94a3b8',
                            fontSize: '9px',
                            fontWeight: 600,
                            formatter: () => totalCategoryQty.toString()
                        },
                        value: {
                            fontSize: '16px',
                            fontWeight: 700,
                            color: '#1e293b'
                        }
                    }
                }
            }
        }
    };

    const categoryDonutSeries = categorySeries.length > 0 ? categorySeries : [0];

    return {
        totalCategoryQty,
        visitsChartOptions,
        visitsChartSeries,
        dispensedChartOptions,
        dispensedChartSeries,
        categoryDonutOptions,
        categoryDonutSeries,
    };
}
