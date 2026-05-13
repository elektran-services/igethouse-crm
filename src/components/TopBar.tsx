'use client';

import React from 'react';
import { Bell, Calendar, ChevronDown } from 'lucide-react';
import { useAuth } from '@/lib/auth';

interface TopBarProps {
    title: string;
    subtitle?: string;
}

export default function TopBar({ title, subtitle }: TopBarProps) {
    const { user } = useAuth();

    return (
        <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: 28,
            paddingBottom: 20,
            borderBottom: '1px solid var(--border-subtle)',
        }}>
            <div>
                <h1 style={{ fontSize: 24, fontWeight: 800, color: 'var(--text-primary)', letterSpacing: '-0.02em' }}>
                    {title}
                </h1>
                {subtitle && (
                    <p style={{ fontSize: 14, color: 'var(--text-secondary)', marginTop: 4 }}>{subtitle}</p>
                )}
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                {/* Date Range */}
                <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                    padding: '8px 16px',
                    borderRadius: 10,
                    background: 'var(--border-subtle)',
                    border: '1px solid var(--border-glass)',
                    cursor: 'pointer',
                    fontSize: 13,
                    color: 'var(--text-secondary)',
                }}>
                    <Calendar size={14} />
                    <span>Jun – Aug 2026</span>
                    <ChevronDown size={14} />
                </div>

                {/* Notifications */}
                <div style={{
                    width: 40,
                    height: 40,
                    borderRadius: 10,
                    background: 'var(--border-subtle)',
                    border: '1px solid var(--border-glass)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                    position: 'relative',
                }}>
                    <Bell size={18} color="var(--text-secondary)" />
                    <div style={{
                        position: 'absolute',
                        top: 8,
                        right: 8,
                        width: 8,
                        height: 8,
                        borderRadius: '50%',
                        background: 'var(--accent-red)',
                        border: '2px solid var(--bg-primary)',
                    }} />
                </div>

                {/* User */}
                <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 10,
                    padding: '6px 12px 6px 6px',
                    borderRadius: 10,
                    background: 'var(--border-subtle)',
                    border: '1px solid var(--border-glass)',
                    cursor: 'pointer',
                }}>
                    <div style={{
                        width: 32,
                        height: 32,
                        borderRadius: 8,
                        background: 'linear-gradient(135deg, var(--accent-yellow), var(--accent-orange))',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: 13,
                        fontWeight: 700,
                        color: '#000',
                    }}>
                        {user?.name?.charAt(0) || 'U'}
                    </div>
                    <div>
                        <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)' }}>
                            {user?.name || 'BDM'}
                        </div>
                        <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                            {user?.role === 'admin' ? 'Administrator' : 'Standard User'}
                        </div>
                    </div>
                    <ChevronDown size={14} color="#64748b" />
                </div>
            </div>
        </div>
    );
}
