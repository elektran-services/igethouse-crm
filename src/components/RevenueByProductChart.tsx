'use client';

import React from 'react';
import {
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, LabelList,
} from 'recharts';
import { revenueTargets, productLines, formatCurrency } from '@/lib/data';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const CustomTooltip = ({ active, payload }: { active?: boolean; payload?: any[] }) => {
    if (active && payload && payload.length) {
        const d = payload[0].payload;
        return (
            <div style={{
                background: 'var(--bg-secondary)',
                border: '1px solid var(--border-glass)',
                borderRadius: 8,
                padding: 12,
                boxShadow: 'var(--glass-shadow)',
            }}>
                <p style={{ color: 'var(--text-primary)', fontWeight: 700, fontSize: 13, marginBottom: 4 }}>{d.name}</p>
                <p style={{ color: 'var(--accent-teal)', fontSize: 12 }}>Current: {formatCurrency(d.current)}</p>
                <p style={{ color: 'var(--text-muted)', fontSize: 12 }}>Target: {formatCurrency(d.target)}</p>
                <p style={{ color: 'var(--text-secondary)', fontSize: 12 }}>Progress: {d.percentage}%</p>
            </div>
        );
    }
    return null;
};

import { useDeals } from '@/lib/deals-context';

export default function RevenueByProductChart() {
    const { deals } = useDeals();

    const data = revenueTargets.map(rt => {
        const pl = productLines.find(p => p.id === rt.productLineId)!;
        const currentRevenue = deals
            .filter(d => d.stage === 5 && d.productLineId === rt.productLineId)
            .reduce((sum, d) => sum + (Number(d.dealValue) || 0), 0);
            
        return {
            name: pl.shortName,
            current: currentRevenue,
            target: rt.q2Target,
            percentage: Math.round((currentRevenue / rt.q2Target) * 100) || 0,
            color: pl.color,
        };
    });

    return (
        <div className="glass-card" style={{ padding: 24 }}>
            <h3 style={{ fontSize: 16, fontWeight: 700, color: 'var(--text-primary)', marginBottom: 20 }}>
                Revenue by Product Line
            </h3>
            <ResponsiveContainer width="100%" height={320}>
                <BarChart data={data} layout="vertical" margin={{ left: 20, right: 40 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" horizontal={false} />
                    <XAxis type="number" tick={{ fill: 'var(--text-muted)', fontSize: 11 }} tickFormatter={(v: number) => formatCurrency(v)} axisLine={false} tickLine={false} />
                    <YAxis type="category" dataKey="name" tick={{ fill: 'var(--text-secondary)', fontSize: 12 }} width={100} axisLine={false} tickLine={false} />
                    <Tooltip content={<CustomTooltip />} cursor={{ fill: 'var(--border-subtle)' }} />
                    {/* Target bars */}
                    <Bar dataKey="target" fill="var(--border-subtle)" radius={[0, 6, 6, 0]} barSize={18} />
                    {/* Actual bars */}
                    <Bar dataKey="current" radius={[0, 6, 6, 0]} barSize={18}>
                        {data.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} fillOpacity={0.8} />
                        ))}
                        {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                        <LabelList dataKey="percentage" position="right" formatter={(v: any) => `${Number(v) || 0}%`} style={{ fill: 'var(--text-muted)', fontSize: 11, fontWeight: 600 }} />
                    </Bar>
                </BarChart>
            </ResponsiveContainer>
        </div>
    );
}
