// Firebase Configuration & Service Initializer
import { initializeApp } from 'firebase/app';
import { 
  getAuth, 
  signInWithPopup, 
  GoogleAuthProvider, 
  signOut as firebaseSignOut,
  onAuthStateChanged,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  updateProfile,
  sendPasswordResetEmail
} from 'firebase/auth';
import { 
  getFirestore, 
  doc, 
  getDoc, 
  setDoc,
  serverTimestamp 
} from 'firebase/firestore';

// Environment variables with fallback (safe in both Vite and Node.js environments)
const env = (typeof import.meta !== 'undefined' && import.meta?.env) ? import.meta.env : (typeof process !== 'undefined' ? process.env : {});

const firebaseConfig = {
  apiKey: env.VITE_FIREBASE_API_KEY || "AIzaSyDummyKeyForInitialBuildOnly12345",
  authDomain: env.VITE_FIREBASE_AUTH_DOMAIN || "cishya-ielts-prep.firebaseapp.com",
  projectId: env.VITE_FIREBASE_PROJECT_ID || "cishya-ielts-prep",
  storageBucket: env.VITE_FIREBASE_STORAGE_BUCKET || "cishya-ielts-prep.appspot.com",
  messagingSenderId: env.VITE_FIREBASE_MESSAGING_SENDER_ID || "109876543210",
  appId: env.VITE_FIREBASE_APP_ID || "1:109876543210:web:abcdef123456"
};

let app;
let auth;
let db;
let googleProvider;

try {
  app = initializeApp(firebaseConfig);
  auth = getAuth(app);
  db = getFirestore(app);
  googleProvider = new GoogleAuthProvider();
  googleProvider.setCustomParameters({ prompt: 'select_account' });
} catch (error) {
  console.warn("Firebase initialization notice:", error);
}

// Check if a real Firebase API key has been configured (not default placeholder)
export const isFirebaseConfigured = Boolean(
  env.VITE_FIREBASE_API_KEY && 
  env.VITE_FIREBASE_API_KEY !== "AIzaSyDummyKeyForInitialBuildOnly12345" &&
  !env.VITE_FIREBASE_API_KEY.includes("Dummy") &&
  !env.VITE_FIREBASE_API_KEY.includes("YourFirebaseWebApiKey") &&
  !env.VITE_FIREBASE_API_KEY.includes("placeholder")
);

export { auth, db, googleProvider };

/**
 * Format Firebase Auth errors into friendly, actionable human-readable messages.
 */
export function formatAuthError(err) {
  if (!err) return 'An unexpected error occurred during authentication.';
  const code = err.code || '';
  const message = String(err.message || (typeof err === 'string' ? err : ''));

  // Detect unconfigured or invalid Firebase API key
  if (
    code === 'auth/api-key-not-valid' ||
    code === 'auth/invalid-api-key' ||
    message.includes('auth/api-key-not-valid') ||
    message.includes('invalid-api-key') ||
    message.includes('api-key-not-valid') ||
    (message.toLowerCase().includes('api key') && message.toLowerCase().includes('valid'))
  ) {
    return 'Firebase API key is not configured or invalid. Please check your .env configuration, or click "Continue as Guest" below to start practicing immediately.';
  }

  // Detect other Firebase project configuration issues
  if (code === 'auth/configuration-not-found') {
    return 'Firebase project configuration was not found. Please verify your Firebase project setup or continue as Guest.';
  }
  if (code === 'auth/operation-not-allowed') {
    return 'This sign-in provider is not enabled in your Firebase console. Please enable it under Authentication > Sign-in method, or continue as Guest.';
  }
  if (code === 'auth/unauthorized-domain') {
    return 'This web domain is not authorized in your Firebase console. Add it under Authentication > Settings > Authorized domains, or continue as Guest.';
  }

  switch (code) {
    case 'auth/invalid-email':
      return 'The email address is invalid.';
    case 'auth/user-disabled':
      return 'This account has been disabled.';
    case 'auth/user-not-found':
      return 'No account found with this email. Please register first.';
    case 'auth/wrong-password':
    case 'auth/invalid-credential':
      return 'Incorrect email or password.';
    case 'auth/email-already-in-use':
      return 'An account with this email address already exists. Please sign in instead.';
    case 'auth/weak-password':
      return 'Password should be at least 6 characters.';
    case 'auth/popup-closed-by-user':
      return 'Google sign-in popup was closed before completion.';
    case 'auth/popup-blocked':
      return 'Google sign-in popup was blocked by your browser. Please allow popups for this site.';
    case 'auth/cancelled-popup-request':
      return 'Sign-in was cancelled due to a newer request.';
    case 'auth/network-request-failed':
      return 'Network connection error. Please check your internet connection.';
    case 'auth/too-many-requests':
      return 'Access temporarily blocked due to many failed attempts. Try again later or reset password.';
    default:
      return err.message || 'Authentication failed. Please verify your credentials.';
  }
}

/**
 * Clean legacy stored profile: removes any saved passwords from localStorage.
 * Treats local storage as untrusted preferences, never a verified session.
 */
export function cleanLegacyStoredProfile() {
  try {
    const raw = localStorage.getItem('cishya_auth_user');
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === 'object') {
      let modified = false;
      if ('password' in parsed) {
        delete parsed.password;
        modified = true;
      }
      if (modified) {
        localStorage.setItem('cishya_auth_user', JSON.stringify(parsed));
      }
      return parsed;
    }
  } catch {
    localStorage.removeItem('cishya_auth_user');
  }
  return null;
}

/**
 * Genuine Registration with Email & Password
 */
export async function registerWithEmail(email, password, displayName = '') {
  if (!isFirebaseConfigured) {
    const err = new Error("Firebase Web API key is not configured in .env. Click 'Continue as Guest' below for instant access, or configure your Firebase credentials.");
    err.code = "auth/api-key-not-valid";
    throw err;
  }
  if (!auth) throw new Error("Firebase auth is not initialized.");
  const cleanEmail = (email || '').trim();
  if (!cleanEmail || !password) {
    throw new Error("Email and password are required.");
  }
  if (password.length < 6) {
    throw new Error("Password must be at least 6 characters.");
  }

  const userCredential = await createUserWithEmailAndPassword(auth, cleanEmail, password);
  const user = userCredential.user;

  if (displayName) {
    try {
      await updateProfile(user, { displayName });
    } catch (e) {
      console.warn("Failed to set displayName on new user:", e);
    }
  }

  const profile = await syncUserProfileFromFirestore(user, { nickname: displayName || cleanEmail.split('@')[0] });
  return profile;
}

/**
 * Genuine Sign In with Email & Password
 */
export async function loginWithEmail(email, password) {
  if (!isFirebaseConfigured) {
    const err = new Error("Firebase Web API key is not configured in .env. Click 'Continue as Guest' below for instant access, or configure your Firebase credentials.");
    err.code = "auth/api-key-not-valid";
    throw err;
  }
  if (!auth) throw new Error("Firebase auth is not initialized.");
  const cleanEmail = (email || '').trim();
  if (!cleanEmail || !password) {
    throw new Error("Email and password are required.");
  }

  const userCredential = await signInWithEmailAndPassword(auth, cleanEmail, password);
  const user = userCredential.user;
  const profile = await syncUserProfileFromFirestore(user);
  return profile;
}

/**
 * Genuine Sign In with Google Provider
 */
export async function signInWithGoogle() {
  if (!isFirebaseConfigured) {
    const err = new Error("Firebase Web API key is not configured in .env. Click 'Continue as Guest' below for instant access, or configure your Firebase credentials.");
    err.code = "auth/api-key-not-valid";
    throw err;
  }
  if (!auth) throw new Error("Firebase auth is not initialized.");
  const result = await signInWithPopup(auth, googleProvider);
  const user = result.user;
  const userProfile = await syncUserProfileFromFirestore(user);
  return userProfile;
}

/**
 * Send Password Reset Email
 */
export async function resetPassword(email) {
  if (!isFirebaseConfigured) {
    const err = new Error("Firebase Web API key is not configured in .env. Click 'Continue as Guest' below for instant access, or configure your Firebase credentials.");
    err.code = "auth/api-key-not-valid";
    throw err;
  }
  if (!auth) throw new Error("Firebase auth is not initialized.");
  const cleanEmail = (email || '').trim();
  if (!cleanEmail) throw new Error("Please enter your email address.");
  await sendPasswordResetEmail(auth, cleanEmail);
}

/**
 * Sign Out from Firebase and clear cached auth
 */
export async function logoutUser() {
  if (!auth) return;
  await firebaseSignOut(auth);
  localStorage.removeItem('cishya_auth_user');
}

/**
 * Retrieve verified Firebase ID token for API calls
 */
export async function getAuthIdToken(forceRefresh = false) {
  if (!auth || !auth.currentUser) return null;
  try {
    return await auth.currentUser.getIdToken(forceRefresh);
  } catch (err) {
    console.warn("Failed to get Firebase ID token:", err);
    return null;
  }
}

/**
 * Subscribe to Firebase Auth state changes
 */
export function subscribeToAuthState(callback) {
  if (!auth) return () => {};
  return onAuthStateChanged(auth, callback);
}

/**
 * Sync user profile and stats from Cloud Firestore under doc(`users/${uid}`).
 * NEVER stores or retrieves passwords.
 */
export async function syncUserProfileFromFirestore(firebaseUser, overrides = {}) {
  if (!firebaseUser?.uid) return null;

  const defaultProfile = {
    uid: firebaseUser.uid,
    name: overrides.name || firebaseUser.displayName || 'Cishya Candidate',
    email: firebaseUser.email || '',
    avatar: firebaseUser.photoURL || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    nickname: overrides.nickname || firebaseUser.displayName?.split(' ')[0] || firebaseUser.email?.split('@')[0] || 'Cishya',
    examDate: null,
    targetScore: '7.5',
    weakPoints: ['Lexical Diversity (Topic Idioms)', 'Grammatical Complexity (Conditionals)'],
    authMethod: firebaseUser.providerData?.[0]?.providerId === 'google.com' ? 'google' : 'email',
  };

  if (!db) return defaultProfile;

  const userDocRef = doc(db, 'users', firebaseUser.uid);
  try {
    const docSnap = await getDoc(userDocRef);
    if (docSnap.exists()) {
      const data = docSnap.data();
      // Ensure password never exists in loaded profile
      delete data.password;
      return { ...defaultProfile, ...data, uid: firebaseUser.uid };
    } else {
      const initialData = {
        ...defaultProfile,
        createdAt: serverTimestamp(),
        lastLogin: serverTimestamp(),
      };
      await setDoc(userDocRef, initialData, { merge: true });
      return initialData;
    }
  } catch (err) {
    console.warn("Firestore fetch error, using local fallback profile:", err);
    return defaultProfile;
  }
}

/**
 * Retrieve verified subscription entitlement from backend or Firestore.
 * Network failure does NOT overwrite a subscriber's plan with 'free'.
 */
export async function getUserEntitlement(uid) {
  if (!uid || uid.startsWith('guest_')) {
    return { plan: 'free', status: 'active', source: 'default_free' };
  }

  // 1. First attempt authoritative backend verification
  try {
    const token = await getAuthIdToken();
    const headers = token ? { Authorization: `Bearer ${token}` } : {};
    const res = await fetch('/api/billing/entitlements', { headers, signal: AbortSignal.timeout(4000) });
    if (res.ok) {
      const data = await res.json();
      return {
        plan: data.plan || 'free',
        status: data.status || 'active',
        limits: data.limits,
        usage: data.usage,
        remaining: data.remaining,
        resetDate: data.resetDate,
        isLifetimeMock: data.isLifetimeMock,
        source: 'backend_verified',
      };
    }
  } catch (backendErr) {
    // Network or server timeout: continue to Firestore check
  }

  // 2. Fallback check from Firestore `entitlements/{uid}`
  if (db) {
    try {
      const entRef = doc(db, 'entitlements', uid);
      const snap = await getDoc(entRef);
      if (snap.exists()) {
        const data = snap.data();
        return {
          plan: data.plan || 'free',
          status: data.status || 'active',
          expiresAt: data.expiresAt || null,
          source: 'firestore_verified'
        };
      }
      return { plan: 'free', status: 'active', source: 'firestore_verified_free' };
    } catch (err) {
      console.warn("Entitlement network fetch failed:", err.message);
      return { plan: null, status: 'unknown', error: true, source: 'network_error' };
    }
  }

  return { plan: 'free', status: 'active', source: 'default_free' };
}

/**
 * Save updated user profile & settings to Firestore `users/{uid}`.
 * NEVER stores passwords or plan entitlements in user profile!
 */
export async function saveUserProfileToFirestore(uid, profileData) {
  if (!db || !uid || uid.startsWith('guest_')) return;
  try {
    const sanitized = { ...profileData };
    // Security: never store password or client-claimed plan in profile doc
    delete sanitized.password;
    delete sanitized.plan;

    const userDocRef = doc(db, 'users', uid);
    await setDoc(userDocRef, { ...sanitized, updatedAt: serverTimestamp() }, { merge: true });
  } catch (err) {
    console.warn("Failed to persist user profile to Firestore:", err);
  }
}

/**
 * Save user progress & practice stats to Firestore under doc(`users/${uid}/progress/stats`)
 */
export async function saveUserProgressToFirestore(uid, stats, notes = []) {
  if (!db || !uid || uid.startsWith('guest_')) return;
  try {
    const statsDocRef = doc(db, 'users', uid, 'progress', 'stats');
    await setDoc(statsDocRef, {
      ...stats,
      notesCount: notes.length,
      updatedAt: serverTimestamp()
    }, { merge: true });

    // Also store golden notes
    const notesDocRef = doc(db, 'users', uid, 'data', 'notes');
    await setDoc(notesDocRef, { notes, updatedAt: serverTimestamp() }, { merge: true });
  } catch (err) {
    console.warn("Failed to persist user progress to Firestore:", err);
  }
}

/**
 * Retrieve user progress & practice stats from Firestore
 */
export async function getUserProgressFromFirestore(uid) {
  if (!db || !uid || uid.startsWith('guest_')) return null;
  try {
    const statsDocRef = doc(db, 'users', uid, 'progress', 'stats');
    const docSnap = await getDoc(statsDocRef);
    if (docSnap.exists()) {
      return docSnap.data();
    }
  } catch (err) {
    console.warn("Failed to load user progress from Firestore:", err);
  }
  return null;
}
