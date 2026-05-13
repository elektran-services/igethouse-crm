'use client';

import React, { useState, useRef, useEffect } from 'react';
import TopBar from '@/components/TopBar';
import DealModal from '@/components/DealModal';
import DeleteConfirmModal from '@/components/DeleteConfirmModal';
import { useDeals } from '@/lib/deals-context';
import {
    funnelStages,
    productLines,
    getProductLine,
    formatCurrency,
    type PipelineDeal,
} from '@/lib/data';
import { Search, Filter, Plus, MoreVertical, Clock, DollarSign, Edit2, Trash2, ArrowRight, Hand, ChevronLeft, ChevronRight } from 'lucide-react';

export default function PipelinePage() {
    const { deals, addDeal, updateDeal, deleteDeal } = useDeals();
    const [productFilter, setProductFilter] = useState('all');
    const [searchQuery, setSearchQuery] = useState('');

    // Modal states
    const [isAddOpen, setIsAddOpen] = useState(false);
    const [editingDeal, setEditingDeal] = useState<PipelineDeal | null>(null);
    const [deleteTarget, setDeleteTarget] = useState<PipelineDeal | null>(null);
    const [openMenuId, setOpenMenuId] = useState<string | null>(null);

    // Pan / Scroll states
    const scrollRef = useRef<HTMLDivElement>(null);
    const [isPanActive, setIsPanActive] = useState(false);
    const [isDragging, setIsDragging] = useState(false);
    const [startX, setStartX] = useState(0);
    const [startY, setStartY] = useState(0);
    const [scrollLeft, setScrollLeft] = useState(0);
    const [scrollTop, setScrollTop] = useState(0);

    // Keyboard Spacebar Panning toggle
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            // Only toggle pan if target is body (not typing in an input)
            if (e.code === 'Space' && e.target === document.body) {
                e.preventDefault();
                setIsPanActive(true);
            }
        };
        const handleKeyUp = (e: KeyboardEvent) => {
            if (e.code === 'Space') {
                setIsPanActive(false);
                setIsDragging(false);
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        window.addEventListener('keyup', handleKeyUp);
        return () => {
            window.removeEventListener('keydown', handleKeyDown);
            window.removeEventListener('keyup', handleKeyUp);
        };
    }, []);

    // Ctrl + Wheel to scroll horizontally
    useEffect(() => {
        const el = scrollRef.current;
        if (!el) return;
        const onWheel = (e: WheelEvent) => {
            if (e.ctrlKey) {
                e.preventDefault();
                el.scrollLeft += e.deltaY > 0 ? 100 : -100;
            }
        };
        el.addEventListener('wheel', onWheel, { passive: false });
        return () => el.removeEventListener('wheel', onWheel);
    }, []);

    const handleMouseDown = (e: React.MouseEvent) => {
        if (isPanActive || e.button === 1) { // 1 is middle mouse button
            e.preventDefault();
            setIsDragging(true);
            setStartX(e.pageX - (scrollRef.current?.offsetLeft || 0));
            setStartY(e.pageY - (scrollRef.current?.offsetTop || 0));
            setScrollLeft(scrollRef.current?.scrollLeft || 0);
            setScrollTop(scrollRef.current?.scrollTop || 0);
        }
    };

    const handleMouseLeave = () => {
        if (isDragging) setIsDragging(false);
    };

    const handleMouseUp = () => {
        if (isDragging) setIsDragging(false);
    };

    const handleMouseMove = (e: React.MouseEvent) => {
        if (!isDragging) return;
        e.preventDefault();
        const x = e.pageX - (scrollRef.current?.offsetLeft || 0);
        const y = e.pageY - (scrollRef.current?.offsetTop || 0);
        const walkX = (x - startX) * 1.5; // horizontal scroll speed
        const walkY = (y - startY) * 1.5; // vertical scroll speed
        if (scrollRef.current) {
            scrollRef.current.scrollLeft = scrollLeft - walkX;
            scrollRef.current.scrollTop = scrollTop - walkY;
        }
    };

    const scrollBoard = (dir: 'left' | 'right') => {
        if (scrollRef.current) {
            const scrollAmount = 350;
            scrollRef.current.scrollBy({
                left: dir === 'left' ? -scrollAmount : scrollAmount,
                behavior: 'smooth'
            });
        }
    };

    const filteredDeals = deals.filter(d => {
        const matchesProduct = productFilter === 'all' || d.productLineId === productFilter;
        const matchesSearch = d.prospectName.toLowerCase().includes(searchQuery.toLowerCase());
        return matchesProduct && matchesSearch;
    });

    const getDealsForStage = (stage: number) => filteredDeals.filter(d => d.stage === stage);
    const totalPipelineValue = filteredDeals.filter(d => d.stage < 5).reduce((s, d) => s + d.dealValue, 0);
    const totalDeals = filteredDeals.length;

    return (
        <div>
            <TopBar title="Sales Pipeline" subtitle="Manage deals across all 5 stages of the sales funnel" />

            {/* Filters */}
            <div style={{ display: 'flex', gap: 12, marginBottom: 24, flexWrap: 'wrap', alignItems: 'center' }}>
                <div style={{
                    display: 'flex', alignItems: 'center', gap: 8,
                    padding: '10px 16px', borderRadius: 10,
                    background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.06)',
                    flex: '1 1 250px', maxWidth: 360,
                }}>
                    <Search size={16} color="#64748b" />
                    <input type="text" placeholder="Search prospects..." value={searchQuery}
                        onChange={e => setSearchQuery(e.target.value)}
                        style={{ flex: 1, background: 'none', border: 'none', outline: 'none', color: '#fff', fontSize: 13, fontFamily: 'inherit' }}
                    />
                </div>

                <div style={{
                    display: 'flex', alignItems: 'center', gap: 8,
                    padding: '10px 16px', borderRadius: 10,
                    background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.06)',
                }}>
                    <Filter size={16} color="#64748b" />
                    <select value={productFilter} onChange={e => setProductFilter(e.target.value)}
                        style={{ background: 'none', border: 'none', color: '#fff', fontSize: 13, fontFamily: 'inherit', outline: 'none', cursor: 'pointer' }}>
                        <option value="all" style={{ background: '#111d2e' }}>All Product Lines</option>
                        {productLines.map(pl => (
                            <option key={pl.id} value={pl.id} style={{ background: '#111d2e' }}>{pl.name}</option>
                        ))}
                    </select>
                </div>

                <button 
                    onClick={() => setIsPanActive(!isPanActive)}
                    style={{ 
                        display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                        padding: '10px 16px', borderRadius: 10, outline: 'none', border: isPanActive ? '1px solid #EF6F1A' : '1px solid rgba(255,255,255,0.1)',
                        background: isPanActive ? '#EF6F1A' : 'rgba(255,255,255,0.04)', 
                        color: isPanActive ? '#000' : '#64748b', 
                        cursor: 'pointer', marginLeft: 'auto', transition: 'all 0.2s',
                        fontWeight: isPanActive ? 700 : 500, fontSize: 13
                    }}
                    title="Activate Drag Mode"
                >
                    <Hand size={18} /> {isPanActive ? 'Drag Mode: ON' : 'Drag Mode: OFF'}
                </button>

                <button className="btn-gradient" onClick={() => setIsAddOpen(true)}
                    style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, padding: '10px 20px' }}>
                    <Plus size={16} /> Add Deal
                </button>
            </div>

            {/* Kanban Board */}
            <div style={{ position: 'relative', width: '100%', height: 'calc(100vh - 180px)' }}>
                {/* Fixed Screen Left Scroll Button */}
                <button 
                    onClick={() => scrollBoard('left')}
                    className="scroll-btn"
                    style={{
                        position: 'fixed', left: 90, top: '50%', transform: 'translateY(-50%)', zIndex: 60,
                        width: 50, height: 50, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center',
                        background: '#EF6F1A', border: '2px solid #fff', color: '#000',
                        cursor: 'pointer', boxShadow: '0 8px 32px rgba(0,0,0,0.8)', transition: 'all 0.2s',
                    }}
                    onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-50%) scale(1.1)'; }}
                    onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(-50%) scale(1)'; }}
                    title="Scroll Left"
                >
                    <ChevronLeft size={30} />
                </button>

                {/* Fixed Screen Right Scroll Button */}
                <button 
                    onClick={() => scrollBoard('right')}
                    className="scroll-btn"
                    style={{
                        position: 'fixed', right: 24, top: '50%', transform: 'translateY(-50%)', zIndex: 60,
                        width: 50, height: 50, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center',
                        background: '#EF6F1A', border: '2px solid #fff', color: '#000',
                        cursor: 'pointer', boxShadow: '0 8px 32px rgba(0,0,0,0.8)', transition: 'all 0.2s'
                    }}
                    onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-50%) scale(1.1)'; }}
                    onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(-50%) scale(1)'; }}
                    title="Scroll Right"
                >
                    <ChevronRight size={30} />
                </button>

                <div 
                    ref={scrollRef}
                    onMouseDown={handleMouseDown}
                    onMouseLeave={handleMouseLeave}
                    onMouseUp={handleMouseUp}
                    onMouseMove={handleMouseMove}
                    className="kanban-scroll-container"
                    style={{ 
                        display: 'flex', gap: 20, overflowX: 'scroll', paddingBottom: 24, height: '100%',
                        cursor: isPanActive ? (isDragging ? 'grabbing' : 'grab') : 'auto',
                        userSelect: isDragging ? 'none' : 'auto',
                        scrollBehavior: 'smooth'
                    }}>
                {funnelStages.map(stage => {
                    const stageDeals = getDealsForStage(stage.stage);
                    const stageValue = stageDeals.reduce((s, d) => s + d.dealValue, 0);

                    return (
                        <div key={stage.stage} className="kanban-column">
                            <div style={{
                                padding: '14px 16px', borderRadius: '12px 12px 0 0',
                                background: `${stage.color}15`, borderBottom: `2px solid ${stage.color}`, marginBottom: 12,
                            }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                                    <span style={{ fontSize: 13, fontWeight: 700, color: stage.color }}>{stage.name}</span>
                                    <span style={{ fontSize: 11, fontWeight: 700, color: stage.color, background: `${stage.color}20`, padding: '2px 8px', borderRadius: 10 }}>
                                        {stageDeals.length}
                                    </span>
                                </div>
                                <div style={{ fontSize: 12, color: '#64748b' }}>{formatCurrency(stageValue)}</div>
                            </div>

                            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                                {stageDeals.map(deal => {
                                    const pl = getProductLine(deal.productLineId);
                                    const menuOpen = openMenuId === deal.id;

                                    return (
                                        <div key={deal.id} className="glass-card kanban-card" style={{ padding: 14, position: 'relative' }}>
                                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
                                                <span style={{ fontSize: 13, fontWeight: 700, color: '#fff' }}>{deal.prospectName}</span>
                                                <div style={{ position: 'relative' }}>
                                                    <MoreVertical size={14} color="#475569" style={{ cursor: 'pointer' }}
                                                        onClick={() => setOpenMenuId(menuOpen ? null : deal.id)}
                                                    />
                                                    {menuOpen && (
                                                        <div style={{
                                                            position: 'absolute', top: 20, right: 0, zIndex: 100,
                                                            background: '#1a2744', border: '1px solid rgba(255,255,255,0.08)',
                                                            borderRadius: 10, padding: 4, minWidth: 140,
                                                            boxShadow: '0 8px 24px rgba(0,0,0,0.4)',
                                                        }}>
                                                            <button onClick={() => { setEditingDeal(deal); setOpenMenuId(null); }}
                                                                style={{
                                                                    display: 'flex', alignItems: 'center', gap: 8, width: '100%',
                                                                    padding: '8px 12px', borderRadius: 8, border: 'none',
                                                                    background: 'transparent', color: '#94a3b8', fontSize: 12,
                                                                    cursor: 'pointer', fontFamily: 'inherit', textAlign: 'left',
                                                                }}
                                                                onMouseEnter={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.04)'; e.currentTarget.style.color = '#fff'; }}
                                                                onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = '#94a3b8'; }}
                                                            >
                                                                <Edit2 size={12} /> Edit Deal
                                                            </button>
                                                            {deal.stage < 5 && (
                                                                <button onClick={() => {
                                                                    const nextStage = deal.stage + 1;
                                                                    const stageName = funnelStages.find(s => s.stage === nextStage)?.name || '';
                                                                    updateDeal(deal.id, { stage: nextStage, stageName });
                                                                    setOpenMenuId(null);
                                                                }}
                                                                    style={{
                                                                        display: 'flex', alignItems: 'center', gap: 8, width: '100%',
                                                                        padding: '8px 12px', borderRadius: 8, border: 'none',
                                                                        background: 'transparent', color: '#00d4aa', fontSize: 12,
                                                                        cursor: 'pointer', fontFamily: 'inherit', textAlign: 'left',
                                                                    }}
                                                                    onMouseEnter={e => { e.currentTarget.style.background = 'rgba(0,212,170,0.06)'; }}
                                                                    onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; }}
                                                                >
                                                                    <ArrowRight size={12} /> Move Forward
                                                                </button>
                                                            )}
                                                            <button onClick={() => { setDeleteTarget(deal); setOpenMenuId(null); }}
                                                                style={{
                                                                    display: 'flex', alignItems: 'center', gap: 8, width: '100%',
                                                                    padding: '8px 12px', borderRadius: 8, border: 'none',
                                                                    background: 'transparent', color: '#ef4444', fontSize: 12,
                                                                    cursor: 'pointer', fontFamily: 'inherit', textAlign: 'left',
                                                                }}
                                                                onMouseEnter={e => { e.currentTarget.style.background = 'rgba(239,68,68,0.06)'; }}
                                                                onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; }}
                                                            >
                                                                <Trash2 size={12} /> Delete
                                                            </button>
                                                        </div>
                                                    )}
                                                </div>
                                            </div>

                                            <div style={{ display: 'flex', gap: 6, marginBottom: 8, flexWrap: 'wrap' }}>
                                                <span className={`tag ${pl.tagClass}`}>{pl.shortName}</span>
                                                <span className={`badge ${deal.heatScore === 'hot' ? 'badge-hot' : deal.heatScore === 'warm' ? 'badge-warm' : 'badge-cold'}`}>
                                                    {deal.heatScore.charAt(0).toUpperCase() + deal.heatScore.slice(1)}
                                                </span>
                                            </div>

                                            <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 6 }}>
                                                <DollarSign size={12} color="#00d4aa" />
                                                <span style={{ fontSize: 13, fontWeight: 700, color: '#00d4aa' }}>{formatCurrency(deal.dealValue)}</span>
                                            </div>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 8 }}>
                                                <Clock size={12} color="#64748b" />
                                                <span style={{ fontSize: 11, color: '#64748b' }}>Source: {deal.source}</span>
                                            </div>
                                            <div style={{ fontSize: 11, color: '#94a3b8', padding: '6px 8px', borderRadius: 6, background: 'rgba(255,255,255,0.03)', lineHeight: 1.4 }}>
                                                Next: {deal.nextAction || 'No action set'}
                                            </div>
                                        </div>
                                    );
                                })}
                                {stageDeals.length === 0 && (
                                    <div style={{ padding: 20, textAlign: 'center', color: '#475569', fontSize: 12, border: '1px dashed rgba(255,255,255,0.06)', borderRadius: 12 }}>
                                        No deals in this stage
                                    </div>
                                )}
                            </div>
                        </div>
                    );
                })}
                </div>
            </div>

            {/* Pipeline Summary */}
            <div className="glass-card" style={{ display: 'flex', justifyContent: 'space-around', padding: '18px 24px', marginTop: 16 }}>
                <div style={{ textAlign: 'center' }}>
                    <div style={{ fontSize: 11, color: '#64748b', marginBottom: 2 }}>Total Deals</div>
                    <div style={{ fontSize: 20, fontWeight: 800, color: '#fff' }}>{totalDeals}</div>
                </div>
                <div style={{ textAlign: 'center' }}>
                    <div style={{ fontSize: 11, color: '#64748b', marginBottom: 2 }}>Pipeline Value</div>
                    <div style={{ fontSize: 20, fontWeight: 800, color: '#00d4aa' }}>{formatCurrency(totalPipelineValue)}</div>
                </div>
                <div style={{ textAlign: 'center' }}>
                    <div style={{ fontSize: 11, color: '#64748b', marginBottom: 2 }}>Hot Deals</div>
                    <div style={{ fontSize: 20, fontWeight: 800, color: '#ef4444' }}>{filteredDeals.filter(d => d.heatScore === 'hot').length}</div>
                </div>
                <div style={{ textAlign: 'center' }}>
                    <div style={{ fontSize: 11, color: '#64748b', marginBottom: 2 }}>Stage 5 (Won)</div>
                    <div style={{ fontSize: 20, fontWeight: 800, color: '#22c55e' }}>{getDealsForStage(5).length}</div>
                </div>
            </div>

            {/* Add Deal Modal */}
            <DealModal
                isOpen={isAddOpen}
                onClose={() => setIsAddOpen(false)}
                onSave={addDeal}
            />

            {/* Edit Deal Modal */}
            <DealModal
                isOpen={!!editingDeal}
                onClose={() => setEditingDeal(null)}
                onSave={addDeal}
                onUpdate={updateDeal}
                editDeal={editingDeal}
            />

            {/* Delete Confirm */}
            <DeleteConfirmModal
                isOpen={!!deleteTarget}
                onClose={() => setDeleteTarget(null)}
                onConfirm={() => deleteTarget && deleteDeal(deleteTarget.id)}
                itemName={deleteTarget?.prospectName || ''}
                itemType="deal"
            />
        </div>
    );
}
