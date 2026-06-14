import React, { useState } from 'react';
import { Link, router, usePage } from '@inertiajs/react';
import { Icons } from './Icons';

interface LayoutProps {
    children: React.ReactNode;
    title?: string;
}

export default function Layout({ children, title }: LayoutProps) {
    const { auth } = usePage().props as any;
    const user = auth?.user;
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [alert, setAlert] = useState<{ type: 'success' | 'error', message: string } | null>(null);

    // Dynamic Navigation links based on Role
    const navItems = [
        { name: 'Dashboard', href: '/', icon: 'Dashboard', roles: ['admin', 'pharmacist'] },
        { name: 'Dispense Medicine', href: '/dispense', icon: 'Dispense', roles: ['admin', 'pharmacist'] },
        { name: 'Patient Records', href: '/patients', icon: 'Patients', roles: ['admin', 'pharmacist'] },
        { name: 'Medicine Inventory', href: '/inventory', icon: 'Inventory', roles: ['admin', 'pharmacist'] },
        { name: 'Reports', href: '/reports', icon: 'Reports', roles: ['admin', 'pharmacist'] },
        { name: 'Audit Logs', href: '/audit-logs', icon: 'AuditLogs', roles: ['admin'] },
    ];

    const currentPath = window.location.pathname;

    const handleLogout = (e: React.FormEvent) => {
        e.preventDefault();
        router.post('/logout');
    };

    return (
        <div className="min-h-screen bg-slate-50 text-slate-800 flex flex-col font-sans antialiased">
            {/* Custom Print Styles */}
            <style>{`
                @media print {
                    .no-print {
                        display: none !important;
                    }
                    .print-full-width {
                        width: 100% !important;
                        max-width: 100% !important;
                        margin: 0 !important;
                        padding: 0 !important;
                        background: white !important;
                        color: black !important;
                        box-shadow: none !important;
                    }
                }
            `}</style>

            {/* Mobile Header */}
            <header className="no-print bg-white border-b border-slate-200 px-4 py-3 flex items-center justify-between sticky top-0 z-40 lg:hidden">
                <div className="flex items-center gap-2">
                    <div className="h-9 w-9 rounded-xl bg-emerald-650 flex items-center justify-center text-white shadow-sm">
                        <Icons.Dispense size={20} className="stroke-[2.5]" />
                    </div>
                    <span className="font-semibold text-lg tracking-tight text-emerald-600">
                        SHOPIS
                    </span>
                </div>
                <button
                    onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                    className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-800 transition-colors"
                >
                    {mobileMenuOpen ? <Icons.X size={22} /> : <Icons.Filter size={22} />}
                </button>
            </header>

            <div className="flex-1 flex relative">
                {/* Sidebar Navigation */}
                <aside className={`no-print w-64 border-r border-slate-200 bg-white flex flex-col fixed inset-y-0 left-0 z-50 transform lg:transform-none lg:opacity-100 lg:relative transition-all duration-300 ease-out ${
                    mobileMenuOpen ? 'translate-x-0 opacity-100' : '-translate-x-full lg:translate-x-0 opacity-0 lg:opacity-100'
                }`}>
                    {/* Header Logo */}
                    <div className="px-6 py-5 border-b border-slate-100 flex items-center gap-3">
                        <div className="h-10 w-10 rounded-xl bg-emerald-600 flex items-center justify-center text-white shadow-md">
                            <Icons.Dispense size={22} className="stroke-[2.5]" />
                        </div>
                        <div>
                            <h1 className="font-bold text-lg leading-tight tracking-tight text-emerald-600">
                                SHOPIS
                            </h1>
                            <span className="text-[10px] uppercase tracking-wider font-semibold text-slate-400">
                                Health Center Rx
                            </span>
                        </div>
                    </div>

                    {/* Navigation Menu */}
                    <nav className="flex-1 px-4 py-6 space-y-1 overflow-y-auto">
                        {navItems
                            .filter(item => item.roles.includes(user?.role || 'pharmacist'))
                            .map((item) => {
                                const IconComponent = Icons[item.icon as keyof typeof Icons];
                                const isActive = currentPath === item.href || (item.href !== '/' && currentPath.startsWith(item.href));
                                return (
                                    <Link
                                        key={item.name}
                                        href={item.href}
                                        onClick={() => setMobileMenuOpen(false)}
                                        className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 ${
                                            isActive
                                                ? 'bg-emerald-50 text-emerald-650 border-l-4 border-emerald-600'
                                                : 'text-slate-500 hover:bg-slate-50 hover:text-slate-800'
                                        }`}
                                    >
                                        <IconComponent size={20} className={isActive ? 'text-emerald-600' : 'text-slate-400'} />
                                        <span>{item.name}</span>
                                    </Link>
                                );
                            })}
                    </nav>

                    {/* User Profile Card */}
                    <div className="p-4 border-t border-slate-100 bg-slate-50/50">
                        <div className="flex items-center gap-3 mb-3">
                            <div className="h-10 w-10 rounded-full bg-slate-200 flex items-center justify-center text-slate-500 font-semibold">
                                {user?.name ? user.name.charAt(0) : 'U'}
                            </div>
                            <div className="flex-1 min-w-0">
                                <h4 className="text-sm font-semibold truncate text-slate-700">
                                    {user?.name || 'Guest User'}
                                </h4>
                                <div className="flex items-center gap-1.5 mt-0.5">
                                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                                        user?.role === 'admin'
                                            ? 'bg-indigo-100 text-indigo-755'
                                            : 'bg-emerald-100 text-emerald-750'
                                    }`}>
                                        {user?.role || 'Pharmacist'}
                                    </span>
                                </div>
                            </div>
                        </div>

                        {/* Logout Trigger */}
                        <form onSubmit={handleLogout}>
                            <button
                                type="submit"
                                className="w-full flex items-center justify-center gap-2 px-3 py-2 border border-slate-250 rounded-lg text-xs font-semibold text-slate-600 bg-white hover:bg-slate-50 hover:text-red-600 hover:border-red-200 transition-all"
                            >
                                <Icons.Logout size={14} />
                                <span>Sign Out</span>
                            </button>
                        </form>
                    </div>
                </aside>

                {/* Mobile Backdrop */}
                {mobileMenuOpen && (
                    <div
                        onClick={() => setMobileMenuOpen(false)}
                        className="no-print fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-30 lg:hidden"
                    />
                )}

                {/* Main Content Area */}
                <main className="flex-1 min-w-0 flex flex-col print-full-width">
                    <header className="no-print bg-white border-b border-slate-200 px-8 py-4 hidden lg:flex items-center justify-between sticky top-0 z-20">
                        <div>
                            <h2 className="text-lg font-bold text-slate-800">
                                {title || 'Primary Care Pharmacy'}
                            </h2>
                            <p className="text-xs text-slate-400">
                                Pharmacy Operations & Dispensing Portal
                            </p>
                        </div>

                        <div className="flex items-center gap-4">
                            <span className="text-xs text-slate-400 font-medium">
                                Local time: {new Date().toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })}
                            </span>
                            <div className="h-6 w-px bg-slate-200" />
                            <div className="flex items-center gap-2">
                                <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                                <span className="text-xs text-slate-500 font-semibold">
                                    Connected
                                </span>
                            </div>
                        </div>
                    </header>

                    {/* Page Content Body */}
                    <div className="flex-1 p-6 lg:p-8 print-full-width">
                        {children}
                    </div>
                </main>
            </div>
        </div>
    );
}
