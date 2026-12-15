import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { getFirestoreDb } from './firestoreDb.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.join(__dirname, '.data');
const SUBSCRIPTIONS_FILE = path.join(DATA_DIR, 'subscriptions.json');
const SUBSCRIPTION_COLLECTION = 'sitevault_subscriptions';
const ADMIN_EMAIL = 'arinbappu@gmail.com';
const WEEK_MS = 7 * 24 * 60 * 60 * 1000;
const WEEKLY_MESSAGE_LIMIT = 20;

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
    return { active: true, plan: 'pro', expiresAt: null, weeklyMessagesUsed: 0, weeklyMessagesLeft: WEEKLY_MESSAGE_LIMIT, weekWindowStart: null, adminBypass: true };
  }
  const subscription = subscriptions[normalizedEmail];
  const expiresAt = typeof subscription?.expiresAt === 'string'
    ? subscription.expiresAt
    : '';
  const expiresTime = Date.parse(expiresAt);
  if (subscription?.plan === 'pro' && Number.isFinite(expiresTime) && expiresTime > Date.now()) {
    const usage = normalizeWeeklyUsage(subscription);
    return {
      active: true,
      plan: 'pro',
      expiresAt,
      weeklyMessagesUsed: usage.weeklyMessagesUsed,
      weeklyMessagesLeft: Math.max(0, WEEKLY_MESSAGE_LIMIT - usage.weeklyMessagesUsed),
      weekWindowStart: usage.weekWindowStart,
      adminBypass: false,
    };
  }
  return { active: false };
}

function normalizeWeeklyUsage(subscription) {
  const startTime = Date.parse(subscription?.weekWindowStart);
  if (!Number.isFinite(startTime) || Date.now() - startTime >= WEEK_MS) {
    return { weeklyMessagesUsed: 0, weekWindowStart: new Date().toISOString() };
  }
  return {
    weeklyMessagesUsed: Number.isInteger(subscription?.weeklyMessagesUsed) && subscription.weeklyMessagesUsed >= 0
      ? subscription.weeklyMessagesUsed
      : 0,
    weekWindowStart: subscription.weekWindowStart,
  };
}

export async function consumeZynthrionMessage(email) {
  const normalizedEmail = normalizeEmail(email);
  if (normalizedEmail === ADMIN_EMAIL) {
    return { allowed: true, ...getSubscriptionStatus(normalizedEmail), adminBypass: true };
  }
  const subscription = subscriptions[normalizedEmail];
  if (!subscription?.plan || subscription.plan !== 'pro') {
    return { allowed: false, status: 403 };
  }
  const usage = normalizeWeeklyUsage(subscription);
  if (usage.weeklyMessagesUsed >= WEEKLY_MESSAGE_LIMIT) {
    const resetTime = Date.parse(usage.weekWindowStart) + WEEK_MS;
    const days = Math.max(1, Math.ceil((resetTime - Date.now()) / (24 * 60 * 60 * 1000)));
    return { allowed: false, status: 429, resetDays: days };
  }
  const next = {
    ...subscription,
    weeklyMessagesUsed: usage.weeklyMessagesUsed + 1,
    weekWindowStart: usage.weekWindowStart,
  };
  subscriptions[normalizedEmail] = next;
  const db = getFirestoreDb();
  if (db) {
    await db.collection(SUBSCRIPTION_COLLECTION).doc(normalizedEmail).set(next);
  } else {
    saveSubscriptions(subscriptions);
  }
  return { allowed: true, ...getSubscriptionStatus(normalizedEmail) };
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
    weeklyMessagesUsed: 0,
    weekWindowStart: new Date().toISOString(),
  };
  const db = getFirestoreDb();
  if (db) {
    await db.collection(SUBSCRIPTION_COLLECTION).doc(normalizedEmail).set(subscription);
  }
  subscriptions[normalizedEmail] = subscription;
  if (!db) saveSubscriptions(subscriptions);
  return getSubscriptionStatus(normalizedEmail);
}
