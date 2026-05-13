import * as admin from 'firebase-admin';

if (!admin.apps.length) {
    const serviceAccountEmail = process.env.GOOGLE_CLIENT_EMAIL;
    const projectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || 'igethouse-crm-196d6';
    let privateKey = process.env.GOOGLE_PRIVATE_KEY;
    
    if (privateKey) {
        privateKey = privateKey.replace(/\\n/g, '\n');
    }

    if (serviceAccountEmail && privateKey && projectId) {
        admin.initializeApp({
            credential: admin.credential.cert({
                projectId: projectId,
                clientEmail: serviceAccountEmail,
                privateKey: privateKey,
            }),
        });
        console.log('Firebase admin initialized with project:', projectId);
    } else {
        console.warn('⚠️  Firebase Admin SDK not initialized - service account credentials missing.');
        console.warn('   App will work without Google Sheets sync and admin scripts.');
        console.warn('   Regular user features (auth, dashboard, Firestore) will work normally.');
    }
}

export const adminDb = admin.apps.length ? admin.firestore() : null;
