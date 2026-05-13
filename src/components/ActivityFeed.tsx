'use client';

import React from 'react';
import { recentActivities } from '@/lib/data';
import { CheckCircle, AlertCircle, Info, ArrowRight } from 'lucide-react';

export default function ActivityFeed() {
    const getIcon = (type: string) => {
        switch (type) {
            case 'success': return <CheckCircle size={16} color="#22c55e" />;
            case 'warning': return <AlertCircle size={16} color="#f59e0b" />;
            default: return <Info size={16} color="#3b82f6" />;
        }
    };

    return (
        <div className="glass-card" style={{ padding: 24, height: '100%' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
                <h3 style={{ fontSize: 16, fontWeight: 700, color: '#fff' }}>Recent Activity</h3>
                <button style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 4,
                    background: 'none',
                    border: 'none',
                    color: '#00d4aa',
                    fontSize: 12,
                    fontWeight: 600,
                    cursor: 'pointer',
                    fontFamily: 'inherit',
                }}>
                    View All <ArrowRight size={12} />
                </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
                {(recentActivities || []).slice(0, 6).map((activity, i) => (
                    <div key={activity.id} style={{
                        display: 'flex',
                        alignItems: 'flex-start',
                        gap: 12,
                        padding: '12px 0',
                        borderBottom: i < 5 ? '1px solid rgba(255,255,255,0.04)' : 'none',
                    }}>
                        <div style={{
                            width: 32,
                            height: 32,
                            borderRadius: 8,
                            background: activity.type === 'success' ? 'rgba(34,197,94,0.1)' : activity.type === 'warning' ? 'rgba(245,158,11,0.1)' : 'rgba(59,130,246,0.1)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            flexShrink: 0,
                        }}>
                            {getIcon(activity.type)}
                        </div>
                        <div style={{ flex: 1, minWidth: 0 }}>
                            <div style={{
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center',
                                marginBottom: 2,
                            }}>
                                <span style={{ fontSize: 12, fontWeight: 600, color: '#fff' }}>
                                    {activity.action}
                                </span>
                                <span style={{ fontSize: 11, color: '#64748b', flexShrink: 0, marginLeft: 8 }}>
                                    {activity.time}
                                </span>
                            </div>
                            <div style={{ fontSize: 12, color: '#94a3b8', lineHeight: 1.4 }}>
                                {activity.description}
                            </div>
                            {activity.value && (
                                <div style={{ fontSize: 12, fontWeight: 700, color: '#00d4aa', marginTop: 2 }}>
                                    {activity.value}
                                </div>
                            )}
                        </div>
                    </div>
                ))}
                {(!recentActivities || recentActivities.length === 0) && (
                    <div style={{ padding: '20px 0', textAlign: 'center', color: '#64748b', fontSize: 13 }}>
                        No recent activity recorded yet.
                    </div>
                )}
            </div>
        </div>
    );
}
