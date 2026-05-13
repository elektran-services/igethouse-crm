import { NextResponse } from 'next/server';
import { adminDb } from '@/lib/firebase-admin';

export async function POST(request: Request) {
    try {
        const payload = await request.json();
        
        const { id, data, action } = payload;
        
        if (!id) {
            return NextResponse.json({ error: 'Missing Deal ID' }, { status: 400 });
        }

        if (action === 'delete') {
            await adminDb.collection('deals').doc(id).update({
                _deleted: true,
                _lastUpdatedSource: 'sheet',
                _lastUpdatedAt: new Date().toISOString()
            });
            return NextResponse.json({ success: true, message: 'Soft deleted in Firestore' });
        }
        
        if (!data || Object.keys(data).length === 0) {
            return NextResponse.json({ error: 'Missing deal data' }, { status: 400 });
        }
        
        const updates: any = {
            _lastUpdatedSource: 'sheet',
            _lastUpdatedAt: new Date().toISOString()
        };
        
        if (data.prospectName !== undefined) updates.prospectName = String(data.prospectName);
        if (data.productLineId !== undefined) updates.productLineId = String(data.productLineId);
        if (data.stage !== undefined) updates.stage = parseInt(String(data.stage), 10);
        if (data.stageName !== undefined) updates.stageName = String(data.stageName);
        if (data.source !== undefined) updates.source = String(data.source);
        if (data.dealValue !== undefined) updates.dealValue = Number(String(data.dealValue).replace(/[^0-9.-]+/g,""));
        if (data.heatScore !== undefined) updates.heatScore = String(data.heatScore).toLowerCase();

        const stringFields = [
            'dateAdded', 'lastContact', 'nextAction', 'notes', 'phone', 
            'email', 'company', 'role', 'buyerType', 'goal', 'budget', 
            'propertyType', 'location', 'timeline', 'remarks', 'whatsapp'
        ];
        
        stringFields.forEach(f => {
            if (data[f] !== undefined) {
                updates[f] = String(data[f]);
            }
        });
        
        if (isNaN(updates.stage)) updates.stage = 1;
        if (isNaN(updates.dealValue)) updates.dealValue = 0;

        await adminDb.collection('deals').doc(id).set(updates, { merge: true });
        
        return NextResponse.json({ success: true });
        
    } catch (e: any) {
        console.error('Error processing webhook:', e);
        return NextResponse.json({ error: e.message || 'Server error' }, { status: 500 });
    }
}
