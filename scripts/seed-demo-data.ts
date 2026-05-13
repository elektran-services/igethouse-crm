import * as admin from 'firebase-admin';
import { google } from 'googleapis';
import * as dotenv from 'dotenv';

dotenv.config({ path: '.env.local' });

// =============================================
// CONFIG
// =============================================
const FIRESTORE_PROJECT = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || 'igethouse-crm-196d6';
const SHEET_ID = process.env.GOOGLE_SHEET_ID || '1eruJY53--7CvRdMaY4Dj2-tB0ZlT0FJ73tD3LOkb1hA';
const CLIENT_EMAIL = process.env.GOOGLE_CLIENT_EMAIL || '';
const PRIVATE_KEY = (process.env.GOOGLE_PRIVATE_KEY || '').replace(/\\n/g, '\n');

// =============================================
// INIT Firebase Admin (targeting igethouse-crm-dash)
// =============================================
if (!admin.apps.length) {
    admin.initializeApp({
        credential: admin.credential.cert({
            projectId: FIRESTORE_PROJECT,
            clientEmail: CLIENT_EMAIL,
            privateKey: PRIVATE_KEY,
        }),
    });
}
const db = admin.firestore();

// =============================================
// INIT Google Sheets
// =============================================
async function getSheetsClient() {
    const auth = new google.auth.GoogleAuth({
        credentials: {
            client_email: CLIENT_EMAIL,
            private_key: PRIVATE_KEY,
        },
        scopes: ['https://www.googleapis.com/auth/spreadsheets'],
    });
    return google.sheets({ version: 'v4', auth });
}

// =============================================
// 4 DEMO DEALS
// Deals 1–2 = "added from app" (seeded to Firestore first, then Sheet)
// Deals 3–4 = "added from Google Sheet" (seeded to Sheet first, then Firestore)
// =============================================
const now = new Date().toISOString();

const demoDeals = [
    {
        id: 'DEMO-APP-001',
        prospectName: 'Aisha Bello',
        productLineId: 'group-investment',
        stage: 2,
        stageName: 'Qualification',
        source: 'Website Lead',
        dateAdded: now,
        dealValue: 45000000,
        heatScore: 'hot',
        lastContact: now,
        nextAction: 'Send investment brochure and schedule meeting',
        notes: 'Interested in group investment opportunities in Lekki Phase 2 area. References from existing investor client.',
        phone: '+234 803 555 0101',
        email: 'aisha.bello@example.com',
        company: 'Bello Holdings Ltd',
        role: 'Managing Director',
        buyerType: 'Investor',
        goal: 'Long-term capital appreciation',
        budget: '₦40M - ₦50M',
        propertyType: 'Residential Estate',
        location: 'Lekki Phase 2, Lagos',
        timeline: '3-6 months',
        remarks: 'Demo entry added from web app',
        whatsapp: '+234 803 555 0101',
        _lastUpdatedAt: now,
        _lastUpdatedSource: 'firebase',
        _deleted: false,
    },
    {
        id: 'DEMO-APP-002',
        prospectName: 'Emeka Okafor',
        productLineId: 'rent-to-own',
        stage: 3,
        stageName: 'Presentation / Proposal',
        source: 'Referral - Agent',
        dateAdded: now,
        dealValue: 28000000,
        heatScore: 'warm',
        lastContact: now,
        nextAction: 'Follow up after site visit scheduled for Friday',
        notes: 'Young family looking for 3-bedroom in Ajah. Prefers rent-to-own model with 24-month tenure.',
        phone: '+234 905 888 0202',
        email: 'emeka.ok@example.com',
        company: 'Self-employed',
        role: 'Business Owner',
        buyerType: 'End User',
        goal: 'Primary residence (rent-to-own)',
        budget: '₦25M - ₦30M',
        propertyType: '3-Bed Apartment',
        location: 'Ajah, Lagos',
        timeline: '1-3 months',
        remarks: 'Demo entry added from web app',
        whatsapp: '+234 905 888 0202',
        _lastUpdatedAt: now,
        _lastUpdatedSource: 'firebase',
        _deleted: false,
    },
    {
        id: 'DEMO-SHEET-001',
        prospectName: 'Fatima Yusuf',
        productLineId: 'facility-management',
        stage: 1,
        stageName: 'Lead Identification',
        source: 'Google Sheet Entry',
        dateAdded: now,
        dealValue: 12000000,
        heatScore: 'warm',
        lastContact: now,
        nextAction: 'Initial phone call to discuss facility management needs',
        notes: 'Office complex in Victoria Island needs full FM services. 6-floor building, commercial tenants.',
        phone: '+234 812 444 0303',
        email: 'fatima.y@example.com',
        company: 'VI Commercial Properties',
        role: 'Operations Manager',
        buyerType: 'Corporate Client',
        goal: 'Facility management contract',
        budget: '₦10M - ₦15M annual',
        propertyType: 'Commercial Office Complex',
        location: 'Victoria Island, Lagos',
        timeline: 'Immediate',
        remarks: 'Demo entry added from Google Sheet',
        whatsapp: '+234 812 444 0303',
        _lastUpdatedAt: now,
        _lastUpdatedSource: 'sheet',
        _deleted: false,
    },
    {
        id: 'DEMO-SHEET-002',
        prospectName: 'Chidi Nwosu',
        productLineId: 'short-let',
        stage: 4,
        stageName: 'Negotiation / Follow Up',
        source: 'Google Sheet Entry',
        dateAdded: now,
        dealValue: 8500000,
        heatScore: 'hot',
        lastContact: now,
        nextAction: 'Finalize lease agreement and payment schedule',
        notes: 'Diaspora client looking for short-let apartment for visits. Wants 1-year rolling lease on a furnished 2-bed in Ikoyi.',
        phone: '+234 707 333 0404',
        email: 'chidi.nwosu@example.com',
        company: 'Individual',
        role: 'Software Engineer (UK-based)',
        buyerType: 'Diaspora Client',
        goal: 'Short-let for periodic visits',
        budget: '₦7M - ₦10M',
        propertyType: '2-Bed Furnished Apartment',
        location: 'Ikoyi, Lagos',
        timeline: 'Immediate',
        remarks: 'Demo entry added from Google Sheet',
        whatsapp: '+447700900404',
        _lastUpdatedAt: now,
        _lastUpdatedSource: 'sheet',
        _deleted: false,
    },
];

// =============================================
// Helpers
// =============================================
function dealToSheetRow(deal: typeof demoDeals[0]): string[] {
    return [
        deal.id,                 // A - Firebase ID
        deal.prospectName,       // B
        deal.productLineId,      // C
        String(deal.stage),      // D
        deal.stageName,          // E
        deal.source,             // F
        deal.dateAdded,          // G
        String(deal.dealValue),  // H
        deal.heatScore,          // I
        deal.lastContact,        // J
        deal.nextAction,         // K
        deal.notes,              // L
        deal.phone,              // M
        deal.email,              // N
        deal.company,            // O
        deal.role,               // P
        deal.buyerType,          // Q
        deal.goal,               // R
        deal.budget,             // S
        deal.propertyType,       // T
        deal.location,           // U
        deal.timeline,           // V
        deal.remarks,            // W
        deal.whatsapp,           // X
    ];
}

// =============================================
// MAIN
// =============================================
async function main() {
    console.log('=== iGetHouse CRM Demo Data Seeder ===\n');

    // --- Step 1: Seed ALL 4 deals to Firestore ---
    console.log('📦 Step 1: Seeding all 4 deals to Firestore (igethouse-crm-dash)...');
    for (const deal of demoDeals) {
        const { _lastUpdatedAt, _lastUpdatedSource, _deleted, ...data } = deal;
        await db.collection('deals').doc(deal.id).set({
            ...data,
            _lastUpdatedAt,
            _lastUpdatedSource,
            _deleted,
        });
        console.log(`   ✅ Firestore: ${deal.id} — ${deal.prospectName} (${deal.remarks})`);
    }

    // --- Step 2: Seed ALL 4 deals to Google Sheet ---
    console.log('\n📊 Step 2: Seeding all 4 deals to Google Sheet...');
    const sheets = await getSheetsClient();

    // Check if header exists
    const headerCheck = await sheets.spreadsheets.values.get({
        spreadsheetId: SHEET_ID,
        range: 'A1:X1',
    });

    if (!headerCheck.data.values || headerCheck.data.values.length === 0) {
        // Write header row
        const headers = [
            'Firebase ID', 'Prospect Name', 'Product Line', 'Stage', 'Stage Name',
            'Source', 'Date Added', 'Deal Value', 'Heat Score', 'Last Contact',
            'Next Action', 'Notes', 'Phone', 'Email', 'Company', 'Role',
            'Buyer Type', 'Goal', 'Budget', 'Property Type', 'Location',
            'Timeline', 'Remarks', 'WhatsApp',
        ];
        await sheets.spreadsheets.values.update({
            spreadsheetId: SHEET_ID,
            range: 'A1:X1',
            valueInputOption: 'USER_ENTERED',
            requestBody: { values: [headers] },
        });
        console.log('   📝 Header row created');
    }

    // Convert deals to sheet rows and append
    const rows = demoDeals.map(dealToSheetRow);
    await sheets.spreadsheets.values.append({
        spreadsheetId: SHEET_ID,
        range: 'A:X',
        valueInputOption: 'USER_ENTERED',
        insertDataOption: 'INSERT_ROWS',
        requestBody: { values: rows },
    });

    for (const deal of demoDeals) {
        console.log(`   ✅ Sheet: ${deal.id} — ${deal.prospectName} (${deal.remarks})`);
    }

    console.log('\n🎉 Done! All 4 demo deals are now in BOTH Firestore and Google Sheets.');
    console.log('   🌐 Open the web app to see deals 1 & 2 (from app) and deals 3 & 4 (from sheet)');
    console.log('   📊 Open the Google Sheet to verify all 4 rows appear there too.\n');

    process.exit(0);
}

main().catch((err) => {
    console.error('❌ Seeder failed:', err);
    process.exit(1);
});
