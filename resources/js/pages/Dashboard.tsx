import React from 'react';
import { Head } from '@inertiajs/react';
import Layout from '../components/Layout';
import { Icons } from '../components/Icons';
import Chart from 'react-apexcharts';
import { DashboardProps } from '../types/dashboardtypes';
import { useMounted, useDashboardCharts } from '../hooks/dashboardhooks';

export default function Dashboard({ summary, charts, insights }: DashboardProps) {
    const mounted = useMounted();
    const {
        visitsChartOptions,
        visitsChartSeries,
        dispensedChartOptions,
        dispensedChartSeries,
        categoryDonutOptions,
        categoryDonutSeries,
    } = useDashboardCharts(charts);

    return (
        <Layout title="Dashboard Overview">
            <Head title="Dashboard" />

            {/* Quick Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
                {/* Served Group */}
                <div className="bg-white p-6 rounded-2xl border border-slate-200/60 shadow-sm relative overflow-hidden group hover:shadow-md transition-all">
                    <div className="flex items-center gap-4 mb-4">
                        <div className="p-3 bg-emerald-50 rounded-xl text-emerald-600">
                            <Icons.Patients size={22} />
                        </div>
                        <div>
                            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Patients Served</span>
                            <h3 className="text-2xl font-extrabold text-slate-800 mt-0.5">{summary.patientsToday}</h3>
                        </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4 border-t border-slate-100 pt-3 text-xs font-medium text-slate-500">
                        <div>
                            <span className="block opacity-75">This Week</span>
                            <span className="text-sm font-bold text-slate-700 mt-0.5 block">{summary.patientsWeek}</span>
                        </div>
                        <div>
                            <span className="block opacity-75">This Month</span>
                            <span className="text-sm font-bold text-slate-700 mt-0.5 block">{summary.patientsMonth}</span>
                        </div>
                    </div>
                </div>

                {/* Dispensed Group */}
                <div className="bg-white p-6 rounded-2xl border border-slate-200/60 shadow-sm relative overflow-hidden group hover:shadow-md transition-all">
                    <div className="flex items-center gap-4 mb-4">
                        <div className="p-3 bg-teal-50 rounded-xl text-teal-600">
                            <Icons.Dispense size={22} />
                        </div>
                        <div>
                            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Meds Dispensed</span>
                            <h3 className="text-2xl font-extrabold text-slate-800 mt-0.5">{summary.medicinesToday}</h3>
                        </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4 border-t border-slate-100 pt-3 text-xs font-medium text-slate-500">
                        <div>
                            <span className="block opacity-75">This Week</span>
                            <span className="text-sm font-bold text-slate-700 mt-0.5 block">{summary.medicinesWeek}</span>
                        </div>
                        <div>
                            <span className="block opacity-75">This Month</span>
                            <span className="text-sm font-bold text-slate-700 mt-0.5 block">{summary.medicinesMonth}</span>
                        </div>
                    </div>
                </div>

                {/* Patients & Catalog Summary */}
                <div className="bg-white p-6 rounded-2xl border border-slate-200/60 shadow-sm relative overflow-hidden group hover:shadow-md transition-all md:col-span-2 lg:col-span-1">
                    <div className="flex items-center gap-4 mb-4">
                        <div className="p-3 bg-indigo-50 rounded-xl text-indigo-600">
                            <Icons.User size={22} />
                        </div>
                        <div>
                            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Outpatient Database</span>
                            <h3 className="text-2xl font-extrabold text-slate-800 mt-0.5">{summary.totalPatients} registered</h3>
                        </div>
                    </div>
                    <div className="grid grid-cols-1 gap-4 border-t border-slate-100 pt-3 text-xs font-medium text-slate-500">
                        <div className="flex items-center gap-2">
                            <Icons.History size={14} className="text-emerald-605 shrink-0" />
                            <span>Available drug catalog: <strong className="text-slate-700">{summary.totalMedicines} active drugs</strong></span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Main Statistics Charts Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
                {/* Daily Visits Line Chart */}
                <div className="bg-white p-6 rounded-2xl border border-slate-200/60 shadow-sm">
                    <div className="flex justify-between items-center mb-6">
                        <h4 className="font-bold text-sm text-slate-700 uppercase tracking-wider">
                            Daily Patient Visits (Last 14 Days)
                        </h4>
                        <span className="px-2.5 py-1 bg-emerald-50 rounded-lg text-xs font-semibold text-emerald-600">
                            Active Trend
                        </span>
                    </div>

                    <div className="h-56">
                        {mounted ? (
                            <Chart
                                options={visitsChartOptions}
                                series={visitsChartSeries}
                                type="line"
                                height="100%"
                                width="100%"
                            />
                        ) : (
                            <div className="h-full w-full bg-slate-50 rounded-xl animate-pulse" />
                        )}
                    </div>
                </div>

                {/* Daily Dispensed Bar Chart */}
                <div className="bg-white p-6 rounded-2xl border border-slate-200/60 shadow-sm">
                    <div className="flex justify-between items-center mb-6">
                        <h4 className="font-bold text-sm text-slate-700 uppercase tracking-wider">
                            Daily Dispensed Medicines (Last 14 Days)
                        </h4>
                        <span className="px-2.5 py-1 bg-teal-50 rounded-lg text-xs font-semibold text-teal-600">
                            Meds Volume
                        </span>
                    </div>

                    <div className="h-56">
                        {mounted ? (
                            <Chart
                                options={dispensedChartOptions}
                                series={dispensedChartSeries}
                                type="bar"
                                height="100%"
                                width="100%"
                            />
                        ) : (
                            <div className="h-full w-full bg-slate-50 rounded-xl animate-pulse" />
                        )}
                    </div>
                </div>
            </div>

            {/* Split Row for Detailed Analytics and Insights */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Category Distribution Donut Chart */}
                <div className="lg:col-span-1 flex flex-col gap-6">
                    <div className="bg-white p-6 rounded-2xl border border-slate-200/60 shadow-sm flex-1 flex flex-col justify-between">
                        <h4 className="font-bold text-sm text-slate-700 uppercase tracking-wider mb-4">
                            Dispensed Drug Classes
                        </h4>
                        
                        <div className="flex justify-center items-center my-4">
                            <div className="w-36 h-36">
                                {mounted ? (
                                    <Chart
                                        options={categoryDonutOptions}
                                        series={categoryDonutSeries}
                                        type="donut"
                                        height="100%"
                                        width="100%"
                                    />
                                ) : (
                                    <div className="w-full h-full bg-slate-50 rounded-full animate-pulse" />
                                )}
                            </div>
                        </div>

                        <div className="space-y-2.5 text-xs font-semibold">
                            {charts.categoryDistribution.map((c, i) => {
                                const colors = ['bg-emerald-600', 'bg-teal-650', 'bg-indigo-655'];
                                const colorClass = colors[i] || 'bg-slate-400';
                                return (
                                    <div key={i} className="flex justify-between items-center">
                                        <div className="flex items-center gap-2">
                                            <span className={`h-2.5 w-2.5 rounded-full ${colorClass}`} />
                                            <span className="text-slate-600 truncate max-w-[125px]">{c.category}</span>
                                        </div>
                                        <span className="text-slate-800 font-bold">{c.total_qty} units</span>
                                    </div>
                                );
                            })}
                            {charts.categoryDistribution.length === 0 && (
                                <div className="text-xs text-slate-400 italic text-center py-4">No drug categories recorded.</div>
                            )}
                        </div>
                    </div>
                </div>

                {/* Top Dispensed Medicines List */}
                <div className="lg:col-span-1 bg-white p-6 rounded-2xl border border-slate-200/60 shadow-sm flex flex-col justify-between">
                    <div>
                        <h4 className="font-bold text-sm text-slate-700 uppercase tracking-wider mb-6">
                            Top Dispensed (This Month)
                        </h4>
                        
                        <div className="space-y-4">
                            {charts.topMedicines.length > 0 ? (
                                charts.topMedicines.map((m, idx) => {
                                    const maxQty = charts.topMedicines[0]?.quantity || 1;
                                    const percent = (m.quantity / maxQty) * 100;
                                    return (
                                        <div key={idx} className="space-y-1">
                                            <div className="flex justify-between items-center text-xs font-semibold">
                                                <span className="text-slate-705 truncate max-w-[160px]">{m.name}</span>
                                                <span className="text-slate-500 font-bold">{m.quantity} units</span>
                                            </div>
                                            <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                                                <div
                                                    className="h-full bg-emerald-600 rounded-full"
                                                    style={{ width: `${percent}%` }}
                                                />
                                            </div>
                                        </div>
                                    );
                                })
                            ) : (
                                <p className="text-xs text-slate-400 text-center py-8">No medicines dispensed this month.</p>
                            )}
                        </div>
                    </div>
                    
                    <div className="border-t border-slate-100 pt-4 mt-6">
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                            Analytics scope
                        </span>
                        <span className="text-xs text-slate-500 font-medium block mt-0.5">
                            Auto-aggregating monthly outpatient pharmacy metrics.
                        </span>
                    </div>
                </div>

                {/* Quick Insights Dashboard Card */}
                <div className="lg:col-span-1 bg-white p-6 rounded-2xl border border-slate-200/60 shadow-sm flex flex-col justify-between">
                    <div>
                        <h4 className="font-bold text-sm text-slate-700 uppercase tracking-wider mb-6">
                            Quick Operations Insights
                        </h4>

                        <div className="space-y-5">
                            <div className="flex items-start gap-3.5">
                                <div className="p-2.5 bg-emerald-50 text-emerald-600 rounded-xl mt-0.5">
                                    <Icons.Dispense size={18} />
                                </div>
                                <div>
                                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                                        Most Dispensed (Month)
                                    </span>
                                    <span className="text-sm font-bold text-slate-800 mt-0.5 block">
                                        {insights.mostDispensedDrugThisMonth}
                                    </span>
                                </div>
                            </div>

                            <div className="flex items-start gap-3.5">
                                <div className="p-2.5 bg-teal-50 text-teal-600 rounded-xl mt-0.5">
                                    <Icons.Patients size={18} />
                                </div>
                                <div>
                                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                                        Highest Visit Day (30D)
                                    </span>
                                    <span className="text-sm font-bold text-slate-800 mt-0.5 block">
                                        {insights.highestPatientVisitDay}
                                    </span>
                                </div>
                            </div>

                            <div className="flex items-start gap-3.5">
                                <div className="p-2.5 bg-indigo-50 text-indigo-600 rounded-xl mt-0.5">
                                    <Icons.Inventory size={18} />
                                </div>
                                <div>
                                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                                        Cumulative Volume
                                    </span>
                                    <span className="text-sm font-bold text-slate-800 mt-0.5 block">
                                        {insights.totalQuantityDispensed} units dispensed
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="border-t border-slate-100 pt-4 mt-6">
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                            Key Suggestion
                        </span>
                        <p className="text-xs text-slate-500 mt-0.5 font-medium leading-relaxed">
                            Track monthly patient visits and dispensing logs to optimize clinic workflows and ensure drug supplies.
                        </p>
                    </div>
                </div>
            </div>
        </Layout>
    );
}
