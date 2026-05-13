# Environment Setup Guide

This guide will help you set up all the necessary environment variables for the production application.

## Current Status

✅ **Server-side credentials** (Google Sheets & Firebase Admin) are already configured in `.env.local`  
⚠️ **Firebase Web App credentials** need to be obtained from Firebase Console

---

## Step 1: Get Firebase Web App Credentials

You need to get the Firebase client-side configuration from your Firebase project.

### Instructions:

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Select your project: **`igethouse-crm`**
3. Click on the **Settings icon** (⚙️) next to "Project Overview" → **Project settings**
4. Scroll down to **"Your apps"** section
5. If you see a **Web app** already registered:
   - Click on the app to expand it
   - You'll see the Firebase configuration object
6. If you **don't have a Web app** yet:
   - Click **"Add app"** → Choose **Web** (</>) icon
   - Give it a name (e.g., "iGetHouse CRM Dashboard")
   - **Don't** check "Also set up Firebase Hosting"
   - Click **"Register app"**
   - You'll see the configuration object

### Configuration Example:

You'll see something like this:

```javascript
const firebaseConfig = {
  apiKey: "AIzaSyXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX",
  authDomain: "igethouse-crm.firebaseapp.com",
  projectId: "igethouse-crm",
  storageBucket: "igethouse-crm.appspot.com",
  messagingSenderId: "123456789012",
  appId: "1:123456789012:web:abcdef1234567890"
};
```

---

## Step 2: Update `.env.local`

Open `.env.local` and replace the placeholder values:

```env
# Firebase Client Configuration - UPDATE THESE VALUES
NEXT_PUBLIC_FIREBASE_API_KEY=AIzaSyXXXXXXXXXXXX  # Replace with your apiKey
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=igethouse-crm.firebaseapp.com  # Should match your project
NEXT_PUBLIC_FIREBASE_PROJECT_ID=igethouse-crm  # Should match your project
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=igethouse-crm.appspot.com  # Should match your project
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=123456789012  # Replace with your messagingSenderId
NEXT_PUBLIC_FIREBASE_APP_ID=1:123456789012:web:abcdef1234567890  # Replace with your appId
```

> **Note:** The server-side credentials (Google Sheets & Firebase Admin) are already configured. DO NOT CHANGE THEM unless you have new credentials.

---

## Step 3: Verify the Setup

After updating `.env.local`, verify everything is working:

```bash
npm run dev
```

Navigate to http://localhost:3000 and try to log in. If you see any Firebase configuration errors, double-check your credentials.

---

## Step 4: Production Build

Once everything is working in development, build for production:

```bash
npm run build
npm start
```

---

## Security Notes

⚠️ **IMPORTANT:**
- `.env.local` is already in `.gitignore` and should **NEVER** be committed to Git
- `NEXT_PUBLIC_*` variables are exposed to the browser (client-side)
- Variables without `NEXT_PUBLIC_` prefix are server-side only
- Never share your `GOOGLE_PRIVATE_KEY` or commit it to version control

---

## Troubleshooting

### Error: "Firebase config is missing NEXT_PUBLIC_FIREBASE_PROJECT_ID"
- Check that you've updated `.env.local` with the correct values
- Restart the dev server after changing environment variables

### Error: "Firebase Admin couldn't be initialized"
- The Google service account credentials might be incorrect
- Verify `GOOGLE_CLIENT_EMAIL` and `GOOGLE_PRIVATE_KEY` in `.env.local`

### Authentication not working
- Double-check all Firebase config values
- Ensure the Firebase project has Authentication enabled
- Verify that Email/Password sign-in method is enabled in Firebase Console

---

## Environment Variables Reference

| Variable | Type | Description |
|----------|------|-------------|
| `NEXT_PUBLIC_FIREBASE_API_KEY` | Client | Firebase Web API Key |
| `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN` | Client | Firebase Auth Domain |
| `NEXT_PUBLIC_FIREBASE_PROJECT_ID` | Client | Firebase Project ID |
| `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET` | Client | Firebase Storage Bucket |
| `NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID` | Client | Firebase Messaging Sender ID |
| `NEXT_PUBLIC_FIREBASE_APP_ID` | Client | Firebase App ID |
| `GOOGLE_SHEET_ID` | Server | Google Sheets Document ID |
| `GOOGLE_CLIENT_EMAIL` | Server | Service Account Email |
| `GOOGLE_PRIVATE_KEY` | Server | Service Account Private Key |
