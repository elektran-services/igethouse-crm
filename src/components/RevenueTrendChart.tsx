'use client';

import React from 'react';
import {
    AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from 'recharts';
import { monthlyRevenueTrend, formatCurrency } from '@/lib/data';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const CustomTooltip = ({ active, payload, label }: { active?: boolean; payload?: Array<{ value: number; name: string }>; label?: string }) => {
    if (active && payload && payload.length) {
        return (
            <div style={{
                background: 'var(--bg-secondary)',
                border: '1px solid var(--border-glass)',
                borderRadius: 8,
                padding: 12,
                boxShadow: 'var(--glass-shadow)',
            }}>
                <p style={{ color: 'var(--text-primary)', fontWeight: 700, fontSize: 13, marginBottom: 4 }}>{label}</p>
                {payload.map((p, i) => (
                    <p key={i} style={{ color: p.name === 'actual' ? 'var(--accent-teal)' : 'var(--accent-purple)', fontSize: 12 }}>
                        {p.name === 'actual' ? 'Actual' : 'Target'}: {formatCurrency(p.value)}
                    </p>
                ))}
            </div>
        );
    }
    return null;
};

export default function RevenueTrendChart() {
    return (
        <div className="glass-card" style={{ padding: 24 }}>
            <h3 style={{ fontSize: 16, fontWeight: 700, color: 'var(--text-primary)', marginBottom: 20 }}>
                Weekly Revenue Trend
            </h3>
            <ResponsiveContainer width="100%" height={240}>
                <AreaChart data={monthlyRevenueTrend} margin={{ top: 10, right: 10, bottom: 0, left: 10 }}>
                    <defs>
                        <linearGradient id="colorActual" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="var(--accent-teal)" stopOpacity={0.3} />
                            <stop offset="100%" stopColor="var(--accent-teal)" stopOpacity={0} />
                        </linearGradient>
                        <linearGradient id="colorTarget" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="var(--accent-purple)" stopOpacity={0.15} />
                            <stop offset="100%" stopColor="var(--accent-purple)" stopOpacity={0} />
                        </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" />
                    <XAxis dataKey="week" tick={{ fill: 'var(--text-muted)', fontSize: 11 }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fill: 'var(--text-muted)', fontSize: 11 }} tickFormatter={(v: number) => formatCurrency(v)} axisLine={false} tickLine={false} />
                    <Tooltip content={<CustomTooltip />} cursor={{ stroke: 'var(--accent-teal)', strokeWidth: 1, strokeDasharray: '5 5' }} />
                    <Area type="monotone" dataKey="target" stroke="var(--accent-purple)" strokeWidth={2} fillOpacity={1} fill="url(#colorTarget)" strokeDasharray="4 4" />
                    <Area type="monotone" dataKey="actual" stroke="var(--accent-teal)" strokeWidth={2} fillOpacity={1} fill="url(#colorActual)" dot={{ r: 3, fill: 'var(--accent-teal)' }} />
                </AreaChart>
            </ResponsiveContainer>
        </div>
    );
}
