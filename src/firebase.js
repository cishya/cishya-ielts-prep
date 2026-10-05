// Firebase Configuration & Service Initializer
import { initializeApp } from 'firebase/app';
import { 
  getAuth, 
  signInWithPopup, 
  GoogleAuthProvider, 
  signOut as firebaseSignOut,
  onAuthStateChanged
} from 'firebase/auth';
import { 
  getFirestore, 
  doc, 
  getDoc, 
  setDoc,
  serverTimestamp 
} from 'firebase/firestore';

// Environment variables or fallback default project config
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || "AIzaSyDummyKeyForInitialBuildOnly12345",
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || "cishya-ielts-prep.firebaseapp.com",
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || "cishya-ielts-prep",
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || "cishya-ielts-prep.appspot.com",
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || "109876543210",
  appId: import.meta.env.VITE_FIREBASE_APP_ID || "1:109876543210:web:abcdef123456"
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

export { auth, db, googleProvider };

/**
 * Sign In with Google Provider
 */
export async function signInWithGoogle() {
  if (!auth) throw new Error("Firebase auth is not initialized.");
  const result = await signInWithPopup(auth, googleProvider);
  const user = result.user;

  // Retrieve or create user record in Firestore under user's UID
  const userProfile = await syncUserProfileFromFirestore(user);
  return userProfile;
}

/**
 * Sign Out from Firebase
 */
export async function logoutUser() {
  if (!auth) return;
  await firebaseSignOut(auth);
}

/**
 * Sync user profile and stats to Cloud Firestore under doc(`users/${uid}`)
 * Ensuring strict security where each user can only read/write their own UID
 */
export async function syncUserProfileFromFirestore(firebaseUser) {
  if (!db || !firebaseUser?.uid) {
    return {
      uid: firebaseUser?.uid || 'guest_' + Date.now(),
      name: firebaseUser?.displayName || 'Cishya Candidate',
      email: firebaseUser?.email || '',
      avatar: firebaseUser?.photoURL || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
      nickname: firebaseUser?.displayName?.split(' ')[0] || 'Cishya',
      examDate: null,
      targetScore: '7.5',
      weakPoints: ['Lexical Diversity (Topic Idioms)', 'Grammatical Complexity (Conditionals)']
    };
  }

  const userDocRef = doc(db, 'users', firebaseUser.uid);
  try {
    const docSnap = await getDoc(userDocRef);
    if (docSnap.exists()) {
      return { uid: firebaseUser.uid, ...docSnap.data() };
    } else {
      // First time sign-in: create new document
      const initialData = {
        uid: firebaseUser.uid,
        name: firebaseUser.displayName || 'Cishya Candidate',
        email: firebaseUser.email || '',
        avatar: firebaseUser.photoURL || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
        nickname: firebaseUser.displayName?.split(' ')[0] || 'Cishya',
        examDate: null,
        targetScore: '7.5',
        weakPoints: ['Lexical Diversity (Topic Idioms)', 'Grammatical Complexity (Conditionals)'],
        createdAt: serverTimestamp(),
        lastLogin: serverTimestamp()
      };
      await setDoc(userDocRef, initialData, { merge: true });
      return initialData;
    }
  } catch (err) {
    console.warn("Firestore fetch error, falling back to local user data:", err);
    return {
      uid: firebaseUser.uid,
      name: firebaseUser.displayName || 'Cishya Candidate',
      email: firebaseUser.email || '',
      avatar: firebaseUser.photoURL || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
      nickname: firebaseUser.displayName?.split(' ')[0] || 'Cishya',
      examDate: null,
      targetScore: '7.5',
      weakPoints: ['Lexical Diversity (Topic Idioms)', 'Grammatical Complexity (Conditionals)']
    };
  }
}

/**
 * Save updated user profile & settings to Firestore
 */
export async function saveUserProfileToFirestore(uid, profileData) {
  if (!db || !uid) return;
  try {
    const userDocRef = doc(db, 'users', uid);
    await setDoc(userDocRef, { ...profileData, updatedAt: serverTimestamp() }, { merge: true });
  } catch (err) {
    console.warn("Failed to persist user profile to Firestore:", err);
  }
}

/**
 * Save user progress & practice stats to Firestore under doc(`users/${uid}/progress/stats`)
 */
export async function saveUserProgressToFirestore(uid, stats, notes = []) {
  if (!db || !uid) return;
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
  if (!db || !uid) return null;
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
