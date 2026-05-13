import { initializeApp, cert, getApps } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import { google } from 'googleapis';
import * as dotenv from 'dotenv';

dotenv.config({ path: '.env.local' });

const projectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;
const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
const privateKey = process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n');

if (!getApps().length) {
    initializeApp({
        credential: cert({ projectId, clientEmail, privateKey }),
    });
}
const db = getFirestore();

const SHEET_ID = process.env.GOOGLE_SPREADSHEET_ID;
const TAB_NAME = 'Deals';
const COLLECTION_NAME = 'deals';

const authParams = { credentials: { client_email: clientEmail, private_key: privateKey }, projectId, scopes: ['https://www.googleapis.com/auth/spreadsheets'] };
const auth = new google.auth.GoogleAuth(authParams);
const sheets = google.sheets({ version: 'v4', auth });

const COLUMNS = ['id', 'prospectName', 'company', 'value', 'stage', 'stageName', 'dateAdded', 'status', 'lastUpdatedAt', 'lastUpdatedSource'];

async function run() {
    console.log(`[INITIAL SYNC] ⬆️ Pushing all records from Firebase (${COLLECTION_NAME}) to Google Sheets (${TAB_NAME})...`);
    
    // Clear out google sheets and reset headers
    console.log(`Clearing existing ${TAB_NAME} sheet...`);
    await sheets.spreadsheets.values.clear({ spreadsheetId: SHEET_ID, range: `${TAB_NAME}!A:Z` });
    await sheets.spreadsheets.values.append({
        spreadsheetId: SHEET_ID,
        range: `${TAB_NAME}!A1`,
        valueInputOption: 'USER_ENTERED',
        requestBody: { values: [COLUMNS] }
    });
    
    // Pull firebase data
    const snapshot = await db.collection(COLLECTION_NAME).get();
    
    if (snapshot.empty) {
        console.log("No data found in Firebase to push.");
        return;
    }

    const rows: any[][] = [];
    snapshot.forEach(doc => {
        const item = doc.data();
        rows.push([
            doc.id,
            item.prospectName || '',
            item.company || '',
            String(item.value || 0),
            String(item.stage || 1),
            item.stageName || '',
            item.dateAdded || '',
            item.status || 'active',
            item.lastUpdatedAt || new Date().toISOString(),
            'firebase' // source since it was pushed from FB
        ]);
        
        // Ensure standard fields exist in Firebase to avoid future conflicts
        db.collection(COLLECTION_NAME).doc(doc.id).update({
            lastUpdatedAt: new Date().toISOString(),
            lastUpdatedSource: 'firebase'
        });
    });

    console.log(`Found ${rows.length} documents. Writing to Sheets...`);
    await sheets.spreadsheets.values.append({
        spreadsheetId: SHEET_ID,
        range: `${TAB_NAME}!A2`,
        valueInputOption: 'USER_ENTERED',
        requestBody: { values: rows }
    });

    console.log(`[INITIAL SYNC] ✅ Successfully pushed ${rows.length} rows into Google Sheets!`);
}

run().catch(console.error);
