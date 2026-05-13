import { initializeApp, cert, getApps } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import * as dotenv from 'dotenv';
import * as fs from 'fs';

dotenv.config({ path: '.env.local' });

const projectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || process.env.FIREBASE_PROJECT_ID || 'igethouse-crm-196d6';
const clientEmail = process.env.FIREBASE_CLIENT_EMAIL || process.env.GOOGLE_CLIENT_EMAIL;
let privateKey = process.env.FIREBASE_PRIVATE_KEY || process.env.GOOGLE_PRIVATE_KEY;

if (privateKey) {
  privateKey = privateKey.replace(/\\n/g, '\n');
}

if (!getApps().length) {
    let credential;
    if (clientEmail && privateKey) {
        credential = cert({ projectId, clientEmail, privateKey });
    }
    initializeApp({ projectId, credential });
}

const auth = getAuth();

async function createUser() {
    const email = 'operations@iicocece.com';
    const password = 'operations';
    try {
        const userRecord = await auth.getUserByEmail(email);
        console.log(`User ${email} already provisioned. ID:`, userRecord.uid);
        // Grant editor status? we don't know the exact custom claims structure, assume setting role claim
        await auth.setCustomUserClaims(userRecord.uid, { role: 'editor' });
        console.log(`Granted editor access to ${email}`);
    } catch (error: any) {
        if (error.code === 'auth/user-not-found') {
            const userRecord = await auth.createUser({
                email,
                password,
            });
            console.log(`Created user ${email}. ID:`, userRecord.uid);
            await auth.setCustomUserClaims(userRecord.uid, { role: 'editor' });
            console.log(`Granted editor access to ${email}`);
        } else {
            console.error('Error creating user:', error);
        }
    }
}

createUser();
