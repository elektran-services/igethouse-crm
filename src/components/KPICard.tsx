'use client';

import React, { useEffect, useState } from 'react';

interface KPICardProps {
    title: string;
    value: string;
    target?: string;
    percentage: number;
    color: string;
    delay?: number;
    subtitle?: string;
    icon?: React.ReactNode;
}

export default function KPICard({ title, value, target, percentage, color, delay = 0, subtitle, icon }: KPICardProps) {
    const [animatedPercentage, setAnimatedPercentage] = useState(0);

    useEffect(() => {
        const timer = setTimeout(() => {
            const step = percentage / 60;
            let current = 0;
            const interval = setInterval(() => {
                current += step;
                if (current >= percentage) {
                    setAnimatedPercentage(percentage);
                    clearInterval(interval);
                } else {
                    setAnimatedPercentage(current);
                }
            }, 16);
            return () => clearInterval(interval);
        }, delay * 100);
        return () => clearTimeout(timer);
    }, [percentage, delay]);

    const radius = 30;
    const circumference = 2 * Math.PI * radius;
    const strokeDashoffset = circumference - (animatedPercentage / 100) * circumference;

    return (
        <div className={`glass-card kpi-card ${color}`} style={{
            padding: '24px',
            display: 'flex',
            alignItems: 'center',
            gap: 20,
            animation: `fadeInUp 0.5s ease ${delay * 0.1}s forwards`,
            opacity: 0,
        }}>
            {/* Progress Ring */}
            <div style={{ position: 'relative', width: 72, height: 72, flexShrink: 0 }}>
                <svg width={72} height={72} style={{ transform: 'rotate(-90deg)' }}>
                    <circle
                        cx={36} cy={36} r={radius}
                        stroke="var(--border-subtle)"
                        strokeWidth={6}
                        fill="none"
                    />
                    <circle
                        cx={36} cy={36} r={radius}
                        stroke={color === 'yellow' || color === 'teal' ? 'var(--accent-yellow)' : color === 'purple' ? 'var(--accent-purple)' : color === 'blue' ? 'var(--accent-blue)' : 'var(--accent-orange)'}
                        strokeWidth={6}
                        fill="none"
                        strokeLinecap="round"
                        strokeDasharray={circumference}
                        strokeDashoffset={strokeDashoffset}
                        style={{ transition: 'stroke-dashoffset 1s ease' }}
                    />
                </svg>
                <div style={{
                    position: 'absolute',
                    inset: 0,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: 14,
                    fontWeight: 700,
                    color: 'var(--text-primary)',
                }}>
                    {Math.round(animatedPercentage)}%
                </div>
            </div>

            {/* Text */}
            <div style={{ flex: 1 }}>
                <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 6,
                    color: 'var(--text-muted)',
                    fontSize: 12,
                    fontWeight: 600,
                    textTransform: 'uppercase',
                    letterSpacing: '0.05em',
                    marginBottom: 6,
                }}>
                    {icon}
                    {title}
                </div>
                <div style={{ fontSize: 22, fontWeight: 800, color: 'var(--text-primary)', lineHeight: 1.2 }}>
                    {value}
                </div>
                {target && (
                    <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 4 }}>
                        Target: {target}
                    </div>
                )}
                {subtitle && (
                    <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>
                        {subtitle}
                    </div>
                )}
            </div>
        </div>
    );
}
