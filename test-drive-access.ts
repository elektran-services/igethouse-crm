import { google } from 'googleapis';
import * as dotenv from 'dotenv';
dotenv.config({ path: '.env.local' });

const clientEmail = process.env.GOOGLE_CLIENT_EMAIL;
const privateKey = process.env.GOOGLE_PRIVATE_KEY?.replace(/\\n/g, '\n');
const SHEET_ID = process.env.GOOGLE_SHEET_ID;

const authParams = { 
  credentials: { client_email: clientEmail, private_key: privateKey }, 
  scopes: [
    'https://www.googleapis.com/auth/spreadsheets',
    'https://www.googleapis.com/auth/drive.readonly'
  ] 
};
const auth = new google.auth.GoogleAuth(authParams);

async function run() {
  console.log('Testing Sheets API Access...');
  try {
    const sheets = google.sheets({ version: 'v4', auth });
    const res = await sheets.spreadsheets.get({ spreadsheetId: SHEET_ID! });
    console.log('✅ Sheets API Access: SUCCESS. Sheet Title:', res.data.properties?.title);
  } catch (err: any) {
    console.error('❌ Sheets API Access: FAILED.', err.message);
  }

  console.log('\nTesting Drive API Access...');
  try {
    const drive = google.drive({ version: 'v3', auth });
    const res = await drive.files.get({ fileId: SHEET_ID!, fields: 'name' });
    console.log('✅ Drive API Access: SUCCESS. File Name:', res.data.name);
  } catch (err: any) {
    console.error('❌ Drive API Access: FAILED.', err.message);
  }
}

run().catch(console.error);
