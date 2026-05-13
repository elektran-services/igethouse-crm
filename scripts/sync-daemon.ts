import { initializeApp, cert, getApps } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import { google } from 'googleapis';
import * as dotenv from 'dotenv';

// Load environment from .env.local
dotenv.config({ path: '.env.local' });

// =========================================================
// 1. Initial Configuration & Security
// =========================================================
const projectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;
const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
const privateKey = process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n');

if (!getApps().length) {
    if (!projectId || !clientEmail || !privateKey) {
        console.error("Missing Firebase Admin Credentials in environment. Exiting Sync Daemon.");
        process.exit(1);
    }

    initializeApp({
        credential: cert({
            projectId,
            clientEmail,
            privateKey,
        }),
    });
}

const db = getFirestore();
const COLLECTION_NAME = 'deals'; // Maps to Items table requests

// =========================================================
// Google Sheets Authorization setup
// =========================================================
const authParams = {
    credentials: {
        client_email: clientEmail,
        private_key: privateKey,
    },
    projectId,
    scopes: ['https://www.googleapis.com/auth/spreadsheets'],
};

const auth = new google.auth.GoogleAuth(authParams);
const sheets = google.sheets({ version: 'v4', auth });
const SHEET_ID = process.env.GOOGLE_SPREADSHEET_ID;
const TAB_NAME = 'Deals'; // Using Deals to match our active architecture

// Format mapping for writing/reading rows
const COLUMNS = ['id', 'prospectName', 'company', 'value', 'stage', 'stageName', 'dateAdded', 'status', 'lastUpdatedAt', 'lastUpdatedSource'];

// =========================================================
// Global Data Model definition & Mapping
// =========================================================
interface ItemRecord {
    id: string;
    prospectName: string;
    company: string;
    value: number;
    stage: number;
    stageName: string;
    dateAdded: string;
    status: string;           // "active" | "inactive" | "deleted"
    lastUpdatedAt: string;    // ISO timestamp
    lastUpdatedSource: string;// "firebase" | "sheet"
}

// Memory State
const firebaseCache: Map<string, ItemRecord> = new Map();

// Helper to resolve conflicts consistently: "last edit wins" strategy.
function resolveConflict(fbItem: ItemRecord, sheetItem: ItemRecord): 'firebase' | 'sheet' | 'noop' {
    const fbDate = new Date(fbItem.lastUpdatedAt || 0).getTime();
    const sheetDate = new Date(sheetItem.lastUpdatedAt || 0).getTime();

    if (fbDate > sheetDate) return 'firebase';
    if (sheetDate > fbDate) return 'sheet';

    // If perfectly equal tying times, lastUpdatedSource breaks the tie
    if (fbDate === sheetDate) {
        if (fbItem.lastUpdatedSource === 'firebase') return 'firebase';
        if (sheetItem.lastUpdatedSource === 'sheet') return 'sheet';
    }

    return 'noop';
}

// =========================================================
// FIREBASE -> SHEET (Triggered automatically by onSnapshot)
// =========================================================
async function syncFromFirebaseToSheet(item: ItemRecord) {
    console.log(`[SYNC HEALTH] ⬆️ Syncing changed Firebase record (ID: ${item.id}) to Sheet...`);

    try {
        const response = await sheets.spreadsheets.values.get({ spreadsheetId: SHEET_ID, range: `${TAB_NAME}!A:J` });
        const rows = response.data.values || [];
        const rowIndex = rows.findIndex(row => row[0] === item.id);

        const newRow = [
            item.id,
            item.prospectName,
            item.company,
            String(item.value),
            String(item.stage),
            item.stageName,
            item.dateAdded,
            item.status,
            item.lastUpdatedAt,
            item.lastUpdatedSource
        ];

        if (rowIndex === -1) {
            // Append
            await sheets.spreadsheets.values.append({
                spreadsheetId: SHEET_ID,
                range: `${TAB_NAME}!A:J`,
                valueInputOption: 'USER_ENTERED',
                requestBody: { values: [newRow] }
            });
            console.log(`[SYNC HEALTH] 🔄 Successfully appened new row for ${item.id} to Google Sheet.`);
        } else {
            // Update
            const rangeToUpdate = `${TAB_NAME}!A${rowIndex + 1}:J${rowIndex + 1}`;
            await sheets.spreadsheets.values.update({
                spreadsheetId: SHEET_ID,
                range: rangeToUpdate,
                valueInputOption: 'USER_ENTERED',
                requestBody: { values: [newRow] }
            });
            console.log(`[SYNC HEALTH] 🔄 Successfully updated existing row for ${item.id} in Google Sheet.`);
        }
    } catch (e) {
        console.error(`[SYNC ERROR] failed to export Firebase data ${item.id} to sheet:`, e);
    }
}

// Attach Server-side listener onto Firebase
function attachRealtimeListeners() {
    console.log(`[SERVER LISTENER] 🚀 Attaching active onSnapshot listener to the Firebase [${COLLECTION_NAME}] collection...`);
    
    // We listen to the DB for changes. This immediately hooks Firebase updates.
    db.collection(COLLECTION_NAME).onSnapshot((snapshot) => {
        snapshot.docChanges().forEach((change) => {
            const docData = change.doc.data();
            const record = { id: change.doc.id, ...docData } as ItemRecord;
            
            // In maintaining real-time behavior, "firebase" oriented updates get pushed to GSheet instantly.
            // If it came FROM sheet originally, don't ping-pong.
            if ((change.type === 'added' || change.type === 'modified') && record.lastUpdatedSource === 'firebase') {
                const cached = firebaseCache.get(record.id);
                // Prevent duplicate processing if we already pushed this identical timestamp
                if (!cached || cached.lastUpdatedAt !== record.lastUpdatedAt) {
                    firebaseCache.set(record.id, record);
                    syncFromFirebaseToSheet(record);
                }
            } else if (change.type === 'removed') {
                firebaseCache.delete(record.id);
            }
        });
    });
}


// =========================================================
// SHEET -> FIREBASE (Polling Google Sheets changes closely)
// =========================================================
async function syncFromSheetToFirebase() {
    console.log(`[SYNC HEALTH] ⬇️ Polling Google Sheet for changes (simulating bound script behaviour in Node.js)...`);
    try {
        const response = await sheets.spreadsheets.values.get({ spreadsheetId: SHEET_ID, range: `${TAB_NAME}!A:J` });
        const rows = response.data.values || [];

        // If sheet is empty, add headers initially
        if (rows.length === 0) {
            await sheets.spreadsheets.values.append({
                spreadsheetId: SHEET_ID,
                range: `${TAB_NAME}!A1`,
                valueInputOption: 'USER_ENTERED',
                requestBody: { values: [COLUMNS] }
            });
            return;
        }

        // Drop headers
        const dataRows = rows.slice(1);

        for (const row of dataRows) {
            // Build the record from GSheet shape
            const sheetRecord: ItemRecord = {
                id: row[0] || '',
                prospectName: row[1] || '',
                company: row[2] || '',
                value: parseFloat(row[3]) || 0,
                stage: parseInt(row[4]) || 1,
                stageName: row[5] || '',
                dateAdded: row[6] || '',
                status: row[7] || 'active',
                lastUpdatedAt: row[8] || '',
                lastUpdatedSource: row[9] || 'sheet',
            };

            if (!sheetRecord.id) continue;

            const currentFbVal = firebaseCache.get(sheetRecord.id);

            // Using universal conflict rules, check if Sheet is 'newer'
            if (!currentFbVal) {
                // If not in Firebase but in Sheet, sheet wins (unless deleted)
                if (sheetRecord.status !== 'deleted') {
                    console.log(`[SYNC HEALTH] ⬇️ New record found in Sheet (${sheetRecord.id}). Pushing to Firebase.`);
                    await db.collection(COLLECTION_NAME).doc(sheetRecord.id).set(sheetRecord);
                    firebaseCache.set(sheetRecord.id, sheetRecord);
                }
            } else {
                const winner = resolveConflict(currentFbVal, sheetRecord);
                if (winner === 'sheet') {
                    console.log(`[SYNC HEALTH] ⬇️ Conflict resolved (Sheet won for ${sheetRecord.id}). Overwriting Firebase...`);
                    // Sheet > Firebase, upsert firestore
                    await db.collection(COLLECTION_NAME).doc(sheetRecord.id).set(sheetRecord);
                    firebaseCache.set(sheetRecord.id, sheetRecord);
                } 
            }
        }
    } catch (e) {
        console.error('[SYNC ERROR] Sheet -> Firebase background polling failed:', e);
    }
}


// Start Daemon Engine
console.log("==================================================================");
console.log("Antigravity Unified 3-Way Sync Daemon: Running without Apps Script");
console.log("==================================================================");

// 1. Kick off Server-side Listener (Firebase -> Sheet)
attachRealtimeListeners();

// 2. Setup interval loop (Sheet -> Firebase) within accepted Quotas (~every 15s)
// Simulates Google Sheets webhooks
setInterval(syncFromSheetToFirebase, 15000);

// We immediately do an initial check
syncFromSheetToFirebase();
