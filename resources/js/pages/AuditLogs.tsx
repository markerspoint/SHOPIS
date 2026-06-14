import React, { useState } from 'react';
import { Head } from '@inertiajs/react';
import Layout from '../components/Layout';
import { Icons } from '../components/Icons';

interface LogRow {
    id: number;
    user: string;
    role: string;
    action: string;
    description: string;
    ip_address: string | null;
    date: string;
}

interface AuditLogsProps {
    logs: LogRow[];
}

export default function AuditLogs({ logs }: AuditLogsProps) {
    const [searchQuery, setSearchQuery] = useState('');

    const filteredLogs = logs.filter(log =>
        log.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        log.action.toLowerCase().includes(searchQuery.toLowerCase()) ||
        log.user.toLowerCase().includes(searchQuery.toLowerCase())
    );

    return (
        <Layout title="System Audit Logs">
            <Head title="Audit Logs" />

            <div className="bg-white border border-slate-200 shadow-sm rounded-2xl overflow-hidden">
                {/* Search Header */}
                <div className="p-6 border-b border-slate-100 flex flex-col sm:flex-row justify-between items-center gap-4 bg-slate-50/50">
                    <div className="relative w-full sm:max-w-md">
                        <input
                            type="text"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder="Search logs by action, user or details..."
                            className="w-full pl-10 pr-4 py-2.5 border border-slate-205 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500 text-sm bg-white"
                        />
                        <Icons.Search size={18} className="absolute left-3.5 top-3 text-slate-400" />
                    </div>

                    <span className="text-xs font-semibold text-slate-505">
                        Showing {filteredLogs.length} activity records
                    </span>
                </div>

                {/* Logs Table */}
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="border-b border-slate-100 bg-slate-50/50 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                                <th className="px-6 py-4">Timestamp</th>
                                <th className="px-6 py-4">Operator</th>
                                <th className="px-6 py-4">Role</th>
                                <th className="px-6 py-4">Action</th>
                                <th className="px-6 py-4">Description</th>
                                <th className="px-6 py-4">IP Address</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 text-xs">
                            {filteredLogs.length > 0 ? (
                                filteredLogs.map((log) => {
                                    let actionColor = 'bg-slate-100 text-slate-705';
                                    
                                    if (log.action === 'login' || log.action === 'logout') {
                                        actionColor = 'bg-blue-50 text-blue-700';
                                    } else if (log.action === 'dispense') {
                                        actionColor = 'bg-emerald-50 text-emerald-700';
                                    } else if (log.action === 'add_medicine' || log.action === 'edit_medicine') {
                                        actionColor = 'bg-orange-50 text-orange-700';
                                    } else if (log.action === 'adjust_stock') {
                                        actionColor = 'bg-indigo-50 text-indigo-700';
                                    }

                                    return (
                                        <tr key={log.id} className="hover:bg-slate-50/50 transition-colors">
                                            <td className="px-6 py-3.5 font-medium text-slate-500 truncate max-w-[140px]">
                                                {log.date}
                                            </td>
                                            <td className="px-6 py-3.5 font-bold text-slate-805">
                                                {log.user}
                                            </td>
                                            <td className="px-6 py-3.5">
                                                <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                                                    log.role === 'admin'
                                                        ? 'text-indigo-650 bg-indigo-50'
                                                        : 'text-emerald-650 bg-emerald-50'
                                                }`}>
                                                    {log.role}
                                                </span>
                                            </td>
                                            <td className="px-6 py-3.5">
                                                <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${actionColor}`}>
                                                    {log.action}
                                                </span>
                                            </td>
                                            <td className="px-6 py-3.5 font-medium text-slate-650 leading-relaxed max-w-sm truncate sm:max-w-md lg:max-w-xl">
                                                {log.description}
                                            </td>
                                            <td className="px-6 py-3.5 font-mono text-[10px] text-slate-400">
                                                {log.ip_address || 'N/A'}
                                            </td>
                                        </tr>
                                    );
                                })
                            ) : (
                                <tr>
                                    <td colSpan={6} className="px-6 py-12 text-center text-slate-400 font-medium">
                                        No activity logs match your filters.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </Layout>
    );
}
