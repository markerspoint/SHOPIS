import React, { useState, useEffect } from 'react';
import { Head, usePage } from '@inertiajs/react';
import { Icons } from './Icons';
import Sidebar from './Sidebar';
import Navbar from './Navbar';
import { ToastProvider, useToast } from './Toast';

interface LayoutProps {
    children: React.ReactNode;
    title?: string;
}

function ToastListener() {
    const { flash, errors } = usePage().props as any;
    const { toast } = useToast();
    const [prevFlash, setPrevFlash] = useState<any>(null);
    const [prevErrors, setPrevErrors] = useState<any>(null);

    useEffect(() => {
        if (flash && JSON.stringify(flash) !== JSON.stringify(prevFlash)) {
            if (flash.success) {
                toast.success(flash.success);
            }
            if (flash.error) {
                toast.error(flash.error);
            }
            setPrevFlash(flash);
        }
    }, [flash, prevFlash, toast]);

    useEffect(() => {
        if (errors && Object.keys(errors).length > 0 && JSON.stringify(errors) !== JSON.stringify(prevErrors)) {
            if (errors.error) {
                toast.error(errors.error);
            } else {
                const firstKey = Object.keys(errors)[0];
                const message = errors[firstKey];
                toast.error("Validation Error", message);
            }
            setPrevErrors(errors);
        }
    }, [errors, prevErrors, toast]);

    return null;
}

export default function Layout({ children, title }: LayoutProps) {
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [isCollapsed, setIsCollapsed] = useState(() => {
        if (typeof window !== 'undefined') {
            return localStorage.getItem('sidebar_collapsed') === 'true';
        }
        return false;
    });

    const handleSetIsCollapsed = (val: boolean) => {
        setIsCollapsed(val);
        localStorage.setItem('sidebar_collapsed', String(val));
    };

    return (
        <ToastProvider>
            <ToastListener />
            <div className="h-screen bg-slate-50 text-slate-800 flex flex-col font-sans antialiased overflow-hidden">
                {/* Custom Print and Toast Styles */}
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
                        /* Printing multi-page reports with overflow containers fix */
                        body, html, #app, .h-screen, .overflow-hidden, .overflow-y-auto {
                            height: auto !important;
                            overflow: visible !important;
                            display: block !important;
                        }
                    }
                    /* Custom Stacked Toast Animation and Transition */
                    .toast-card {
                        animation: toast-slide-in 0.25s cubic-bezier(0.16, 1, 0.3, 1) ease-out;
                        transition: transform 0.35s cubic-bezier(0.16, 1, 0.3, 1), 
                                    opacity 0.35s cubic-bezier(0.16, 1, 0.3, 1);
                    }
                    @keyframes toast-slide-in {
                        0% {
                            transform: translateY(16px) scale(0.95);
                            opacity: 0;
                        }
                    }
                `}</style>

                {/* Mobile Header */}
                <header className="no-print bg-white border-b border-slate-200 px-4 py-3 flex items-center justify-between sticky top-0 z-40 lg:hidden flex-shrink-0">
                    <div className="flex items-center gap-2">
                        <div className="h-9 w-9 rounded-xl bg-emerald-600 flex items-center justify-center text-white shadow-sm">
                            <Icons.Dispense size={20} className="stroke-[2.5]" />
                        </div>
                        <span className="font-semibold text-lg tracking-tight text-emerald-600">
                            SHOPIS
                        </span>
                    </div>
                    <button
                        onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                        className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-800 transition-colors cursor-pointer"
                    >
                        {mobileMenuOpen ? <Icons.X size={22} /> : <Icons.Filter size={22} />}
                    </button>
                </header>

                <div className="flex-1 flex overflow-hidden relative">
                    {/* Sidebar Component */}
                    <Sidebar
                        isCollapsed={isCollapsed}
                        setIsCollapsed={handleSetIsCollapsed}
                        mobileMenuOpen={mobileMenuOpen}
                        setMobileMenuOpen={setMobileMenuOpen}
                    />

                    {/* Mobile Backdrop */}
                    {mobileMenuOpen && (
                        <div
                            onClick={() => setMobileMenuOpen(false)}
                            className="no-print fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-30 lg:hidden"
                        />
                    )}

                    {/* Main Content Area */}
                    <main className="flex-1 min-w-0 flex flex-col overflow-hidden print-full-width">
                        {/* Navbar Component */}
                        <Navbar title={title} />

                        {/* Page Content Body (Only this is scrolled) */}
                        <div className="flex-1 overflow-y-auto p-6 lg:p-8 print-full-width">
                            {children}
                        </div>
                    </main>
                </div>
            </div>
        </ToastProvider>
    );
}
