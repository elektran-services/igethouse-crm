import { initializeApp, cert, getApps } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import { google } from 'googleapis';
import * as dotenv from 'dotenv';
import crypto from 'crypto';

dotenv.config({ path: '.env.local' });

const projectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || process.env.FIREBASE_PROJECT_ID || 'igethouse-crm-196d6';
const clientEmail = process.env.FIREBASE_CLIENT_EMAIL || process.env.GOOGLE_CLIENT_EMAIL;
const privateKey = (process.env.FIREBASE_PRIVATE_KEY || process.env.GOOGLE_PRIVATE_KEY)?.replace(/\\n/g, '\n');

if (!getApps().length) {
    initializeApp({
        credential: cert({ projectId, clientEmail, privateKey }),
    });
}
const db = getFirestore();

const SHEET_ID = process.env.GOOGLE_SPREADSHEET_ID || process.env.GOOGLE_SHEET_ID;
const TAB_NAME = 'Deals';
const COLLECTION_NAME = 'deals';

const authParams = { credentials: { client_email: clientEmail, private_key: privateKey }, projectId, scopes: ['https://www.googleapis.com/auth/spreadsheets'] };
const auth = new google.auth.GoogleAuth(authParams);
const sheets = google.sheets({ version: 'v4', auth });

function parseBudget(budgetStr: string): number {
    if (!budgetStr) return 0;
    const lower = budgetStr.toLowerCase();
    if (lower.includes('100m')) return 100000000;
    if (lower.includes('50m')) return 50000000;
    if (lower.includes('20m')) return 20000000;
    return 0;
}

async function run() {
    console.log(`[INITIAL SYNC] ⬇️ Pulling all rows from Google Sheets (${TAB_NAME}) to Firebase (${COLLECTION_NAME})...`);
    
    if (!SHEET_ID) throw new Error("Missing GOOGLE_SHEET_ID");

    const res = await sheets.spreadsheets.values.get({ spreadsheetId: SHEET_ID, range: `${TAB_NAME}!A:T` });
    const rows = res.data.values || [];
    
    if (rows.length <= 1) {
        console.log("No data found in Google Sheets to pull.");
        return;
    }

    const dataRows = rows.slice(1);
    let count = 0;
    for (let index = 0; index < dataRows.length; index++) {
        const row = dataRows[index];

        // CRM uses 20 columns. Array indices 0-19.
        let id = row[13];
        let idGenerated = false;

        // Give it an id if it doesn't have one
        if (!id) {
            id = `D${String(Date.now()).slice(-8)}-${index}`;
            idGenerated = true;
        }

        const dateAdded = row[0] || new Date().toISOString();
        const stage = Number(row[14]) || 1;
        const dealValue = parseBudget(row[7]);
        
        const payload = {
            dateAdded: dateAdded,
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
            id: id,
            stage: stage,
            stageName: row[15] || 'Lead Identification',
            heatScore: row[16] || 'warm',
            lastContact: row[17] || dateAdded,
            nextAction: row[18] || '',
            productLineId: row[19] || (row[8] ? 'rent-to-own' : 'group-investment'),
            dealValue: dealValue,
            source: row[1] ? `Lead Form - ${row[1]}` : 'Direct',
            notes: `${row[11] || ''} ${row[12] || ''}`.trim(),
            status: 'active',
            _lastUpdatedAt: new Date().toISOString(),
            _lastUpdatedSource: 'sheet',
            _deleted: false
        };

        await db.collection(COLLECTION_NAME).doc(id).set(payload);

        // If an ID was generated, write it back to Google Sheets to keep them tightly bound!
        if (idGenerated) {
            console.log(`Writing back new ID ${id} to row ${index + 2}...`);
            await sheets.spreadsheets.values.update({
                spreadsheetId: SHEET_ID,
                range: `${TAB_NAME}!N${index + 2}`, // N is column 14 (index 13)
                valueInputOption: 'USER_ENTERED',
                requestBody: { values: [[id]] }
            });
        }
        
        count++;
    }

    console.log(`[INITIAL SYNC] ✅ Successfully pushed ${count} rows into Firebase!`);
}

run().catch(console.error);
