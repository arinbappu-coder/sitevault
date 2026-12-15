import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { getFirestoreDb } from './firestoreDb.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.join(__dirname, '.data');
const SUBSCRIPTIONS_FILE = path.join(DATA_DIR, 'subscriptions.json');
const SUBSCRIPTION_COLLECTION = 'sitevault_subscriptions';
const ADMIN_EMAIL = 'arinbappu@gmail.com';

let subscriptions = {};

function normalizeEmail(email) {
  return typeof email === 'string' ? email.trim().toLowerCase() : '';
}

function loadSubscriptions() {
  try {
    const data = JSON.parse(fs.readFileSync(SUBSCRIPTIONS_FILE, 'utf8'));
    return data && typeof data === 'object' && !Array.isArray(data) ? data : {};
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
    return {};
  }
}

function saveSubscriptions(nextSubscriptions) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.writeFileSync(SUBSCRIPTIONS_FILE, JSON.stringify(nextSubscriptions, null, 2), { mode: 0o600 });
}

export async function initSubscriptionStore() {
  const db = getFirestoreDb();
  if (!db) {
    subscriptions = loadSubscriptions();
    return;
  }
  const snapshot = await db.collection(SUBSCRIPTION_COLLECTION).get();
  subscriptions = {};
  snapshot.forEach((document) => {
    subscriptions[document.id.toLowerCase()] = document.data();
  });
}

export function getSubscriptionStatus(email) {
  const normalizedEmail = normalizeEmail(email);
  if (normalizedEmail === ADMIN_EMAIL) {
    return { active: true, plan: 'pro', expiresAt: null };
  }
  const subscription = subscriptions[normalizedEmail];
  const expiresAt = typeof subscription?.expiresAt === 'string'
    ? subscription.expiresAt
    : '';
  const expiresTime = Date.parse(expiresAt);
  if (subscription?.plan === 'pro' && Number.isFinite(expiresTime) && expiresTime > Date.now()) {
    return { active: true, plan: 'pro', expiresAt };
  }
  return { active: false };
}

export async function grantProSubscription(email, days = 30, source = 'gumroad') {
  const normalizedEmail = normalizeEmail(email);
  if (!normalizedEmail || !normalizedEmail.includes('@')) {
    throw new Error('A valid email address is required.');
  }
  if (!Number.isInteger(days) || days < 1 || days > 3650) {
    throw new Error('Subscription duration must be between 1 and 3,650 days.');
  }
  const expiresAt = new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString();
  const subscription = {
    email: normalizedEmail,
    plan: 'pro',
    expiresAt,
    source: typeof source === 'string' && source.trim() ? source.trim().slice(0, 80) : 'gumroad',
    grantedAt: new Date().toISOString(),
  };
  const db = getFirestoreDb();
  if (db) {
    await db.collection(SUBSCRIPTION_COLLECTION).doc(normalizedEmail).set(subscription);
  }
  subscriptions[normalizedEmail] = subscription;
  if (!db) saveSubscriptions(subscriptions);
  return getSubscriptionStatus(normalizedEmail);
}
