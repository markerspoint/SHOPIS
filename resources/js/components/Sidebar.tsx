import React from 'react';
import { Link, router, usePage } from '@inertiajs/react';
import { Icons } from './Icons';

interface SidebarProps {
    isCollapsed: boolean;
    setIsCollapsed: (val: boolean) => void;
    mobileMenuOpen: boolean;
    setMobileMenuOpen: (val: boolean) => void;
}

export default function Sidebar({
    isCollapsed,
    setIsCollapsed,
    mobileMenuOpen,
    setMobileMenuOpen,
}: SidebarProps) {
    const { auth } = usePage().props as any;
    const user = auth?.user;
    const currentPath = typeof window !== 'undefined' ? window.location.pathname : '/';

    const navItems = [
        { name: 'Dashboard', href: '/', icon: 'Dashboard', roles: ['admin', 'pharmacist'] },
        { name: 'Dispense Medicine', href: '/dispense', icon: 'Dispense', roles: ['admin', 'pharmacist'] },
        { name: 'Patient Records', href: '/patients', icon: 'Patients', roles: ['admin', 'pharmacist'] },
        { name: 'Dispensed Logs', href: '/dispensed-logs', icon: 'History', roles: ['admin', 'pharmacist'] },
        { name: 'Reports', href: '/reports', icon: 'Reports', roles: ['admin', 'pharmacist'] },
        { name: 'Audit Logs', href: '/audit-logs', icon: 'AuditLogs', roles: ['admin'] },
    ];

    const handleLogout = (e: React.FormEvent) => {
        e.preventDefault();
        router.post('/logout');
    };

    return (
        <aside
            className={`no-print border-r border-slate-200 bg-white flex flex-col fixed inset-y-0 left-0 z-50 transform lg:transform-none transition-[width,min-width,max-width] duration-300 ease-in-out relative shrink-0 ${
                isCollapsed ? 'w-16' : 'w-64'
            } ${
                mobileMenuOpen
                    ? 'translate-x-0 opacity-100'
                    : '-translate-x-full lg:translate-x-0 opacity-0 lg:opacity-100 lg:relative'
            }`}
        >
            {/* Header Logo Area */}
            <div className="h-16 px-3 border-b border-slate-200 flex items-center relative flex-shrink-0">
                <div className="h-10 w-10 flex items-center justify-center shrink-0">
                    <img src="/img/logo.png" className="h-9 w-9 object-contain" alt="SHOPIS Logo" />
                </div>
                
                <div className={`flex flex-col transition-[opacity,max-width] duration-300 ease-in-out origin-left ${
                    isCollapsed ? 'opacity-0 max-w-0 overflow-hidden ml-0' : 'opacity-100 max-w-xs ml-3'
                }`}>
                    <h1 className="font-bold text-sm leading-tight tracking-tight text-emerald-600 whitespace-nowrap">
                        SHOPIS
                    </h1>
                    <span className="text-[9px] uppercase tracking-wider font-semibold text-slate-400 whitespace-nowrap">
                        Health Center Rx
                    </span>
                </div>

                {/* Floating Toggle Button (Sits on the vertical border line) */}
                <button
                    onClick={() => setIsCollapsed(!isCollapsed)}
                    className="hidden lg:flex absolute top-1/2 -translate-y-1/2 -right-3 h-6 w-6 rounded-full border border-slate-200 bg-white items-center justify-center text-slate-400 hover:text-slate-700 shadow-sm z-50 cursor-pointer transition-transform duration-200 hover:scale-110"
                    title={isCollapsed ? "Expand Sidebar" : "Collapse Sidebar"}
                >
                    {isCollapsed ? <Icons.ChevronRight size={11} className="stroke-[2.5]" /> : <Icons.ChevronLeft size={11} className="stroke-[2.5]" />}
                </button>
            </div>

            {/* Navigation Menu */}
            <nav className="flex-1 px-3 py-6 space-y-1 overflow-y-auto overflow-x-hidden">
                {navItems
                    .filter((item) => item.roles.includes(user?.role || 'pharmacist'))
                    .map((item) => {
                        const IconComponent = Icons[item.icon as keyof typeof Icons];
                        const isActive =
                            currentPath === item.href ||
                            (item.href !== '/' && (currentPath + '/').startsWith(item.href + '/'));
                        return (
                            <Link
                                key={item.name}
                                href={item.href}
                                title={isCollapsed ? item.name : undefined}
                                onClick={() => setMobileMenuOpen(false)}
                                className={`flex items-center rounded-xl transition-all duration-200 ${
                                    isCollapsed ? 'justify-center p-3' : 'px-4 py-3 text-sm'
                                } ${
                                    isActive
                                        ? 'bg-emerald-600 text-white font-semibold shadow-sm'
                                        : 'text-slate-500 hover:bg-slate-50 hover:text-slate-800'
                                }`}
                            >
                                <IconComponent
                                    size={20}
                                    className={`shrink-0 ${isActive ? 'text-white' : 'text-slate-400'}`}
                                />
                                <span className={`transition-[opacity,max-width,margin] duration-300 ease-in-out origin-left whitespace-nowrap ${
                                    isCollapsed ? 'opacity-0 max-w-0 overflow-hidden ml-0' : 'opacity-100 max-w-xs ml-3'
                                }`}>
                                    {item.name}
                                </span>
                            </Link>
                        );
                    })}
            </nav>

            {/* User Profile Card */}
            <div className="p-3 border-t border-slate-200 bg-slate-50/55 flex flex-col gap-3 transition-all duration-300">
                <div className="flex items-center">
                    <div
                        className="h-10 w-10 rounded-full bg-slate-200 flex items-center justify-center text-slate-500 font-semibold shrink-0"
                        title={isCollapsed ? `${user?.name || 'Guest'} (${user?.role || 'Pharmacist'})` : undefined}
                    >
                        {user?.name ? user.name.charAt(0) : 'U'}
                    </div>
                    
                    <div className={`flex-1 min-w-0 transition-[opacity,max-width,margin] duration-300 ease-in-out origin-left ${
                        isCollapsed ? 'opacity-0 max-w-0 overflow-hidden ml-0' : 'opacity-100 max-w-xs ml-3'
                    }`}>
                        <h4 className="text-sm font-semibold truncate text-slate-700">
                            {user?.name || 'Guest User'}
                        </h4>
                        <div className="flex items-center gap-1.5 mt-0.5">
                            <span
                                className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                                    user?.role === 'admin'
                                        ? 'bg-indigo-100 text-indigo-700'
                                        : 'bg-emerald-100 text-emerald-700'
                                }`}
                            >
                                {user?.role || 'Pharmacist'}
                            </span>
                        </div>
                    </div>
                </div>

                <form onSubmit={handleLogout} className="w-full">
                    <button
                        type="submit"
                        className={`w-full flex items-center justify-center border border-slate-200 rounded-lg text-xs font-semibold text-slate-600 bg-white hover:bg-slate-50 transition-all cursor-pointer ${
                            isCollapsed ? 'p-2' : 'px-3 py-2'
                        }`}
                        title={isCollapsed ? "Sign Out" : undefined}
                    >
                        <Icons.Logout size={14} className="shrink-0" />
                        <span className={`transition-[opacity,max-width,margin] duration-300 ease-in-out origin-left ${
                            isCollapsed ? 'opacity-0 max-w-0 overflow-hidden ml-0' : 'opacity-100 max-w-xs ml-2'
                        }`}>
                            Sign Out
                        </span>
                    </button>
                </form>
            </div>
        </aside>
    );
}
