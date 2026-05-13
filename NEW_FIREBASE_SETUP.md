# New Firebase Account Setup Guide

This guide will help you set up your **NEW Firebase project: `igethouse-crm-196d6`** from scratch.

## ✅ Already Completed

- ✅ Firebase Web App credentials added to `.env.local`
- ✅ Project ID updated throughout the codebase
- ✅ `.firebaserc` updated with new project ID
- ✅ Google Sheets integration REMOVED (all users use CRM app directly)

---

## 🚀 Required Setup Steps

### **Step 1: Enable Firebase Authentication**

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Select project: **igethouse-crm-196d6**
3. Click **Authentication** in the left sidebar
4. Click **Get Started**
5. Go to **Sign-in method** tab
6. Enable **Email/Password** provider:
   - Click on **Email/Password**
   - Toggle **Enable** to ON
   - Click **Save**

---

### **Step 2: Create Firestore Database**

1. In Firebase Console, click **Firestore Database**
2. Click **Create database**
3. Choose **Start in test mode** (easier for development - we'll secure it later)
4. Select location: **africa-south1** (or closest to you)
5. Click **Enable**

#### Add Firestore Security Rules (after testing):

Once you're ready to secure the database, go to **Rules** tab and paste:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Deals collection - authenticated users can read/write
    match /deals/{dealId} {
      allow read, write: if request.auth != null;
    }
    
    // Users collection - users can only read/write their own data
    match /users/{userId} {
      allow read: if request.auth != null;
      allow write: if request.auth != null && request.auth.uid == userId;
    }
    
    // Default: authenticated users can access
    match /{document=**} {
      allow read, write: if request.auth != null;
    }
  }
}
```

Click **Publish**

---

### **Step 3: Add Test Users to Firebase Authentication**

You need to manually create users in Firebase Auth for testing.

1. In Firebase Console → **Authentication** → **Users**
2. Click **Add user**
3. Create the admin user:
   - Email: `ayodeji@igethouse.com`
   - Password: `GODhelpUS`
   - Click **Add user**

4. Repeat for other users as needed:
   - `operations@iicocece.com` → Password: `operations`
   - `ceo@iicocece.com` → Password: `ceo`
   - etc.

---

## 🧪 Testing the Setup

### 1. Restart the development server:

```bash
npm run dev
```

### 2. Try to log in:

- Navigate to http://localhost:3000
- Email: `ayodeji@igethouse.com`
- Password: `GODhelpUS`

### 3. Check for errors:

Open browser DevTools (F12) → Console tab to see any Firebase errors.

Common errors:
- **"Firebase config is missing..."** → Check `.env.local` values
- **"User not found"** → User doesn't exist in Firebase Auth (see Step 3)
- **"Missing or insufficient permissions"** → Firestore not created or wrong security rules (see Step 2)

---

## 📋 Checklist

Before your app works, ensure:

- [ ] Firebase Authentication is enabled with Email/Password provider
- [ ] Firestore database is created in **Test mode**
- [ ] At least one test user created in Firebase Authentication  
- [ ] Dev server restarted after `.env.local` changes
- [ ] Browser refreshed after server restart

---

## 🔒 Security Notes

**CRITICAL:**
- ✅ `.env.local` is in `.gitignore` - never commit it!
- ✅ Start in Test mode for development, add security rules for production
- ✅ Never share your Firebase credentials publicly

---

## 📞 Need Help?

**Common Issues:**

1. **"Invalid email or password"**
   - Make sure the user exists in Firebase Auth
   - Check that you're using the correct password

2. **"Missing or insufficient permissions"**
   - Make sure Firestore database is created
   - Use **Test mode** initially (allows all authenticated read/write)
   - Check that the user is logged in

3. **Firestore permission denied in production**
   - Update Firestore security rules (see Step 2)
   - Make sure the user is authenticated

---

## 🎉 Success!

Once all steps are completed and you can log in successfully, your Firebase CRM setup is complete!

All data is stored in **Firestore only** - no Google Sheets integration needed.
