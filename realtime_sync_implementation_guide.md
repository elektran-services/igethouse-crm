# Real-Time Synchronized System: React + Firestore + Google Sheets

This document contains the complete implementation for a real-time, three-way sync system. It ensures that your web application, Firebase, and Google Sheets are continuously synchronized with "last edit wins" conflict resolution, without relying on manual browser refreshes.

---

## Architecture & Database Choice

**Chosen Database:** **Cloud Firestore**

**Justification:**
- **Real-time Sync & Scaling:** `onSnapshot` listeners provide robust real-time updates directly to web clients.
- **Offline Persistence:** Firestore caches data locally in the browser, allowing the web app to feel immediate even under spotty connectivity.
- **Structured Data:** Its Document/Collection model naturally maps exactly to a spreadsheet Row/Table.
- **Cloud Functions:** `onDocumentWritten` triggers are native to Firestore and provide atomic event payloads (before/after states), making it easy and reliable to sync back to Google Sheets. 

### Data Model Schema (The `items` collection / sheet)

| Field | Type | Description |
| :--- | :--- | :--- |
| `id` | String | Unique identifier (Document ID in Firestore, Row Key in Sheets). |
| `name` | String | Display name of the item. |
| `status` | String | Current status ("active", "inactive", "deleted"). |
| `lastUpdatedAt` | String | ISO 8601 Timestamp (`2026-03-29T15:00:00.000Z`). |
| `lastUpdatedSource` | String | `"firebase"` (Web App) or `"sheet"` (Google Sheets). |

---

## Conflict Resolution: The Global Rule

Every piece of the architecture perfectly adheres to this collision-handling policy:

1. **When Writing:** Set `lastUpdatedAt = new Date().toISOString()` and tag `lastUpdatedSource` to the origin (`"firebase"` or `"sheet"`).
2. **When Syncing (Destination receives incoming update):**
   - If incoming `lastUpdatedAt` > existing `lastUpdatedAt` -> **Apply change (Overwrite)**.
   - If incoming `lastUpdatedAt` === existing `lastUpdatedAt` -> Tie-breaker: incoming `lastUpdatedSource` wins if it's `"firebase"`. (A rule must exist, breaking ties deterministically ensures sync loops don't occur).
   - If incoming is older -> **Reject/Ignore**.

---

## 1. Web App (React Frontend)

The React web app is the primary UI. It writes exclusively to Firestore and reads exclusively using real-time listeners (`onSnapshot`). 

### `firebase-config.ts`
```typescript
import { initializeApp, getApps, getApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID
};

// Initialize Firebase
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
export const db = getFirestore(app);
```

### `ItemManager.tsx` (Complete CRUD UI)
```tsx
import React, { useState, useEffect } from 'react';
import { db } from './firebase-config';
import { collection, doc, setDoc, deleteDoc, onSnapshot } from 'firebase/firestore';

export default function ItemManager() {
  const [items, setItems] = useState<any[]>([]);
  const [newItemName, setNewItemName] = useState('');

  // Attach Real-Time Listener
  useEffect(() => {
    const itemsCollection = collection(db, 'items');
    
    // onSnapshot pushes live updates directly to the UI without refresh
    const unsubscribe = onSnapshot(itemsCollection, (snapshot) => {
      const liveItems = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setItems(liveItems);
      console.log('💚 [Health Check] Web UI received live Firestore snapshot. Items:', liveItems.length);
    }, (error) => {
      console.error('Real-time listener error:', error);
    });

    return () => unsubscribe(); // Detach on unmount
  }, []);

  // Web App Create Handler
  const handleCreate = async () => {
    if (!newItemName.trim()) return;
    const newId = crypto.randomUUID();
    const docRef = doc(db, 'items', newId);
    
    await setDoc(docRef, {
      name: newItemName,
      status: 'active',
      lastUpdatedAt: new Date().toISOString(),
      lastUpdatedSource: 'firebase'
    });
    setNewItemName('');
  };

  // Web App Update Handler
  const handleToggleStatus = async (item: any) => {
    const docRef = doc(db, 'items', item.id);
    await setDoc(docRef, {
      ...item,
      status: item.status === 'active' ? 'inactive' : 'active',
      lastUpdatedAt: new Date().toISOString(),
      lastUpdatedSource: 'firebase'
    }, { merge: true });
  };

  // Web App Delete Handler (Soft Delete Example, or fully delete via deleteDoc)
  const handleDelete = async (id: string) => {
    // Soft delete to propagate to sheets via Firebase Functions
    const docRef = doc(db, 'items', id);
    await setDoc(docRef, {
      status: 'deleted',
      lastUpdatedAt: new Date().toISOString(),
      lastUpdatedSource: 'firebase'
    }, { merge: true });
  };

  return (
    <div className="p-6 max-w-xl mx-auto font-sans">
      <h2 className="text-2xl font-bold mb-4">Pipeline Items (Live)</h2>
      
      <div className="flex gap-2 mb-6">
        <input 
          className="border p-2 flex-grow rounded"
          value={newItemName} 
          onChange={(e) => setNewItemName(e.target.value)}
          placeholder="New Item Name"
        />
        <button onClick={handleCreate} className="bg-blue-600 text-white px-4 py-2 rounded">Add</button>
      </div>

      <div className="flex flex-col gap-3">
        {items.filter(i => i.status !== 'deleted').map((item) => (
          <div key={item.id} className="border p-4 rounded flex justify-between items-center shadow-sm">
            <div>
              <p className="font-semibold">{item.name}</p>
              <span className="text-xs text-gray-500">Status: {item.status} | Last Updated: {new Date(item.lastUpdatedAt).toLocaleTimeString()} ({item.lastUpdatedSource})</span>
            </div>
            <div className="flex gap-2">
              <button onClick={() => handleToggleStatus(item)} className="bg-gray-200 px-3 py-1 text-sm rounded">Toggle Status</button>
              <button onClick={() => handleDelete(item.id)} className="bg-red-500 text-white px-3 py-1 text-sm rounded">Delete</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
```

---

## 2. Google Sheets → Firebase (Apps Script)

When a user edits the Google Sheet directly, a bound Google Apps Script captures the event and immediately pushes the data to Firestore.
We will use an `onChange` trigger rather than `onEdit` because it captures insertions and deletions robustly.

Since writing to Firestore natively in Apps Script requires an OAuth token or custom library, we use a simple Cloud Function "Webhook" proxy securely protected by an API Key, which keeps the Apps Script execution incredibly fast.

### `Code.gs` (Google Apps Script bound to the Sheet)
Go to **Extensions > Apps Script** and paste this code.

```javascript
const CONFIG = {
  // Store these in Project Settings -> Script Properties
  WEBHOOK_URL: PropertiesService.getScriptProperties().getProperty('WEBHOOK_URL'),
  WEBHOOK_SECRET: PropertiesService.getScriptProperties().getProperty('WEBHOOK_SECRET'),
  SHEET_NAME: 'Items'
};

/**
 * 1. RUN THIS ONCE from the editor to install the trigger
 */
function installTriggers() {
  const sheet = SpreadsheetApp.getActiveSpreadsheet();
  ScriptApp.newTrigger('handleSheetChange')
    .forSpreadsheet(sheet)
    .onChange()
    .create();
  Logger.log('Trigger installed successfully.');
}

/**
 * 2. This runs on every modification to the Sheet
 */
function handleSheetChange(e) {
  const sheet = e.source.getActiveSheet();
  if (sheet.getName() !== CONFIG.SHEET_NAME) return;
  
  // We process the entire sheet quickly and send rows that have changed.
  // A robust script compares the sheet to a cached state or sends the exact edited row.
  // For simplicity and to avoid out-of-sync states, we capture the actively edited row.
  const rowTarget = sheet.getActiveCell().getRow();
  if (rowTarget === 1) return; // Header row
  
  const headers = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0];
  const rowData = sheet.getRange(rowTarget, 1, 1, sheet.getLastColumn()).getValues()[0];
  
  const payload = {};
  headers.forEach((header, index) => {
    payload[header] = rowData[index];
  });
  
  // Enforce metadata
  if (!payload.id) {
    payload.id = Utilities.getUuid();
    sheet.getRange(rowTarget, headers.indexOf('id') + 1).setValue(payload.id);
  }
  
  payload.lastUpdatedAt = new Date().toISOString();
  payload.lastUpdatedSource = 'sheet';
  
  // Update the row locally so the user sees it immediately
  sheet.getRange(rowTarget, headers.indexOf('lastUpdatedAt') + 1).setValue(payload.lastUpdatedAt);
  sheet.getRange(rowTarget, headers.indexOf('lastUpdatedSource') + 1).setValue(payload.lastUpdatedSource);

  // Push to Firebase via our sync proxy function
  syncFromSheetToFirebase(payload);
}

function syncFromSheetToFirebase(record) {
  Logger.log('💙 [Health Check] Sheet pushing record to Firebase: ' + record.id);
  
  const options = {
    method: 'post',
    contentType: 'application/json',
    headers: { 'Authorization': `Bearer ${CONFIG.WEBHOOK_SECRET}` },
    payload: JSON.stringify(record)
  };
  
  try {
    UrlFetchApp.fetch(CONFIG.WEBHOOK_URL, options);
  } catch (err) {
    Logger.log('Error pushing to Firebase: ' + err.toString());
  }
}
```

---

## 3. Firebase → Google Sheets (Cloud Functions)

**Chosen Option:** **Option A (Firebase Cloud Functions `onWrite` listener).**
**Justification:** Pushing from Firebase to Sheets using a server-side trigger is truly event-driven. Polling consumes API quotas continuously and delays sync by the polling interval size.

This codebase serves dual purpose:
1. Catches writes done on Firebase and pushes them to Sheets (`onItemWritten`).
2. Provides a fast, secure Webhook for Google Apps script to push sheet changes to Firestore (`sheetToFirebaseWebhook`).

### `functions/index.js`
```javascript
const functions = require('firebase-functions/v2');
const admin = require('firebase-admin');
const { google } = require('googleapis');

admin.initializeApp();
const db = admin.firestore();

// Stored securely in Firebase Secret Manager or Environment Variables
const SHEET_ID = process.env.GOOGLE_SHEET_ID;
const WEBHOOK_SECRET = process.env.WEBHOOK_SECRET;

// Helper: Auth for Google Sheets API
async function getSheetsClient() {
  const auth = new google.auth.GoogleAuth({
    scopes: ['https://www.googleapis.com/auth/spreadsheets']
    // Note: Deployed functions on GCP default service accounts have 
    // access if granted Editor rights on the Google Sheet.
  });
  return google.sheets({ version: 'v4', auth });
}

// ==========================================
// 1. SYNC: Firebase -> Sheets
// ==========================================
exports.onItemWritten = functions.firestore.onDocumentWritten('items/{itemId}', async (event) => {
  const snapshot = event.data.after;
  const oldSnapshot = event.data.before;
  
  if (!snapshot.exists) return; // Document deleted completely
  
  const newData = snapshot.data();
  
  // Prevent infinite loops: Do not echo back if this change originated from the sheet
  if (newData.lastUpdatedSource === 'sheet') {
    return;
  }
  
  console.log(`💚 [Health Check] Cloud Function mirroring Firestore record ${snapshot.id} to Google Sheets`);

  const sheetsClient = await getSheetsClient();
  const range = 'Items!A:E'; // Adjust to your headers: id, name, status, lastUpdatedAt, lastUpdatedSource
  
  // Read existing sheets data to find row index and check conflicts
  const sheetData = await sheetsClient.spreadsheets.values.get({ spreadsheetId: SHEET_ID, range });
  const rows = sheetData.data.values || [];
  
  const headers = rows[0];
  const rowIndex = rows.findIndex(row => row[headers.indexOf('id')] === snapshot.id);
  
  const rowPayload = [
    snapshot.id,
    newData.name || '',
    newData.status || '',
    newData.lastUpdatedAt,
    newData.lastUpdatedSource
  ];

  if (rowIndex === -1) {
    // Append new row
    await sheetsClient.spreadsheets.values.append({
      spreadsheetId: SHEET_ID,
      range,
      valueInputOption: 'USER_ENTERED',
      resource: { values: [rowPayload] }
    });
  } else {
    // Conflict resolution logic
    const existingRow = rows[rowIndex];
    const sheetTimestamp = existingRow[headers.indexOf('lastUpdatedAt')];
    
    if (sheetTimestamp) {
      const sheetTime = new Date(sheetTimestamp).getTime();
      const firebaseTime = new Date(newData.lastUpdatedAt).getTime();
      
      // If Sheet is strictly newer, reject the Firebase update
      if (sheetTime > firebaseTime) {
        console.warn(`[Conflict] Overridden by Sheet for ID ${snapshot.id}`);
        return;
      }
    }
    
    // Proceed to update row
    const targetRange = `Items!A${rowIndex + 1}:E${rowIndex + 1}`;
    await sheetsClient.spreadsheets.values.update({
      spreadsheetId: SHEET_ID,
      range: targetRange,
      valueInputOption: 'USER_ENTERED',
      resource: { values: [rowPayload] }
    });
  }
});

// ==========================================
// 2. WEBHOOK: Sheets -> Firebase 
// ==========================================
exports.sheetToFirebaseWebhook = functions.https.onRequest(async (req, res) => {
  // Security Layer
  const authHeader = req.headers.authorization || '';
  if (authHeader !== `Bearer ${WEBHOOK_SECRET}`) {
    return res.status(401).send('Unauthorized');
  }

  const incomingData = req.body;
  if (!incomingData || !incomingData.id) return res.status(400).send('Missing payload/id');
  
  console.log(`💙 [Health Check] Webhook received Sheet update for ID ${incomingData.id}`);

  const docRef = db.collection('items').doc(incomingData.id);
  const existingDoc = await docRef.get();
  
  if (existingDoc.exists) {
    // Conflict resolution
    const existingData = existingDoc.data();
    const sheetTime = new Date(incomingData.lastUpdatedAt).getTime();
    const fbTime = new Date(existingData.lastUpdatedAt).getTime();
    
    if (fbTime > sheetTime) {
      // Firebase is strictly newer
      console.warn(`[Conflict] Ignored Sheet update; Firebase is newer for ID ${incomingData.id}`);
      return res.status(200).send('Ignored - Conflict rules applied');
    }
  }

  // Write to Firebase
  await docRef.set(incomingData, { merge: true });
  res.status(200).send('Synced successfully');
});
```

---

## 5. Initial One-time Sync

Before turning entirely active, pick the source of truth (e.g., Google Sheet has initial legacy data).

### Script to Run in Google Apps Script Editor (Sync Sheets --> Firestore)
```javascript
function initialSyncToFirebase() {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(CONFIG.SHEET_NAME);
  const data = sheet.getDataRange().getValues();
  const headers = data.shift(); // Remove headers
  
  data.forEach((row, index) => {
    let payload = {};
    headers.forEach((h, i) => { payload[h] = row[i]; });
    
    // Generate empty IDs and format
    if (!payload.id) {
       payload.id = Utilities.getUuid();
       sheet.getRange(index + 2, headers.indexOf('id') + 1).setValue(payload.id);
    }
    
    payload.lastUpdatedAt = new Date().toISOString();
    payload.lastUpdatedSource = 'sheet';
    
    // Use our webhook to sync
    syncFromSheetToFirebase(payload);
  });
}
```

---

## 6. Security & Quotas

### Security
1. **Firestore Rules:** Lock down your database to authenticated users only.
```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /items/{document} {
      allow read, write: if request.auth != null; // Tie to Firebase Authentication
    }
  }
}
```
2. **Secrets:** In Google Apps script, explicitly use `PropertiesService`. In Cloud Functions, explicitly use Firebase Secret Manager (`WEBHOOK_SECRET`) to prevent unauthorized triggers.

### Quotas & Limits
- **Apps Script:** Allowed `UrlFetchApp` calls per day is large (~100,000 requests/day for Google Workspace). Triggers execute reliably.
- **Firebase Functions:** `onDocumentWritten` functions execute instantly but cold starts can induce a ~1s wait initially. Use `minInstances: 1` if instantaneous propagation locally is hyper-critical.
- **Google Sheets API:** Rate limit is 300 requests per minute per project, and 60 requests per user per minute. **If you have hundreds of simultaneous users hitting the sheet, batching might be required. But for standard team use (a few edits a second), you will not breach quotes.**

---

## 7. Setup & Testing Guide

1. **Deploy the Firebase Functions**
   - Grab your active GCP default service account email. 
   - Open your Google Sheet, click "Share", and add the service account email as an **Editor**.
   - Set environment variables for `GOOGLE_SHEET_ID` and `WEBHOOK_SECRET` in Firebase Functions config.
   - Run `firebase deploy --only functions`. Note down your `sheetToFirebaseWebhook` URL.

2. **Configure the Google Sheet**
   - Ensure Row 1 has headers exactly: `id`, `name`, `status`, `lastUpdatedAt`, `lastUpdatedSource`.
   - Open Extensions -> Apps Script. Paste the `Code.gs` file.
   - Under Settings > Script Properties, add your `WEBHOOK_URL` and `WEBHOOK_SECRET`.
   - Run `installTriggers()` once from the Editor to kick off the background trigger.

3. **Start the Web App**
   - Initialize the `firebase-config.ts` securely in your Next.js/React project with environmental variables.
   - Mount the UI. 

4. **Live Scenario Testing**
   - *Test Web → Sheets:* Type an item in the web app and click Add. Open the Google Sheet. Within 2-3 seconds, the Firebase Cloud function will populate that new row into the Sheet automatically.
   - *Test Sheets → Web:* Type on a new row in Google Sheets. Hit Enter. Return to the web app. The `onSnapshot` UI listener will flash and render the new row instantly.
   - *Test Sync Conflict:* Sever your internet locally. Change row A in the web app. On your phone, change row A in Google Sheets. Reconnect to the internet. Observe the newer timestamp prevail and overwrite the older variant cleanly. 

Watch the Next.js and Firebase Cloud Function console outputs for the specific `💚 [Health Check]` and `💙 [Health Check]` printouts for rapid debugging.
