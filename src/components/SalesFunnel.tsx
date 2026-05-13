'use client';

import React from 'react';
import { funnelStages } from '@/lib/data';

import { useDeals } from '@/lib/deals-context';

export default function SalesFunnel() {
    const { deals } = useDeals();
    const maxVolume = funnelStages[0].expectedVolume;

    // A deal in stage N has passed all previous stages
    const stagesData = funnelStages.map(stage => {
        const currentVolume = deals.filter(d => d.stage >= stage.stage).length;
        return { ...stage, currentVolume };
    });

    return (
        <div className="glass-card" style={{ padding: 24 }}>
            <h3 style={{ fontSize: 16, fontWeight: 700, color: 'var(--text-primary)', marginBottom: 20 }}>
                Sales Funnel
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {stagesData.map((stage, i) => {
                    const widthPercent = (stage.expectedVolume / maxVolume) * 100;
                    const actualPercent = (stage.currentVolume / stage.expectedVolume) * 100;

                    return (
                        <div key={stage.stage} style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                            {/* Stage label */}
                            <div style={{ width: 140, flexShrink: 0 }}>
                                <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-primary)' }}>
                                    Stage {stage.stage}
                                </div>
                                <div style={{ fontSize: 11, color: 'var(--text-muted)', lineHeight: 1.3 }}>
                                    {stage.name}
                                </div>
                            </div>

                            {/* Funnel bar */}
                            <div style={{ flex: 1, position: 'relative' }}>
                                <div style={{
                                    width: `${widthPercent}%`,
                                    height: 36,
                                    background: `${stage.color}15`,
                                    borderRadius: 8,
                                    position: 'relative',
                                    overflow: 'hidden',
                                    border: `1px solid ${stage.color}20`,
                                    margin: '0 auto',
                                    marginLeft: `${(100 - widthPercent) / 2}%`,
                                }}>
                                    <div style={{
                                        width: `${Math.min(actualPercent, 100)}%`,
                                        height: '100%',
                                        background: `linear-gradient(90deg, ${stage.color}60, ${stage.color}30)`,
                                        borderRadius: 7,
                                        transition: 'width 1s ease',
                                    }} />
                                </div>
                            </div>

                            {/* Stats */}
                            <div style={{ width: 80, textAlign: 'right', flexShrink: 0 }}>
                                <div style={{ fontSize: 16, fontWeight: 800, color: stage.color }}>
                                    {stage.currentVolume}
                                </div>
                                <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                                    / {stage.expectedVolume}
                                </div>
                            </div>

                            {/* Conversion */}
                            {i > 0 && (
                                <div style={{
                                    width: 50,
                                    textAlign: 'center',
                                    flexShrink: 0,
                                }}>
                                    <div style={{
                                        fontSize: 11,
                                        fontWeight: 600,
                                        color: 'var(--text-secondary)',
                                        padding: '2px 6px',
                                        borderRadius: 4,
                                        background: 'var(--border-subtle)',
                                    }}>
                                        {stagesData[i - 1].currentVolume > 0 ? Math.round((stage.currentVolume / stagesData[i - 1].currentVolume) * 100) : 0}%
                                    </div>
                                </div>
                            )}
                            {i === 0 && <div style={{ width: 50 }} />}
                        </div>
                    );
                })}
            </div>

            {/* Funnel Summary */}
            <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                marginTop: 20,
                paddingTop: 16,
                borderTop: '1px solid var(--border-subtle)',
            }}>
                <div style={{ textAlign: 'center' }}>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 2 }}>Overall Conversion</div>
                    <div style={{ fontSize: 18, fontWeight: 800, color: 'var(--accent-teal)' }}>
                        {stagesData[0].currentVolume > 0 ? Math.round((stagesData[4].currentVolume / stagesData[0].currentVolume) * 100) : 0}%
                    </div>
                </div>
                <div style={{ textAlign: 'center' }}>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 2 }}>Target Rate</div>
                    <div style={{ fontSize: 18, fontWeight: 800, color: 'var(--text-secondary)' }}>18%</div>
                </div>
                <div style={{ textAlign: 'center' }}>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 2 }}>Total Pipeline</div>
                    <div style={{ fontSize: 18, fontWeight: 800, color: 'var(--accent-purple)' }}>
                        {stagesData.reduce((s, st) => s + deals.filter(d => d.stage === st.stage).length, 0)}
                    </div>
                </div>
            </div>
        </div>
    );
}
