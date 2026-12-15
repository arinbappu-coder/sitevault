import { initializeApp, getApps, getApp, cert } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';

let db = null;

// Initializes Firebase Admin Firestore once when FIREBASE_SERVICE_ACCOUNT_JSON
// is configured. Leading/trailing whitespace is trimmed and escaped \\n
// sequences in private_key are restored to real newlines so the service
// account private key parses correctly. Returns the Firestore database, or
// null when the env var is not set (local JSON files in server/.data/ are
// used instead).
export function initializeFirestore() {
  if (db) return db;
  const raw = process.env.FIREBASE_SERVICE_ACCOUNT_JSON;
  if (!raw) return null;
  let serviceAccount;
  try {
    serviceAccount = JSON.parse(raw.trim());
  } catch {
    throw new Error('FIREBASE_SERVICE_ACCOUNT_JSON is not valid JSON.');
  }
  if (typeof serviceAccount.private_key === 'string') {
    serviceAccount.private_key = serviceAccount.private_key.replace(/\\n/g, '\n');
  }
  if (!getApps().length) {
    initializeApp({ credential: cert(serviceAccount) });
  }
  db = getFirestore(getApp());
  return db;
}

export function getFirestoreDb() {
  return db;
}