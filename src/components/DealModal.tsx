'use client';

import React, { useState } from 'react';
import { X } from 'lucide-react';
import { productLines, type PipelineDeal, type ProductLineId } from '@/lib/data';
import { stageNames } from '@/lib/deals-context';

interface DealModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSave: (deal: Omit<PipelineDeal, 'id'>) => void;
    onUpdate?: (id: string, deal: Partial<PipelineDeal>) => void;
    editDeal?: PipelineDeal | null;
}

const sources = ['WhatsApp', 'LinkedIn', 'Instagram', 'Cold Call', 'Referral', 'Google Search', 'Twitter/X', 'Webinar', 'Church Network', 'Corporate Referral', 'Agent Referral', 'Partner Referral', 'Google Ads', 'Startup Event', 'Walk-in', 'Other'];

function getInitialForm(editDeal?: PipelineDeal | null) {
    if (editDeal) {
        return {
            prospectName: editDeal.prospectName,
            productLineId: editDeal.productLineId,
            stage: editDeal.stage,
            source: editDeal.source,
            dealValue: String(editDeal.dealValue),
            heatScore: editDeal.heatScore,
            nextAction: editDeal.nextAction,
            notes: editDeal.notes,
            phone: editDeal.phone || '',
            email: editDeal.email || '',
            company: editDeal.company || '',
            role: editDeal.role || '',
            whatsapp: editDeal.whatsapp || '',
            buyerType: editDeal.buyerType || '',
            goal: editDeal.goal || '',
            budget: editDeal.budget || '',
            propertyType: editDeal.propertyType || '',
            location: editDeal.location || '',
            timeline: editDeal.timeline || '',
            additionalDetails: editDeal.additionalDetails || '',
            remarks: editDeal.remarks || '',
        };
    }
    return {
        prospectName: '', productLineId: 'group-investment' as ProductLineId, stage: 1,
        source: 'WhatsApp', dealValue: '', heatScore: 'warm' as 'hot' | 'warm' | 'cold', nextAction: '', notes: '',
        phone: '', email: '', company: '', role: '', whatsapp: '', buyerType: '', goal: '', budget: '', propertyType: '',
        location: '', timeline: '', additionalDetails: '', remarks: ''
    };
}

function DealModalInner({ onClose, onSave, onUpdate, editDeal }: Omit<DealModalProps, 'isOpen'>) {
    const isEdit = !!editDeal;
    const [form, setForm] = useState(() => getInitialForm(editDeal));

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const today = new Date().toISOString().split('T')[0];
        const deal = {
            prospectName: form.prospectName.trim(),
            productLineId: form.productLineId,
            stage: form.stage,
            stageName: stageNames[form.stage],
            source: form.source,
            dateAdded: editDeal?.dateAdded || today,
            dealValue: Number(form.dealValue) || 0,
            heatScore: form.heatScore,
            lastContact: today,
            nextAction: form.nextAction.trim(),
            notes: form.notes.trim(),
            phone: form.phone.trim(),
            email: form.email.trim(),
            whatsapp: form.whatsapp.trim(),
            company: form.company.trim(),
            role: form.role.trim(),
            buyerType: form.buyerType.trim(),
            goal: form.goal.trim(),
            budget: form.budget.trim(),
            propertyType: form.propertyType.trim(),
            location: form.location.trim(),
            timeline: form.timeline.trim(),
            additionalDetails: form.additionalDetails.trim(),
            remarks: form.remarks.trim(),
        };

        if (isEdit && onUpdate && editDeal) {
            onUpdate(editDeal.id, deal);
        } else {
            onSave(deal);
        }
        onClose();
    };

    const fieldStyle = {
        width: '100%', padding: '10px 14px', borderRadius: 10, fontSize: 13,
        background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)',
        color: '#fff', fontFamily: 'inherit', outline: 'none',
    } as const;

    const labelStyle = {
        display: 'block', fontSize: 12, fontWeight: 600, color: '#94a3b8', marginBottom: 6,
    } as const;

    return (
        <div style={{
            position: 'fixed', inset: 0, zIndex: 1000,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
            <div onClick={onClose} style={{
                position: 'absolute', inset: 0,
                background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)',
            }} />

            <div style={{
                position: 'relative', width: '100%', maxWidth: 560,
                background: '#111d2e', borderRadius: 20,
                border: '1px solid rgba(0,212,170,0.15)',
                boxShadow: '0 24px 64px rgba(0,0,0,0.5)',
                padding: 0, animation: 'fadeInUp 0.2s ease',
                maxHeight: '90vh', display: 'flex', flexDirection: 'column',
            }}>
                {/* Header */}
                <div style={{
                    padding: '20px 28px', borderBottom: '1px solid rgba(255,255,255,0.06)',
                    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                }}>
                    <h3 style={{ fontSize: 18, fontWeight: 700, color: '#fff' }}>
                        {isEdit ? 'Edit Deal' : 'Add New Deal'}
                    </h3>
                    <button onClick={onClose} style={{
                        background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.06)',
                        borderRadius: 8, width: 32, height: 32,
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        cursor: 'pointer', color: '#64748b',
                    }}>
                        <X size={16} />
                    </button>
                </div>

                {/* Form */}
                <form onSubmit={handleSubmit} style={{ padding: '24px 28px', overflowY: 'auto', flex: 1 }}>
                    {/* Prospect Name */}
                    <div style={{ marginBottom: 18 }}>
                        <label style={labelStyle}>Prospect Name *</label>
                        <input type="text" required value={form.prospectName}
                            onChange={e => setForm(f => ({ ...f, prospectName: e.target.value }))}
                            placeholder="e.g. Adaeze Okonkwo" style={fieldStyle}
                        />
                    </div>

                    {/* Contact Details Row 1 */}
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 14, marginBottom: 18 }}>
                        <div>
                            <label style={labelStyle}>Phone Number</label>
                            <input type="tel" value={form.phone}
                                onChange={e => setForm(f => ({ ...f, phone: e.target.value }))}
                                placeholder="e.g. 08012345678" style={fieldStyle}
                            />
                        </div>
                        <div>
                            <label style={labelStyle}>WhatsApp</label>
                            <input type="tel" value={form.whatsapp}
                                onChange={e => setForm(f => ({ ...f, whatsapp: e.target.value }))}
                                placeholder="WhatsApp No." style={fieldStyle}
                            />
                        </div>
                        <div>
                            <label style={labelStyle}>Email Address</label>
                            <input type="email" value={form.email}
                                onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
                                placeholder="e.g. ada@example.com" style={fieldStyle}
                            />
                        </div>
                    </div>

                    {/* Contact Details Row 2 */}
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, marginBottom: 18 }}>
                        <div>
                            <label style={labelStyle}>Company / Organisation</label>
                            <input type="text" value={form.company}
                                onChange={e => setForm(f => ({ ...f, company: e.target.value }))}
                                placeholder="e.g. Zenith Bank" style={fieldStyle}
                            />
                        </div>
                        <div>
                            <label style={labelStyle}>Role / Title</label>
                            <input type="text" value={form.role}
                                onChange={e => setForm(f => ({ ...f, role: e.target.value }))}
                                placeholder="e.g. Branch Manager" style={fieldStyle}
                            />
                        </div>
                    </div>

                    {/* Product Line + Stage */}
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, marginBottom: 18 }}>
                        <div>
                            <label style={labelStyle}>Product Line *</label>
                            <select value={form.productLineId}
                                onChange={e => setForm(f => ({ ...f, productLineId: e.target.value as ProductLineId }))}
                                style={{ ...fieldStyle, cursor: 'pointer' }}>
                                {productLines.map(pl => (
                                    <option key={pl.id} value={pl.id} style={{ background: '#111d2e' }}>
                                        {pl.icon} {pl.name}
                                    </option>
                                ))}
                            </select>
                        </div>
                        <div>
                            <label style={labelStyle}>Stage *</label>
                            <select value={form.stage}
                                onChange={e => setForm(f => ({ ...f, stage: Number(e.target.value) }))}
                                style={{ ...fieldStyle, cursor: 'pointer' }}>
                                {Object.entries(stageNames).map(([k, v]) => (
                                    <option key={k} value={k} style={{ background: '#111d2e' }}>{k}. {v}</option>
                                ))}
                            </select>
                        </div>
                    </div>

                    {/* Deal Value + Heat */}
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, marginBottom: 18 }}>
                        <div>
                            <label style={labelStyle}>Deal Value (₦) *</label>
                            <input type="number" required min={0} value={form.dealValue}
                                onChange={e => setForm(f => ({ ...f, dealValue: e.target.value }))}
                                placeholder="e.g. 2500000" style={fieldStyle}
                            />
                        </div>
                        <div>
                            <label style={labelStyle}>Heat Score *</label>
                            <div style={{ display: 'flex', gap: 8 }}>
                                {(['hot', 'warm', 'cold'] as const).map(h => (
                                    <button key={h} type="button"
                                        onClick={() => setForm(f => ({ ...f, heatScore: h }))}
                                        style={{
                                            flex: 1, padding: '10px 0', borderRadius: 10, fontSize: 12, fontWeight: 600,
                                            cursor: 'pointer', fontFamily: 'inherit', transition: 'all 0.2s',
                                            border: form.heatScore === h ? 'none' : '1px solid rgba(255,255,255,0.08)',
                                            background: form.heatScore === h
                                                ? h === 'hot' ? 'rgba(239,68,68,0.2)' : h === 'warm' ? 'rgba(245,158,11,0.2)' : 'rgba(59,130,246,0.2)'
                                                : 'rgba(255,255,255,0.04)',
                                            color: form.heatScore === h
                                                ? h === 'hot' ? '#f87171' : h === 'warm' ? '#fbbf24' : '#60a5fa'
                                                : '#64748b',
                                        }}>
                                        {h === 'hot' ? '🔥' : h === 'warm' ? '🌤️' : '❄️'} {h.charAt(0).toUpperCase() + h.slice(1)}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Source */}
                    <div style={{ marginBottom: 18 }}>
                        <label style={labelStyle}>Lead Source *</label>
                        <select value={form.source}
                            onChange={e => setForm(f => ({ ...f, source: e.target.value }))}
                            style={{ ...fieldStyle, cursor: 'pointer' }}>
                            {sources.map(s => (
                                <option key={s} value={s} style={{ background: '#111d2e' }}>{s}</option>
                            ))}
                        </select>
                    </div>

                    {/* Next Action */}
                    <div style={{ marginBottom: 18 }}>
                        <label style={labelStyle}>Next Action</label>
                        <input type="text" value={form.nextAction}
                            onChange={e => setForm(f => ({ ...f, nextAction: e.target.value }))}
                            placeholder="e.g. Schedule site visit" style={fieldStyle}
                        />
                    </div>

                    {/* Notes */}
                    <div style={{ marginBottom: 24 }}>
                        <label style={labelStyle}>Notes</label>
                        <textarea value={form.notes}
                            onChange={e => setForm(f => ({ ...f, notes: e.target.value }))}
                            placeholder="Additional context about this prospect..."
                            rows={2}
                            style={{ ...fieldStyle, resize: 'vertical' }}
                        />
                    </div>

                    {/* Lead Capture Details */}
                    <div style={{ marginTop: 20, marginBottom: 24, padding: '16px', background: 'rgba(255,255,255,0.02)', borderRadius: '12px', border: '1px dashed rgba(255,255,255,0.1)' }}>
                        <h4 style={{ color: '#00d4aa', fontSize: '14px', marginBottom: '16px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Form Attributes</h4>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, marginBottom: 14 }}>
                            <div>
                                <label style={labelStyle}>Buyer Type</label>
                                <input type="text" value={form.buyerType} onChange={e => setForm(f => ({ ...f, buyerType: e.target.value }))} placeholder="e.g. Corporate" style={fieldStyle} />
                            </div>
                            <div>
                                <label style={labelStyle}>Goal</label>
                                <input type="text" value={form.goal} onChange={e => setForm(f => ({ ...f, goal: e.target.value }))} placeholder="e.g. Rent, Buy" style={fieldStyle} />
                            </div>
                            <div>
                                <label style={labelStyle}>Form Budget</label>
                                <input type="text" value={form.budget} onChange={e => setForm(f => ({ ...f, budget: e.target.value }))} placeholder="e.g. 20M - 50M" style={fieldStyle} />
                            </div>
                            <div>
                                <label style={labelStyle}>Timeline</label>
                                <input type="text" value={form.timeline} onChange={e => setForm(f => ({ ...f, timeline: e.target.value }))} placeholder="e.g. 1 - 3 Months" style={fieldStyle} />
                            </div>
                            <div>
                                <label style={labelStyle}>Property Type</label>
                                <input type="text" value={form.propertyType} onChange={e => setForm(f => ({ ...f, propertyType: e.target.value }))} placeholder="e.g. Detached" style={fieldStyle} />
                            </div>
                            <div>
                                <label style={labelStyle}>Location</label>
                                <input type="text" value={form.location} onChange={e => setForm(f => ({ ...f, location: e.target.value }))} placeholder="e.g. Lekki" style={fieldStyle} />
                            </div>
                        </div>
                    </div>

                    {/* Buttons */}
                    <div style={{ display: 'flex', gap: 12 }}>
                        <button type="button" onClick={onClose} style={{
                            flex: 1, padding: '12px 20px', borderRadius: 12, fontSize: 14, fontWeight: 600,
                            background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.08)',
                            color: '#94a3b8', cursor: 'pointer', fontFamily: 'inherit',
                        }}>
                            Cancel
                        </button>
                        <button type="submit" className="btn-gradient" style={{
                            flex: 1, fontSize: 14, padding: '12px 20px',
                        }}>
                            {isEdit ? 'Save Changes' : 'Add Deal'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

// Wrapper that forces remount of inner component when modal opens/closes or editDeal changes
// This avoids useEffect+setState for form initialization
export default function DealModal({ isOpen, ...rest }: DealModalProps) {
    if (!isOpen) return null;
    // key forces remount so useState initializer runs fresh each time
    return <DealModalInner key={rest.editDeal?.id ?? 'new'} {...rest} />;
}
