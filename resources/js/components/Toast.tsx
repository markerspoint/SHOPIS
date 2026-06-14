import React, { createContext, useContext, useState } from 'react';
import { Icons } from './Icons';

export type ToastType = 'success' | 'error' | 'info' | 'warning';

export interface ToastItem {
    id: string;
    title: string;
    description?: string;
    type: ToastType;
    action?: {
        label: string;
        onClick: () => void;
    };
    duration?: number;
    timestamp: string;
}

interface ToastContextType {
    toasts: ToastItem[];
    addToast: (toast: Omit<ToastItem, 'id' | 'timestamp'>) => void;
    removeToast: (id: string) => void;
}

const ToastContext = createContext<ToastContextType | undefined>(undefined);

export function useToast() {
    const context = useContext(ToastContext);
    if (!context) {
        throw new Error('useToast must be used within a ToastProvider');
    }
    return {
        toast: {
            success: (title: string, description?: string, action?: ToastItem['action']) =>
                context.addToast({ title, description, type: 'success', action }),
            error: (title: string, description?: string, action?: ToastItem['action']) =>
                context.addToast({ title, description, type: 'error', action }),
            info: (title: string, description?: string, action?: ToastItem['action']) =>
                context.addToast({ title, description, type: 'info', action }),
            warning: (title: string, description?: string, action?: ToastItem['action']) =>
                context.addToast({ title, description, type: 'warning', action }),
        },
        toasts: context.toasts,
        removeToast: context.removeToast,
    };
}

export function ToastProvider({ children }: { children: React.ReactNode }) {
    const [toasts, setToasts] = useState<ToastItem[]>([]);

    const addToast = (t: Omit<ToastItem, 'id' | 'timestamp'>) => {
        const id = Math.random().toString(36).substring(2, 9);
        const duration = t.duration ?? 5000;
        
        // Format timestamp like "Sunday, December 03, 2023 at 9:00 AM"
        const timestamp = new Date().toLocaleDateString('en-US', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: 'numeric',
            minute: '2-digit',
            hour12: true
        }).replace(' at', ' at'); // standardize space
        
        setToasts((prev) => [...prev, { ...t, id, timestamp }]);

        if (duration > 0) {
            setTimeout(() => {
                removeToast(id);
            }, duration);
        }
    };

    const removeToast = (id: string) => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
    };

    return (
        <ToastContext.Provider value={{ toasts, addToast, removeToast }}>
            {children}
            <ToastContainer />
        </ToastContext.Provider>
    );
}

function ToastContainer() {
    const { toasts, removeToast } = useContext(ToastContext)!;

    // Show up to 3 most recent toasts stacked
    const visibleToasts = toasts.slice(-3);

    return (
        <div className="fixed top-6 right-6 z-50 flex flex-col items-end pointer-events-none select-none max-w-sm w-full h-[180px]">
            {visibleToasts.map((t, idx) => {
                // Stack calculation:
                // Sonner stacks newer toasts in front, older toasts behind and shifted/scaled down
                const total = visibleToasts.length;
                const positionFromTop = total - 1 - idx; // 0 for newest (topmost), 1 for middle, 2 for oldest (bottommost)

                // Scale down and translate downwards to show the edges peeking out underneath
                const scale = positionFromTop === 0 ? 1 : positionFromTop === 1 ? 0.94 : 0.88;
                const translateY = positionFromTop === 0 ? 0 : positionFromTop === 1 ? 12 : 24;
                const opacity = positionFromTop === 0 ? 1 : positionFromTop === 1 ? 0.85 : 0.6;
                const zIndex = 50 - positionFromTop;

                // Color themes matching the app style
                const theme = {
                    success: {
                        card: 'bg-emerald-50/95 border-emerald-200/80 shadow-emerald-100/10',
                        title: 'text-emerald-950',
                        desc: 'text-emerald-700',
                        icon: 'text-emerald-700 bg-white border-emerald-100',
                        close: 'text-emerald-450 hover:text-emerald-700 hover:bg-emerald-200/40',
                    },
                    error: {
                        card: 'bg-rose-50/95 border-rose-200/80 shadow-rose-100/10',
                        title: 'text-rose-950',
                        desc: 'text-rose-700',
                        icon: 'text-rose-700 bg-white border-rose-100',
                        close: 'text-rose-450 hover:text-rose-700 hover:bg-rose-200/40',
                    },
                    info: {
                        card: 'bg-indigo-50/95 border-indigo-200 shadow-indigo-100/10',
                        title: 'text-indigo-950',
                        desc: 'text-indigo-700',
                        icon: 'text-indigo-700 bg-white border-indigo-100',
                        close: 'text-indigo-450 hover:text-indigo-700 hover:bg-indigo-200/40',
                    },
                    warning: {
                        card: 'bg-amber-50/95 border-amber-200 shadow-amber-100/10',
                        title: 'text-amber-950',
                        desc: 'text-amber-700',
                        icon: 'text-amber-700 bg-white border-amber-100',
                        close: 'text-amber-450 hover:text-amber-700 hover:bg-amber-200/40',
                    },
                }[t.type];

                const IconComponent = {
                    success: Icons.CheckCircle,
                    error: Icons.AlertTriangle,
                    info: Icons.Info,
                    warning: Icons.AlertTriangle,
                }[t.type];

                return (
                    <div
                        key={t.id}
                        style={{
                            transform: `translateY(${translateY}px) scale(${scale})`,
                            opacity: opacity,
                            zIndex: zIndex,
                        }}
                        className={`toast-card absolute top-6 right-0 w-full pointer-events-auto border shadow-xl rounded-2xl p-5 flex items-start gap-4 transition-all duration-300 ${theme.card}`}
                    >
                        {/* Status Icon */}
                        <div className={`h-9 w-9 rounded-xl flex items-center justify-center border shrink-0 ${theme.icon} shadow-2xs`}>
                            <IconComponent size={18} className="stroke-[2.2]" />
                        </div>

                        {/* Content */}
                        <div className="flex-1 min-w-0 pr-1">
                            <h5 className={`text-sm font-semibold leading-tight ${theme.title}`}>
                                {t.title}
                            </h5>
                            <p className={`text-[11px] mt-1.5 leading-normal ${theme.desc}`}>
                                {t.description || t.timestamp}
                            </p>
                        </div>

                        {/* Custom Action (e.g. Undo, View) */}
                        {t.action && (
                            <button
                                type="button"
                                onClick={() => {
                                    t.action?.onClick();
                                    removeToast(t.id);
                                }}
                                className="px-3.5 py-2 bg-slate-950 text-white hover:bg-slate-900 active:bg-slate-800 text-[11px] font-bold rounded-lg shrink-0 cursor-pointer shadow-xs transition-colors"
                            >
                                {t.action.label}
                            </button>
                        )}

                        {/* Close Button */}
                        <button
                            type="button"
                            onClick={() => removeToast(t.id)}
                            className={`p-1 rounded-lg transition-colors cursor-pointer self-start shrink-0 ${theme.close}`}
                            title="Close toast"
                        >
                            <Icons.X size={14} />
                        </button>
                    </div>
                );
            })}
        </div>
    );
}
