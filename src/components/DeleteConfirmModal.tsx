'use client';

import React from 'react';
import { X, AlertTriangle } from 'lucide-react';

interface DeleteConfirmModalProps {
    isOpen: boolean;
    onClose: () => void;
    onConfirm: () => void;
    itemName: string;
    itemType?: string;
}

export default function DeleteConfirmModal({ isOpen, onClose, onConfirm, itemName, itemType = 'deal' }: DeleteConfirmModalProps) {
    if (!isOpen) return null;

    return (
        <div style={{
            position: 'fixed', inset: 0, zIndex: 1000,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
            {/* Backdrop */}
            <div onClick={onClose} style={{
                position: 'absolute', inset: 0,
                background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)',
            }} />

            {/* Modal */}
            <div style={{
                position: 'relative', width: '100%', maxWidth: 420,
                background: '#111d2e', borderRadius: 20,
                border: '1px solid rgba(239,68,68,0.2)',
                boxShadow: '0 24px 64px rgba(0,0,0,0.5)',
                padding: 32, animation: 'fadeInUp 0.2s ease',
            }}>
                <button onClick={onClose} style={{
                    position: 'absolute', top: 16, right: 16,
                    background: 'none', border: 'none', cursor: 'pointer', color: '#64748b',
                }}>
                    <X size={18} />
                </button>

                <div style={{ textAlign: 'center', marginBottom: 24 }}>
                    <div style={{
                        width: 56, height: 56, borderRadius: 16,
                        background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        margin: '0 auto 16px',
                    }}>
                        <AlertTriangle size={28} color="#ef4444" />
                    </div>
                    <h3 style={{ fontSize: 18, fontWeight: 700, color: '#fff', marginBottom: 8 }}>
                        Delete {itemType}?
                    </h3>
                    <p style={{ fontSize: 14, color: '#94a3b8', lineHeight: 1.5 }}>
                        Are you sure you want to delete <strong style={{ color: '#fff' }}>{itemName}</strong>?
                        This action cannot be undone.
                    </p>
                </div>

                <div style={{ display: 'flex', gap: 12 }}>
                    <button onClick={onClose} style={{
                        flex: 1, padding: '12px 20px', borderRadius: 12, fontSize: 14, fontWeight: 600,
                        background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.08)',
                        color: '#94a3b8', cursor: 'pointer', fontFamily: 'inherit',
                    }}>
                        Cancel
                    </button>
                    <button onClick={() => { onConfirm(); onClose(); }} style={{
                        flex: 1, padding: '12px 20px', borderRadius: 12, fontSize: 14, fontWeight: 600,
                        background: 'linear-gradient(135deg, #ef4444, #dc2626)', border: 'none',
                        color: '#fff', cursor: 'pointer', fontFamily: 'inherit',
                    }}>
                        Delete
                    </button>
                </div>
            </div>
        </div>
    );
}
