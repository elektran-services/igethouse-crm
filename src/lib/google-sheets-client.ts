/**
 * Client-side Google Sheets operations.
 * Uses the Google Sheets REST API v4 directly from the browser
 * with a service account JWT token.
 */
import type { PipelineDeal } from './data';

const SHEET_ID = process.env.NEXT_PUBLIC_GOOGLE_SHEET_ID || '';
const CLIENT_EMAIL = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_EMAIL || '';
const PRIVATE_KEY_B64 = process.env.NEXT_PUBLIC_GOOGLE_PRIVATE_KEY_B64 || '';
const TAB_NAME = 'Deals';
const SCOPES = 'https://www.googleapis.com/auth/spreadsheets';
const TOKEN_ENDPOINT = 'https://oauth2.googleapis.com/token';

// ─── JWT & Token helpers ───────────────────────────────────

function base64url(input: string): string {
  return btoa(input).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function base64urlFromBuffer(buf: ArrayBuffer): string {
  const bytes = new Uint8Array(buf);
  let binary = '';
  for (const b of bytes) binary += String.fromCharCode(b);
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

/** Strip PEM header/footer and decode a PKCS#8 private key into an ArrayBuffer */
function pemToArrayBuffer(pem: string): ArrayBuffer {
  const lines = pem
    .replace(/-----BEGIN PRIVATE KEY-----/, '')
    .replace(/-----END PRIVATE KEY-----/, '')
    .replace(/\s/g, '');
  const raw = atob(lines);
  const buf = new Uint8Array(raw.length);
  for (let i = 0; i < raw.length; i++) buf[i] = raw.charCodeAt(i);
  return buf.buffer;
}

async function signJwt(header: object, payload: object, privateKeyPem: string): Promise<string> {
  const headerB64 = base64url(JSON.stringify(header));
  const payloadB64 = base64url(JSON.stringify(payload));
  const signingInput = `${headerB64}.${payloadB64}`;

  const keyData = pemToArrayBuffer(privateKeyPem);
  const cryptoKey = await crypto.subtle.importKey(
    'pkcs8',
    keyData,
    { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' },
    false,
    ['sign']
  );

  const signature = await crypto.subtle.sign(
    'RSASSA-PKCS1-v1_5',
    cryptoKey,
    new TextEncoder().encode(signingInput)
  );

  return `${signingInput}.${base64urlFromBuffer(signature)}`;
}

let cachedToken: { token: string; expiresAt: number } | null = null;

async function getAccessToken(): Promise<string> {
  if (cachedToken && Date.now() < cachedToken.expiresAt - 60_000) {
    return cachedToken.token;
  }

  // Decode the private key from base64
  let privateKey = '';
  if (PRIVATE_KEY_B64) {
    privateKey = atob(PRIVATE_KEY_B64);
  }

  if (!privateKey || !CLIENT_EMAIL) {
    throw new Error('Google Sheets credentials not configured');
  }

  const now = Math.floor(Date.now() / 1000);
  const header = { alg: 'RS256', typ: 'JWT' };
  const payload = {
    iss: CLIENT_EMAIL,
    scope: SCOPES,
    aud: TOKEN_ENDPOINT,
    iat: now,
    exp: now + 3600,
  };

  const jwt = await signJwt(header, payload, privateKey);

  const res = await fetch(TOKEN_ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: `grant_type=urn:ietf:params:oauth:grant-type:jwt-bearer&assertion=${jwt}`,
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Token exchange failed: ${errText}`);
  }

  const data = await res.json();
  cachedToken = {
    token: data.access_token,
    expiresAt: Date.now() + (data.expires_in || 3600) * 1000,
  };
  return cachedToken.token;
}

// ─── Sheets REST API helpers ──────────────────────────────

const BASE_URL = `https://sheets.googleapis.com/v4/spreadsheets/${SHEET_ID}`;

async function sheetsGet(range: string) {
  const token = await getAccessToken();
  const url = `${BASE_URL}/values/${encodeURIComponent(range)}`;
  const res = await fetch(url, { headers: { Authorization: `Bearer ${token}` } });
  if (!res.ok) throw new Error(`Sheets GET ${range}: ${res.status} ${await res.text()}`);
  return res.json();
}

async function sheetsAppend(range: string, values: string[][]) {
  const token = await getAccessToken();
  const url = `${BASE_URL}/values/${encodeURIComponent(range)}:append?valueInputOption=USER_ENTERED&insertDataOption=INSERT_ROWS`;
  const res = await fetch(url, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ values }),
  });
  if (!res.ok) throw new Error(`Sheets APPEND: ${res.status} ${await res.text()}`);
  return res.json();
}

async function sheetsUpdate(range: string, values: string[][]) {
  const token = await getAccessToken();
  const url = `${BASE_URL}/values/${encodeURIComponent(range)}?valueInputOption=USER_ENTERED`;
  const res = await fetch(url, {
    method: 'PUT',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ values }),
  });
  if (!res.ok) throw new Error(`Sheets UPDATE: ${res.status} ${await res.text()}`);
  return res.json();
}

async function sheetsBatchUpdate(requests: object[]) {
  const token = await getAccessToken();
  const url = `${BASE_URL}:batchUpdate`;
  const res = await fetch(url, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ requests }),
  });
  if (!res.ok) throw new Error(`Sheets BATCH_UPDATE: ${res.status} ${await res.text()}`);
  return res.json();
}

async function sheetsMetadata() {
  const token = await getAccessToken();
  const res = await fetch(BASE_URL, { headers: { Authorization: `Bearer ${token}` } });
  if (!res.ok) throw new Error(`Sheets METADATA: ${res.status} ${await res.text()}`);
  return res.json();
}

// ─── Deal CRUD (mirrors the old server module) ───────────

function generateId(): string {
  return `D${String(Date.now()).slice(-8)}`;
}

export async function getDealsFromSheet(): Promise<PipelineDeal[]> {
  const data = await sheetsGet(`${TAB_NAME}!A2:X`);
  const rows: string[][] = data.values || [];

  return rows.map((row) => ({
    id: row[0] || generateId(),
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
  if (!deal.id) deal.id = generateId();
  await sheetsAppend(`${TAB_NAME}!A:X`, [dealToRow(deal)]);
}

export async function updateDealInSheet(id: string, updates: Partial<PipelineDeal>) {
  const idData = await sheetsGet(`${TAB_NAME}!A:A`);
  const rows: string[][] = idData.values || [];
  const rowIndex = rows.findIndex(r => r[0] === id);
  if (rowIndex === -1) throw new Error('Deal not found in sheet');

  // Fetch existing row
  const existingData = await sheetsGet(`${TAB_NAME}!A${rowIndex + 1}:X${rowIndex + 1}`);
  const existingValues: string[] = (existingData.values?.[0]) || Array(24).fill('');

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
  await sheetsUpdate(`${TAB_NAME}!A${rowIndex + 1}:X${rowIndex + 1}`, [dealToRow(newDeal)]);
}

export async function deleteDealFromSheet(id: string) {
  const idData = await sheetsGet(`${TAB_NAME}!A:A`);
  const rows: string[][] = idData.values || [];
  const rowIndex = rows.findIndex(r => r[0] === id);
  if (rowIndex === -1) return;

  const metadata = await sheetsMetadata();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const sheetProps = metadata.sheets?.find((s: any) => s.properties?.title === TAB_NAME);
  const internalSheetId = sheetProps?.properties?.sheetId;
  if (internalSheetId === undefined) return;

  await sheetsBatchUpdate([{
    deleteDimension: {
      range: {
        sheetId: internalSheetId,
        dimension: 'ROWS',
        startIndex: rowIndex,
        endIndex: rowIndex + 1,
      },
    },
  }]);
}
