'use client';

import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { collection, query, onSnapshot, addDoc, updateDoc, deleteDoc, doc, serverTimestamp, orderBy } from 'firebase/firestore';
import { db } from './firebase';
import type { PipelineDeal } from '@/lib/data';

interface DealsContextType {
    deals: PipelineDeal[];
    addDeal: (deal: Omit<PipelineDeal, 'id'>) => Promise<void>;
    updateDeal: (id: string, updates: Partial<PipelineDeal>) => Promise<void>;
    deleteDeal: (id: string) => Promise<void>;
    moveDeal: (id: string, newStage: number, newStageName: string) => Promise<void>;
    syncHealth: SyncHealth;
    refreshDeals: () => Promise<void>;
}

interface SyncHealth {
    dealCount: number;
    lastUpdate: string | null;
    syncStatus: 'connected' | 'error' | 'syncing';
    lastError: string | null;
}

const DealsContext = createContext<DealsContextType | null>(null);

const stageNames: Record<number, string> = {
    1: 'Lead Identification',
    2: 'Qualification',
    3: 'Presentation / Proposal',
    4: 'Negotiation / Follow Up',
    5: 'Close & Onboard',
};

export function DealsProvider({ children }: { children: React.ReactNode }) {
    const [deals, setDeals] = useState<PipelineDeal[]>([]);
    const [syncHealth, setSyncHealth] = useState<SyncHealth>({
        dealCount: 0,
        lastUpdate: null,
        syncStatus: 'syncing',
        lastError: null,
    });

    const refreshDeals = useCallback(async () => {
        // This is now a no-op since we use real-time listeners
        // Kept for API compatibility
    }, []);

    // Real-time Firestore listener
    useEffect(() => {
        setSyncHealth(prev => ({ ...prev, syncStatus: 'syncing' }));
        
        try {
            const dealsQuery = query(
                collection(db, 'deals'),
                orderBy('dateAdded', 'desc')
            );

            const unsubscribe = onSnapshot(
                dealsQuery,
                (snapshot) => {
                    const fetchedDeals: PipelineDeal[] = [];
                    snapshot.forEach((doc) => {
                        const data = doc.data();
                        fetchedDeals.push({
                            id: doc.id,
                            prospectName: data.prospectName || '',
                            productLineId: data.productLineId || 'group-investment',
                            stage: data.stage || 1,
                            stageName: data.stageName || stageNames[data.stage || 1],
                            source: data.source || 'Direct',
                            dateAdded: data.dateAdded || new Date().toISOString(),
                            dealValue: data.dealValue || 0,
                            heatScore: data.heatScore || 'warm',
                            lastContact: data.lastContact || '',
                            nextAction: data.nextAction || '',
                            notes: data.notes || '',
                            phone: data.phone || '',
                            email: data.email || '',
                            company: data.company || '',
                            role: data.role || '',
                            buyerType: data.buyerType || '',
                            goal: data.goal || '',
                            budget: data.budget || '',
                            propertyType: data.propertyType || '',
                            location: data.location || '',
                            timeline: data.timeline || '',
                            remarks: data.remarks || '',
                            whatsapp: data.whatsapp || '',
                        } as PipelineDeal);
                    });

                    setDeals(fetchedDeals);
                    setSyncHealth({
                        dealCount: fetchedDeals.length,
                        lastUpdate: new Date().toISOString(),
                        syncStatus: 'connected',
                        lastError: null,
                    });
                },
                (error) => {
                    console.error('Firestore listener error:', error);
                    setSyncHealth(prev => ({
                        ...prev,
                        syncStatus: 'error',
                        lastError: error.message,
                    }));
                }
            );

            return () => unsubscribe();
        } catch (error: unknown) {
            console.error('Failed to set up Firestore listener:', error);
            const msg = error instanceof Error ? error.message : String(error);
            setSyncHealth(prev => ({ ...prev, syncStatus: 'error', lastError: msg }));
        }
    }, []);

    const addDeal = useCallback(async (deal: Omit<PipelineDeal, 'id'>) => {
        const now = new Date().toISOString();
        const payload = {
            ...deal,
            dateAdded: deal.dateAdded || now,
            stageName: deal.stageName || stageNames[deal.stage || 1],
            lastContact: deal.lastContact || now,
        };

        try {
            await addDoc(collection(db, 'deals'), payload);
            console.log(`✅ Added deal "${payload.prospectName}" to Firestore.`);
        } catch (err) {
            console.error('Failed to add deal to Firestore:', err);
            throw err;
        }
    }, []);

    const updateDeal = useCallback(async (id: string, updates: Partial<PipelineDeal>) => {
        try {
            const dealRef = doc(db, 'deals', id);
            await updateDoc(dealRef, updates as any);
            console.log(`✅ Updated deal ${id} in Firestore.`);
        } catch (err) {
            console.error('Failed to update deal:', err);
            throw err;
        }
    }, []);

    const deleteDeal = useCallback(async (id: string) => {
        try {
            const dealRef = doc(db, 'deals', id);
            await deleteDoc(dealRef);
            console.log(`✅ Deleted deal ${id} from Firestore.`);
        } catch (err) {
            console.error('Failed to delete deal:', err);
            throw err;
        }
    }, []);

    const moveDeal = useCallback(async (id: string, newStage: number, newStageName: string) => {
        const stagePayload = {
            stage: newStage,
            stageName: newStageName || stageNames[newStage],
        };

        try {
            const dealRef = doc(db, 'deals', id);
            await updateDoc(dealRef, stagePayload);
            console.log(`✅ Moved deal ${id} to stage ${newStage} in Firestore.`);
        } catch (err) {
            console.error('Failed to move deal:', err);
            throw err;
        }
    }, []);

    return (
        <DealsContext.Provider value={{ deals, addDeal, updateDeal, deleteDeal, moveDeal, syncHealth, refreshDeals }}>
            {children}
        </DealsContext.Provider>
    );
}

export function useDeals() {
    const ctx = useContext(DealsContext);
    if (!ctx) throw new Error('useDeals must be inside DealsProvider');
    return ctx;
}

export { stageNames };
