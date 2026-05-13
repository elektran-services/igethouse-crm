import { google, sheets_v4 } from 'googleapis';
import type { PipelineDeal } from './data';
import crypto from 'crypto';

const sheetId = process.env.GOOGLE_SHEET_ID;

let sheetsClient: sheets_v4.Sheets | null = null;

function getSheetsClient(): sheets_v4.Sheets {
  if (sheetsClient) return sheetsClient;
  const privateKey = process.env.GOOGLE_PRIVATE_KEY?.replace(/\\n/g, '\n');
  const auth = new google.auth.GoogleAuth({
    credentials: {
      client_email: process.env.GOOGLE_CLIENT_EMAIL,
      private_key: privateKey,
    },
    scopes: ['https://www.googleapis.com/auth/spreadsheets'],
  });
  sheetsClient = google.sheets({ version: 'v4', auth });
  return sheetsClient;
}

const TAB_NAME = 'Deals';

export async function getDealsFromSheet(): Promise<PipelineDeal[]> {
  const sheets = getSheetsClient();
  const res = await sheets.spreadsheets.values.get({
    spreadsheetId: sheetId,
    range: `${TAB_NAME}!A2:X`,
  });

  const rows = res.data.values || [];
  return rows.map((row) => ({
    id: row[0] || crypto.randomUUID(),
    prospectName: row[1] || '',
    productLineId: (row[2] as PipelineDeal['productLineId']) || 'group-investment',
    stage: Number(row[3]) || 1,
    stageName: row[4] || '',
    source: row[5] || 'Direct',
    dateAdded: row[6] || new Date().toISOString(),
    dealValue: Number(row[7]) || 0,
    heatScore: (row[8] as PipelineDeal['heatScore']) || 'warm',
    lastContact: row[9] || '',
    nextAction: row[10] || '',
    notes: row[11] || '',
    phone: row[12] || '',
    email: row[13] || '',
    company: row[14] || '',
    role: row[15] || '',
    buyerType: row[16] || '',
    goal: row[17] || '',
    budget: row[18] || '',
    propertyType: row[19] || '',
    location: row[20] || '',
    timeline: row[21] || '',
    remarks: row[22] || '',
    whatsapp: row[23] || '',
  }));
}

function dealToRow(deal: PipelineDeal): string[] {
  return [
    deal.id,
    deal.prospectName,
    deal.productLineId,
    String(deal.stage),
    deal.stageName,
    deal.source,
    deal.dateAdded,
    String(deal.dealValue),
    deal.heatScore,
    deal.lastContact,
    deal.nextAction,
    deal.notes,
    deal.phone || '',
    deal.email || '',
    deal.company || '',
    deal.role || '',
    deal.buyerType || '',
    deal.goal || '',
    deal.budget || '',
    deal.propertyType || '',
    deal.location || '',
    deal.timeline || '',
    deal.remarks || '',
    deal.whatsapp || '',
  ].map(x => x === undefined || x === null ? '' : String(x));
}

export async function addDealToSheet(deal: PipelineDeal) {
  // Always ensure an ID is present before sending to Google Sheets
  if (!deal.id) deal.id = crypto.randomUUID();
  const sheets = getSheetsClient();
  await sheets.spreadsheets.values.append({
    spreadsheetId: sheetId,
    range: `${TAB_NAME}!A:X`,
    valueInputOption: 'USER_ENTERED',
    requestBody: {
      values: [dealToRow(deal)],
    },
  });
}

export async function updateDealInSheet(id: string, updates: Partial<PipelineDeal>) {
  const sheets = getSheetsClient();
  const res = await sheets.spreadsheets.values.get({
    spreadsheetId: sheetId,
    range: `${TAB_NAME}!A:A`,
  });
  
  const rows = res.data.values || [];
  const rowIndex = rows.findIndex(r => r[0] === id);
  if (rowIndex === -1) throw new Error('Deal not found in sheet');

  const existingRow = await sheets.spreadsheets.values.get({
    spreadsheetId: sheetId,
    range: `${TAB_NAME}!A${rowIndex + 1}:X${rowIndex + 1}`,
  });
  const existingValues = existingRow.data.values?.[0] || Array(24).fill('');
  
  const oldDeal: PipelineDeal = {
    id: existingValues[0] || '',
    prospectName: existingValues[1] || '',
    productLineId: (existingValues[2] as PipelineDeal['productLineId']) || 'group-investment',
    stage: Number(existingValues[3]) || 1,
    stageName: existingValues[4] || '',
    source: existingValues[5] || 'Direct',
    dateAdded: existingValues[6] || '',
    dealValue: Number(existingValues[7]) || 0,
    heatScore: (existingValues[8] as PipelineDeal['heatScore']) || 'warm',
    lastContact: existingValues[9] || '',
    nextAction: existingValues[10] || '',
    notes: existingValues[11] || '',
    phone: existingValues[12] || '',
    email: existingValues[13] || '',
    company: existingValues[14] || '',
    role: existingValues[15] || '',
    buyerType: existingValues[16] || '',
    goal: existingValues[17] || '',
    budget: existingValues[18] || '',
    propertyType: existingValues[19] || '',
    location: existingValues[20] || '',
    timeline: existingValues[21] || '',
    remarks: existingValues[22] || '',
    whatsapp: existingValues[23] || '',
  };

  const newDeal = { ...oldDeal, ...updates };
  const newRow = dealToRow(newDeal);

  await sheets.spreadsheets.values.update({
    spreadsheetId: sheetId,
    range: `${TAB_NAME}!A${rowIndex + 1}:X${rowIndex + 1}`,
    valueInputOption: 'USER_ENTERED',
    requestBody: {
      values: [newRow],
    },
  });
}

export async function deleteDealFromSheet(id: string) {
  const sheets = getSheetsClient();
  const res = await sheets.spreadsheets.values.get({
    spreadsheetId: sheetId,
    range: `${TAB_NAME}!A:A`,
  });
  
  const rows = res.data.values || [];
  const rowIndex = rows.findIndex(r => r[0] === id);
  if (rowIndex === -1) return;

  const metadata = await sheets.spreadsheets.get({ spreadsheetId: sheetId });
  const sheetProps = metadata.data.sheets?.find(s => s.properties?.title === TAB_NAME);
  const internalSheetId = sheetProps?.properties?.sheetId;
  
  if (internalSheetId === undefined) return;

  await sheets.spreadsheets.batchUpdate({
    spreadsheetId: sheetId,
    requestBody: {
      requests: [{
        deleteDimension: {
          range: {
            sheetId: internalSheetId,
            dimension: "ROWS",
            startIndex: rowIndex,
            endIndex: rowIndex + 1
          }
        }
      }]
    }
  });
}
