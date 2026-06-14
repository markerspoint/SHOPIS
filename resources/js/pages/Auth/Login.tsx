import React, { useState } from 'react';
import { Head, useForm } from '@inertiajs/react';
import { Icons } from '../../components/Icons';

export default function Login() {
    const { data, setData, post, processing, errors } = useForm({
        email: '',
        password: '',
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        post('/login');
    };

    // Auto-filler helper for evaluation
    const handleQuickLogin = (role: 'admin' | 'pharmacist') => {
        const email = role === 'admin' ? 'admin@example.com' : 'pharmacist@example.com';
        setData({
            email,
            password: 'password',
        });
        
        // Wait a tick for state to update, then submit
        setTimeout(() => {
            const form = document.querySelector('form');
            if (form) {
                form.dispatchEvent(new Event('submit', { cancelable: true, bubbles: true }));
            }
        }, 100);
    };

    return (
        <div className="min-h-screen bg-slate-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8 relative overflow-hidden">
            <Head title="Sign In" />

            <div className="sm:mx-auto sm:w-full sm:max-w-md relative z-10">
                <div className="flex justify-center">
                    <div className="h-12 w-12 rounded-2xl bg-emerald-600 flex items-center justify-center text-white shadow-md">
                        <Icons.Dispense size={28} className="stroke-[2.5]" />
                    </div>
                </div>
                <h2 className="mt-6 text-center text-3xl font-extrabold text-slate-900 tracking-tight">
                    SHOPIS Portal
                </h2>
                <p className="mt-2 text-center text-sm text-slate-500">
                    Primary Care Pharmacy Inventory & Dispensing
                </p>
            </div>

            <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md relative z-10">
                <div className="bg-white py-8 px-4 border border-slate-205 shadow-xl sm:rounded-2xl sm:px-10">
                    {errors.email && (
                        <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-xl flex items-center gap-2 text-xs font-semibold text-red-750">
                            <Icons.AlertTriangle size={16} />
                            <span>{errors.email}</span>
                        </div>
                    )}

                    <form className="space-y-6" onSubmit={handleSubmit}>
                        <div>
                            <label htmlFor="email" className="block text-xs font-bold uppercase tracking-wider text-slate-500">
                                Email Address
                            </label>
                            <div className="mt-2 relative">
                                <input
                                    id="email"
                                    name="email"
                                    type="email"
                                    autoComplete="email"
                                    required
                                    value={data.email}
                                    onChange={(e) => setData('email', e.target.value)}
                                    className="appearance-none block w-full px-4 py-3 border border-slate-205 rounded-xl shadow-sm placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500 bg-white text-slate-805 text-sm transition-all"
                                    placeholder="Enter your email"
                                />
                            </div>
                        </div>

                        <div>
                            <label htmlFor="password" className="block text-xs font-bold uppercase tracking-wider text-slate-500">
                                Password
                            </label>
                            <div className="mt-2">
                                <input
                                    id="password"
                                    name="password"
                                    type="password"
                                    autoComplete="current-password"
                                    required
                                    value={data.password}
                                    onChange={(e) => setData('password', e.target.value)}
                                    className="appearance-none block w-full px-4 py-3 border border-slate-205 rounded-xl shadow-sm placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500 bg-white text-slate-805 text-sm transition-all"
                                    placeholder="Enter your password"
                                />
                            </div>
                        </div>

                        <div>
                            <button
                                type="submit"
                                disabled={processing}
                                className="w-full flex justify-center py-3.5 px-4 border border-transparent rounded-xl shadow-md text-sm font-bold text-white bg-emerald-600 hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-emerald-500 disabled:opacity-50 transition-all cursor-pointer"
                            >
                                {processing ? 'Authenticating...' : 'Sign In'}
                            </button>
                        </div>
                    </form>

                    {/* Quick evaluation accounts */}
                    <div className="mt-8 pt-6 border-t border-slate-100">
                        <span className="block text-center text-xs font-bold uppercase tracking-wider text-slate-400 mb-4">
                            Quick Switch (Evaluation Mode)
                        </span>
                        <div className="grid grid-cols-2 gap-3">
                            <button
                                type="button"
                                onClick={() => handleQuickLogin('pharmacist')}
                                className="flex flex-col items-center justify-center p-3 border border-slate-150 rounded-xl bg-slate-50 hover:bg-emerald-55/40 hover:border-emerald-200 hover:text-emerald-700 transition-all text-slate-650 cursor-pointer"
                            >
                                <Icons.Patients size={18} className="mb-1" />
                                <span className="text-[11px] font-bold">Pharmacist</span>
                                <span className="text-[9px] opacity-75">pharmacist@example.com</span>
                            </button>
                            <button
                                type="button"
                                onClick={() => handleQuickLogin('admin')}
                                className="flex flex-col items-center justify-center p-3 border border-slate-150 rounded-xl bg-slate-50 hover:bg-indigo-55/40 hover:border-indigo-200 hover:text-indigo-700 transition-all text-slate-655 cursor-pointer"
                            >
                                <Icons.AuditLogs size={18} className="mb-1" />
                                <span className="text-[11px] font-bold">Administrator</span>
                                <span className="text-[9px] opacity-75">admin@example.com</span>
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
