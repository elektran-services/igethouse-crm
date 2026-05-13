'use client';

import React from 'react';
import { performanceAlerts } from '@/lib/data';
import { AlertTriangle, CheckCircle, XCircle } from 'lucide-react';

export default function PerformanceAlerts() {
    const getIcon = (type: string) => {
        switch (type) {
            case 'success': return <CheckCircle size={16} />;
            case 'danger': return <XCircle size={16} />;
            default: return <AlertTriangle size={16} />;
        }
    };

    const getColor = (type: string) => {
        switch (type) {
            case 'success': return { bg: 'rgba(34,197,94,0.08)', border: 'rgba(34,197,94,0.2)', text: '#4ade80', iconColor: '#22c55e' };
            case 'danger': return { bg: 'rgba(239,68,68,0.08)', border: 'rgba(239,68,68,0.2)', text: '#f87171', iconColor: '#ef4444' };
            default: return { bg: 'rgba(245,158,11,0.08)', border: 'rgba(245,158,11,0.2)', text: '#fbbf24', iconColor: '#f59e0b' };
        }
    };

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {performanceAlerts.map(alert => {
                const colors = getColor(alert.type);
                return (
                    <div key={alert.id} style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 12,
                        padding: '14px 16px',
                        borderRadius: 12,
                        background: colors.bg,
                        border: `1px solid ${colors.border}`,
                    }}>
                        <div style={{ color: colors.iconColor, flexShrink: 0 }}>
                            {getIcon(alert.type)}
                        </div>
                        <div style={{ flex: 1 }}>
                            <span style={{ fontSize: 13, color: colors.text, fontWeight: 600 }}>
                                {alert.message}
                            </span>
                        </div>
                        <span style={{
                            fontSize: 11,
                            color: '#64748b',
                            padding: '2px 8px',
                            borderRadius: 6,
                            background: 'rgba(255,255,255,0.04)',
                            flexShrink: 0,
                        }}>
                            {alert.category}
                        </span>
                    </div>
                );
            })}
        </div>
    );
}
