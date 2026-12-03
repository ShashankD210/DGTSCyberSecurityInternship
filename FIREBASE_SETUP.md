# Firebase Setup Guide for DGTSCyberSecurityInternship

## Why Firebase?

- **Zero-cost**: Generous free tier (1GB storage, 50K reads/day, 20K writes/day)
- **Static-site friendly**: Client SDK works directly from browser
- **Real-time sync**: Progress syncs across devices automatically
- **Authentication**: Built-in auth (email/password, anonymous, OAuth)
- **Security**: Firestore security rules protect user data

## Quick Setup (5 minutes)

### 1. Create Firebase Project

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Click **Add project** → Enter name: `dgts-cyber-internship`
3. Disable Google Analytics (optional)
4. Click **Create project**

### 2. Enable Firestore Database

1. In left sidebar: **Build → Firestore Database**
2. Click **Create database**
3. Start in **test mode** (we'll add rules later)
4. Choose location (closest to your users)

### 3. Enable Authentication

1. In left sidebar: **Build → Authentication**
2. Click **Get started**
3. **Sign-in method** tab → Enable **Email/Password**
4. (Optional) Enable **Anonymous** for guest access

### 4. Get Config

1. Project settings (gear icon) → **General**
2. Scroll to **Your apps** → Click **Web** (</>) icon
3. App nickname: `dgts-cyber-web`
4. **Register app**
4. Copy the `firebaseConfig` object

### 5. Update Configuration

Edit `current-v1.1.0/cyber-internship-app/assets/firebase.js`:

```javascript
const FIREBASE_CONFIG = {
  apiKey: "YOUR_ACTUAL_API_KEY",
  authDomain: "YOUR_PROJECT.firebaseapp.com",
  projectId: "YOUR_ACTUAL_PROJECT_ID",
  storageBucket: "YOUR_PROJECT.appspot.com",
  messagingSenderId: "YOUR_SENDER_ID",
  appId: "YOUR_APP_ID"
};
```

### 6. Deploy Security Rules (Important!)

In Firestore → **Rules** tab, replace with:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Users can only access their own data
    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
      // Allow anonymous users to create their own document
      allow create: if request.auth != null;
    }
  }
}
```

Click **Publish**.

## How It Works

### Hybrid Storage (localStorage + Cloud)

- **Primary**: localStorage (instant, offline-capable)
- **Secondary**: Firestore (cross-device sync, backup)
- **Sync**: Debounced 5-second delay after changes
- **Fallback**: Works fully offline if Firebase unavailable

### Data Structure in Firestore

```
users/{uid}/
  ├── data: {           // User credentials (from auth.js)
  │     users: {...}
  │   }
  ├── progress: {       // App progress (from app.js)
  │     pace: {...}
  │     m: {...}        // Module status
  │     kc: {...}       // Knowledge checks
  │     fin: {...}      // Final assessment
  │     port: {...}     // Portfolio
  │     ... (all S object)
  │   }
  ├── updatedAt: timestamp
  └── version: 1
```

## Testing

1. Open app locally: `python3 -m http.server 8080`
2. Login with `admin`/`admin123`
3. Complete a module
4. Check Firebase Console → Firestore → Data
4. Open on another device/browser → login → progress synced!

## Free Tier Limits

| Resource | Limit |
|----------|-------|
| Storage | 1 GB |
| Reads/day | 50,000 |
| Writes/day | 20,000 |
| Deletes/day | 20,000 |
| Bandwidth/month | 10 GB |

**Estimated usage per user**: ~50 reads/day, ~20 writes/day
**Supports**: 1,000+ active users on free tier

## Alternatives (Also Zero-Cost)

| Platform | Free Tier | Best For |
|----------|-----------|----------|
| **Supabase** | 500MB PostgreSQL, 2GB bandwidth | Relational data, SQL queries |
| **MongoDB Atlas** | 512MB (M0 cluster) | Document storage |
| **PlanetScale** | 1 DB, 5GB storage | MySQL compatibility |
| **Turso** | 9 DBs, 1GB total | SQLite, edge replication |

## Troubleshooting

### "Firebase not available" in console
- Check `firebase.js` config has real values (not placeholders)
- Check browser console for CORS errors
- Verify Firestore is created in Firebase Console

### Sync not working
- Check Firestore rules allow read/write for authenticated users
- Verify user is signed in (check Auth tab in Firebase Console)
- Check browser console for error messages

### Data not persisting
- localStorage is primary - check browser dev tools → Application → Local Storage
- Cloud sync is backup - runs 5s after changes

## Security Notes

- Never commit real Firebase config to public repos
- Use environment variables for production
- Firestore rules enforce user isolation
- Consider enabling App Check for production

## Migration from localStorage Only

If users have existing localStorage data:
1. Login on new device with Firebase configured
2. Data automatically syncs to cloud
3. Other devices will load from cloud on next login