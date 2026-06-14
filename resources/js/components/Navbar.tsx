import React from 'react';
import { Link } from '@inertiajs/react';

interface NavbarProps {
    title?: string;
}

export default function Navbar({ title }: NavbarProps) {
    const currentPath = typeof window !== 'undefined' ? window.location.pathname : '/';

    // Build breadcrumbs based on pathname
    const getBreadcrumbs = () => {
        const segments = currentPath.split('/').filter(Boolean);
        const list = [{ name: 'Home', href: '/' }];

        if (segments.length > 0 && segments[0] !== 'dashboard') {
            const routeMap: Record<string, string> = {
                'dispense': 'Dispense Medicine',
                'patients': 'Patient Records',
                'inventory': 'Medicine Inventory',
                'reports': 'Reports',
                'audit-logs': 'Audit Logs',
            };

            segments.forEach((seg, idx) => {
                const path = '/' + segments.slice(0, idx + 1).join('/');
                const name = routeMap[seg] || seg.charAt(0).toUpperCase() + seg.slice(1);
                list.push({ name, href: path });
            });
        }

        return list;
    };

    const breadcrumbs = getBreadcrumbs();
    const formattedDate = new Date().toLocaleDateString(undefined, {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
    });

    return (
        <header className="no-print bg-white border-b border-slate-200 h-16 px-8 hidden lg:flex items-center justify-between sticky top-0 z-20 flex-shrink-0">
            {/* Shadcn-like Breadcrumbs Section */}
            <div className="flex items-center">
                <nav className="flex items-center text-sm text-slate-500 font-normal">
                    {breadcrumbs.map((crumb, idx) => {
                        const isLast = idx === breadcrumbs.length - 1;
                        return (
                            <React.Fragment key={idx}>
                                {idx > 0 && (
                                    <span className="mx-2 text-slate-400 select-none font-light">
                                        &gt;
                                    </span>
                                )}
                                {isLast ? (
                                    <span className="text-slate-900 font-medium">{crumb.name}</span>
                                ) : (
                                    <Link
                                        href={crumb.href}
                                        className="hover:text-slate-800 transition-colors"
                                    >
                                        {crumb.name}
                                    </Link>
                                )}
                            </React.Fragment>
                        );
                    })}
                </nav>
            </div>

            <div className="flex items-center gap-4">
                <span className="text-xs text-slate-400 font-medium">
                    Local time: {formattedDate}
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
    );
}
