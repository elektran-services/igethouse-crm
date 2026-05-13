'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
    LayoutDashboard,
    GitBranch,
    Users,
    Package,
    BarChart3,
    UserCircle,
    Settings,
    LogOut,
} from 'lucide-react';
import { useAuth } from '@/lib/auth';

const navItems = [
    { href: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
    { href: '/dashboard/pipeline', icon: GitBranch, label: 'Pipeline' },
    { href: '/dashboard/leads', icon: Users, label: 'Leads' },
    { href: '/dashboard/products', icon: Package, label: 'Products' },
    { href: '/dashboard/analytics', icon: BarChart3, label: 'Analytics' },
    { href: '/dashboard/team', icon: UserCircle, label: 'Team' },
    { href: '/dashboard/settings', icon: Settings, label: 'Settings' },
];

export default function Sidebar() {
    const pathname = usePathname();
    const { logout } = useAuth();

    return (
        <div className="sidebar">
            {/* Logo */}
            <Link href="/dashboard" style={{ textDecoration: 'none', marginBottom: 24 }}>
                <div style={{
                    width: 64,
                    height: 64,
                    borderRadius: 16,
                    background: '#ffffff',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    margin: '0 auto',
                    overflow: 'hidden'
                }}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src="/igethouse-logo.png" alt="igethouse Logo" style={{ width: '80%', height: '80%', objectFit: 'contain' }} />
                </div>
            </Link>

            {/* Nav Items */}
            <nav style={{ display: 'flex', flexDirection: 'column', gap: 4, flex: 1 }}>
                {navItems.map(item => {
                    const isActive = item.href === '/dashboard'
                        ? pathname === '/dashboard'
                        : pathname.startsWith(item.href);
                    const Icon = item.icon;
                    return (
                        <Link key={item.href} href={item.href} style={{ textDecoration: 'none' }} title={item.label}>
                            <div className={`sidebar-icon ${isActive ? 'active' : ''}`}>
                                <Icon size={20} />
                            </div>
                        </Link>
                    );
                })}
            </nav>

            {/* Logout */}
            <div
                className="sidebar-icon"
                onClick={logout}
                title="Sign Out"
                style={{ marginTop: 'auto' }}
            >
                <LogOut size={20} />
            </div>
        </div>
    );
}
