import { NextResponse } from 'next/server';
import { google } from 'googleapis';
import type { PipelineDeal } from '@/lib/data';

export async function POST(request: Request) {
    try {
        const payload = await request.json();
        const { action, deal } = payload;
        
        if (!deal || !deal.id) {
            return NextResponse.json({ error: 'Missing deal ID' }, { status: 400 });
        }

        const SHEET_ID = process.env.GOOGLE_SHEET_ID;
        const clientEmail = process.env.GOOGLE_CLIENT_EMAIL;
        const privateKey = process.env.GOOGLE_PRIVATE_KEY?.replace(/\\n/g, '\n');

        if (!SHEET_ID || !clientEmail || !privateKey) {
            console.error('Missing Google API credentials in .env.local');
            return NextResponse.json({ error: 'Server configuration error' }, { status: 500 });
        }

        const auth = new google.auth.GoogleAuth({
            credentials: {
                client_email: clientEmail,
                private_key: privateKey,
            },
            scopes: ['https://www.googleapis.com/auth/spreadsheets'],
        });

        const sheets = google.sheets({ version: 'v4', auth });
        
        // Target specifically the first sheet (usually Sheet1). It's safest to define the sheet name,
        // but A:X targets the active sheet
        const sheetName = 'Sheet1'; // Default name. 
        // Note: Sometimes the default is "Sheet 1". If we don't know the name, we can omit it 
        // and just use range "A:X", which defaults to the first sheet. 
        // So let's just use "A:X" to be highly robust.

        // Get the current sheet data to find the row ID
        const response = await sheets.spreadsheets.values.get({
            spreadsheetId: SHEET_ID,
            range: 'A:A', // We only need column A to find the Firebase ID
        });
        
        const rows = response.data.values || [];
        let rowIndex = -1;
        
        // Find existing row with this ID
        for (let i = 0; i < rows.length; i++) {
            if (rows[i][0] === deal.id) {
                rowIndex = i + 1; // 1-indexed for Sheets API
                break;
            }
        }
        
        if (action === 'delete') {
            if (rowIndex !== -1) {
                // To delete or clear, we just clear the row to empty values
                const emptyRow = new Array(24).fill('');
                emptyRow[0] = deal.id; // we can leave ID but clear rest, or clear all.
                // Actually, clearing all is better
                await sheets.spreadsheets.values.update({
                    spreadsheetId: SHEET_ID,
                    range: `A${rowIndex}:X${rowIndex}`,
                    valueInputOption: 'USER_ENTERED',
                    requestBody: {
                        values: [new Array(24).fill('')]
                    }
                });
            }
            return NextResponse.json({ success: true, message: 'Deal deleted from sheets' });
        }

        // Prepare the row data based on the exact 24 column mapping
        // A: Firebase ID, B: Prospect Name, C: Product, D: Stage, E: Stage Name, 
        // F: Source, G: Date Added, H: Deal Value, I: Heat Score, J: Last Contact, 
        // K: Next Action, L: Notes, M: Phone, N: Email, O: Company, P: Role, 
        // Q: Buyer Type, R: Goal, S: Budget, T: Property Type, U: Location, 
        // V: Timeline, W: Remarks, X: WhatsApp
        
        const rowData = [
            deal.id,                                // A
            deal.prospectName || '',                // B
            deal.productLineId || '',               // C
            deal.stage !== undefined ? deal.stage : '', // D
            deal.stageName || '',                   // E
            deal.source || '',                      // F
            deal.dateAdded || '',                   // G
            deal.dealValue !== undefined ? deal.dealValue : '', // H
            deal.heatScore || '',                   // I
            deal.lastContact || '',                 // J
            deal.nextAction || '',                  // K
            deal.notes || '',                       // L
            deal.phone || '',                       // M
            deal.email || '',                       // N
            deal.company || '',                     // O
            deal.role || '',                        // P
            deal.buyerType || '',                   // Q
            deal.goal || '',                        // R
            deal.budget || '',                      // S
            deal.propertyType || '',                // T
            deal.location || '',                    // U
            deal.timeline || '',                    // V
            deal.remarks || '',                     // W
            deal.whatsapp || '',                    // X
        ];

        if (action === 'add' || (action === 'update' && rowIndex === -1)) {
            // Append a new row
            await sheets.spreadsheets.values.append({
                spreadsheetId: SHEET_ID,
                range: 'A:X',
                valueInputOption: 'USER_ENTERED',
                insertDataOption: 'INSERT_ROWS',
                requestBody: {
                    values: [rowData],
                },
            });
            return NextResponse.json({ success: true, message: 'Deal appended to sheets' });
        } else if (action === 'update' && rowIndex !== -1) {
            // Overwrite existing row
            await sheets.spreadsheets.values.update({
                spreadsheetId: SHEET_ID,
                range: `A${rowIndex}:X${rowIndex}`,
                valueInputOption: 'USER_ENTERED',
                requestBody: {
                    values: [rowData],
                },
            });
            return NextResponse.json({ success: true, message: 'Deal updated in sheets' });
        }

        return NextResponse.json({ success: true });
    } catch (error: any) {
        console.error('Error syncing to Google Sheets:', error);
        return NextResponse.json({ error: error.message || 'Internal error' }, { status: 500 });
    }
}
