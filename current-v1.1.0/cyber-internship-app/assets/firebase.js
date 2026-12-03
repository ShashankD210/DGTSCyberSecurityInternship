// Firebase configuration for DGTSCyberSecurityInternship
// Replace with your Firebase project config
const FIREBASE_CONFIG = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_PROJECT.firebaseapp.com",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_PROJECT.appspot.com",
  messagingSenderId: "YOUR_SENDER_ID",
  appId: "YOUR_APP_ID"
};

// Initialize Firebase
let firebaseApp = null;
let db = null;
let auth = null;
let firebaseEnabled = false;

async function initFirebase() {
  if (firebaseEnabled) return true;
  
  try {
    // Dynamic import Firebase SDKs
    const { initializeApp } = await import('https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js');
    const { getFirestore, connectFirestoreEmulator } = await import('https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js');
    const { getAuth, connectAuthEmulator, signInAnonymously, onAuthStateChanged } = await import('https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js');
    
    firebaseApp = initializeApp(FIREBASE_CONFIG);
    db = getFirestore(firebaseApp);
    auth = getAuth(firebaseApp);
    
    // Sign in anonymously for public access
    await signInAnonymously(auth);
    
    firebaseEnabled = true;
    console.log('Firebase initialized successfully');
    return true;
  } catch (error) {
    console.warn('Firebase initialization failed, using localStorage only:', error.message);
    firebaseEnabled = false;
    return false;
  }
}

// Cloud sync functions
async function syncToCloud(userId, data) {
  if (!firebaseEnabled || !db) return { ok: false, error: 'Firebase not available' };
  
  try {
    const { doc, setDoc, serverTimestamp } = await import('https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js');
    const userDoc = doc(db, 'users', userId);
    await setDoc(userDoc, {
      data: data,
      updatedAt: serverTimestamp(),
      version: 1
    }, { merge: true });
    return { ok: true };
  } catch (error) {
    console.error('Cloud sync failed:', error);
    return { ok: false, error: error.message };
  }
}

async function loadFromCloud(userId) {
  if (!firebaseEnabled || !db) return { ok: false, error: 'Firebase not available' };
  
  try {
    const { doc, getDoc } = await import('https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js');
    const userDoc = doc(db, 'users', userId);
    const snapshot = await getDoc(userDoc);
    
    if (snapshot.exists()) {
      return { ok: true, data: snapshot.data().data };
    }
    return { ok: false, error: 'No cloud data found' };
  } catch (error) {
    console.error('Cloud load failed:', error);
    return { ok: false, error: error.message };
  }
}

// Hybrid storage: localStorage + optional cloud sync
const STORAGE_KEYS = {
  auth: 'cyberint.auth.v1',
  users: 'cyberint.users.v1',
  session: 'cyberint.session.v1',
  app: 'cyberint.v1',
  theme: 'cyberint.v1.theme'
};

function getLocal(key) {
  try {
    return JSON.parse(localStorage.getItem(key)) || null;
  } catch {
    return null;
  }
}

function setLocal(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

// Export for use in app
window.FirebaseDB = {
  init: initFirebase,
  sync: syncToCloud,
  load: loadFromCloud,
  isEnabled: () => firebaseEnabled,
  getLocal,
  setLocal,
  keys: STORAGE_KEYS
};

// Auto-initialize if config is present
if (typeof window !== 'undefined') {
  // Check if config has been customized (not using placeholder values)
  if (FIREBASE_CONFIG.apiKey !== "YOUR_API_KEY") {
    document.addEventListener('DOMContentLoaded', () => {
      initFirebase();
    });
  }
}

export { initFirebase, syncToCloud, loadFromCloud, firebaseEnabled, getLocal, setLocal, STORAGE_KEYS };