import { google } from 'googleapis';
import { NextRequest, NextResponse } from 'next/server';

// --- CONFIGURATION ---
// The lead capture form outputs 13 columns (A to M):
// 0:Timestamp, 1:Buyer Type, 2:Full Name, 3:Email, 4:Phone, 5:WhatsApp, 
// 6:Goal, 7:Budget, 8:Preferred Property Type, 9:Preferred Location, 
// 10:Investment Timeline, 11:Additional Details, 12:Remarks
//
// Our CRM appends 7 control columns starting at N (13 to 19):
// 13:id, 14:stage, 15:stageName, 16:heatScore, 17:lastContact, 18:nextAction, 19:productLineId

async function getSheetsInstance() {
    try {
        const auth = new google.auth.GoogleAuth({
            credentials: {
                client_email: process.env.GOOGLE_CLIENT_EMAIL,
                // Replace escaped newlines with actual newlines to support Vercel/Cloud Run env vars
                private_key: process.env.GOOGLE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
            },
            scopes: ['https://www.googleapis.com/auth/spreadsheets'],
        });

        const client = await auth.getClient();
        return google.sheets({ version: 'v4', auth: client as any });
    } catch (e) {
        console.error("Failed to initialize Google Sheets Auth:", e);
        throw e;
    }
}

// Convert string budget like "20m_50m" to a number for dealValue
function parseBudget(budgetStr: string): number {
    if (!budgetStr) return 0;
    const lower = budgetStr.toLowerCase();
    if (lower.includes('100m')) return 100000000;
    if (lower.includes('50m')) return 50000000;
    if (lower.includes('20m')) return 20000000;
    return 0;
}

export async function GET() {
    try {
        if (!process.env.GOOGLE_SHEET_ID) {
            return NextResponse.json({ error: 'Database not configured. Please set up Google Sheets first.' }, { status: 500 });
        }

        const sheets = await getSheetsInstance();

        // Read the "Deals" sheet (A to T accommodates 20 columns)
        const response = await sheets.spreadsheets.values.get({
            spreadsheetId: process.env.GOOGLE_SHEET_ID,
            range: 'Deals!A2:T',
        });

        const rows = response.data.values || [];

        // Map rows back to structured JSON objects
        const deals = rows.map((row, index) => {
            // CRM fields (13-19)
            // If ID is blank, assign a fallback `row-{index}` so the frontend can identify and update it.
            const id = row[13] || `row-${index + 2}`;
            
            return {
                // Original Lead Form specific fields (0-12)
                dateAdded: row[0] || '',
                buyerType: row[1] || '',
                prospectName: row[2] || '',
                email: row[3] || '',
                phone: row[4] || '',
                whatsapp: row[5] || '',
                goal: row[6] || '',
                budget: row[7] || '',
                propertyType: row[8] || '',
                location: row[9] || '',
                timeline: row[10] || '',
                additionalDetails: row[11] || '',
                remarks: row[12] || '',
                
                // CRM Fields
                id: id,
                stage: Number(row[14]) || 1, // Default stage 1
                stageName: row[15] || 'Lead Identification',
                heatScore: row[16] || 'warm',
                lastContact: row[17] || '',
                nextAction: row[18] || '',
                productLineId: row[19] || (row[8] ? 'rent-to-own' : 'group-investment'), // Fallback Mapping based on property type
                
                // Computed fields for CRM view
                dealValue: parseBudget(row[7]),
                source: row[1] ? `Lead Form - ${row[1]}` : 'Direct',
                notes: `${row[11] || ''} ${row[12] || ''}`.trim()
            };
        });

        return NextResponse.json(deals);
    } catch (error: any) {
        console.error("GET Deals Error:", error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}

export async function POST(req: NextRequest) {
    try {
        const deal = await req.json();
        const sheets = await getSheetsInstance();

        // Prepare the row array matching 20 columns
        const row = [
            deal.dateAdded || new Date().toISOString(), // 0
            deal.buyerType || '', // 1
            deal.prospectName || '', // 2
            deal.email || '', // 3
            deal.phone || '', // 4
            deal.whatsapp || '', // 5
            deal.goal || '', // 6
            deal.budget || '', // 7
            deal.propertyType || '', // 8
            deal.location || '', // 9
            deal.timeline || '', // 10
            deal.additionalDetails || '', // 11
            deal.remarks || '', // 12
            deal.id || crypto.randomUUID(), // 13
            deal.stage || 1, // 14
            deal.stageName || 'Lead Identification', // 15
            deal.heatScore || 'warm', // 16
            deal.lastContact || '', // 17
            deal.nextAction || '', // 18
            deal.productLineId || '' // 19
        ];

        await sheets.spreadsheets.values.append({
            spreadsheetId: process.env.GOOGLE_SHEET_ID,
            range: 'Deals!A:T',
            valueInputOption: 'USER_ENTERED',
            requestBody: { values: [row] }
        });

        return NextResponse.json({ success: true, id: row[13] });
    } catch (error: any) {
        console.error("POST Deal Error:", error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}

export async function PUT(req: NextRequest) {
    try {
        const { id, updates } = await req.json();
        const sheets = await getSheetsInstance();
        const sheetId = process.env.GOOGLE_SHEET_ID;

        // Optimization: If id starts with 'row-', we know the exact line number!
        let rowIndex = 0;
        let rows: any[][] = [];
        
        const response = await sheets.spreadsheets.values.get({
            spreadsheetId: sheetId,
            range: 'Deals!A:T',
        });
        rows = response.data.values || [];

        if (id.startsWith('row-')) {
            rowIndex = parseInt(id.split('-')[1]);
        } else {
            // +1 because sheets are 1-indexed
            rowIndex = rows.findIndex(row => row[13] === id) + 1;
        }

        if (rowIndex <= 0 || rowIndex > rows.length) {
            return NextResponse.json({ error: 'Deal not found' }, { status: 404 });
        }

        // Reconstruct the updated row by merging existing data with updates
        const existingRow = rows[rowIndex - 1];
        
        // Ensure array has 20 elements
        while (existingRow.length < 20) {
            existingRow.push('');
        }

        // Check if ID was originally missing and being set now, otherwise keep it
        const finalId = id.startsWith('row-') ? crypto.randomUUID() : id;

        const updatedRow = [
            updates.dateAdded ?? existingRow[0], // 0
            updates.buyerType ?? existingRow[1], // 1
            updates.prospectName ?? existingRow[2], // 2
            updates.email ?? existingRow[3], // 3
            updates.phone ?? existingRow[4], // 4
            updates.whatsapp ?? existingRow[5], // 5
            updates.goal ?? existingRow[6], // 6
            updates.budget ?? existingRow[7], // 7
            updates.propertyType ?? existingRow[8], // 8
            updates.location ?? existingRow[9], // 9
            updates.timeline ?? existingRow[10], // 10
            updates.additionalDetails ?? existingRow[11], // 11
            updates.remarks ?? existingRow[12], // 12
            finalId, // 13: ID
            updates.stage ?? existingRow[14], // 14
            updates.stageName ?? existingRow[15], // 15
            updates.heatScore ?? existingRow[16], // 16
            updates.lastContact ?? existingRow[17], // 17
            updates.nextAction ?? existingRow[18], // 18
            updates.productLineId ?? existingRow[19], // 19
        ];

        // Update the specific row
        await sheets.spreadsheets.values.update({
            spreadsheetId: sheetId,
            range: `Deals!A${rowIndex}:T${rowIndex}`,
            valueInputOption: 'USER_ENTERED',
            requestBody: { values: [updatedRow] }
        });

        // Also return updated ID in case it changed from row-N to uuid
        return NextResponse.json({ success: true, id: finalId });
    } catch (error: any) {
        console.error("PUT Deal Error:", error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}

export async function DELETE(req: NextRequest) {
    try {
        const { id } = await req.json();
        const sheets = await getSheetsInstance();
        const sheetId = process.env.GOOGLE_SHEET_ID;

        const response = await sheets.spreadsheets.values.get({
            spreadsheetId: sheetId,
            range: 'Deals!A:T',
        });

        const rows = response.data.values || [];
        
        let rowIndex = 0;
        if (id.startsWith('row-')) {
            rowIndex = parseInt(id.split('-')[1]);
        } else {
            rowIndex = rows.findIndex(row => row[13] === id) + 1;
        }

        if (rowIndex <= 0 || rowIndex > rows.length) {
            return NextResponse.json({ error: 'Deal not found' }, { status: 404 });
        }

        await sheets.spreadsheets.values.clear({
            spreadsheetId: sheetId,
            range: `Deals!A${rowIndex}:T${rowIndex}`,
        });

        return NextResponse.json({ success: true });
    } catch (error: any) {
        console.error("DELETE Deal Error:", error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
