import { getFirestoreDb } from './firestoreDb.js';
import fs from 'node:fs';
import path from 'node:path';
import { timingSafeEqual } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { v4 as uuidv4 } from 'uuid';

const DATA_DIR = path.join(path.dirname(fileURLToPath(import.meta.url)), '.data');
const CONFIG_FILE = path.join(DATA_DIR, 'paymentConfig.json');
const GUMROAD_HOST = /(^|\.)gumroad\.com$/i;
const FIRESTORE_CONFIG_COLLECTION = 'sitevault_config';
const FIRESTORE_CONFIG_DOCUMENT = 'paymentConfig';
const DEFAULT_ZYNTHRION_GUMROAD_URL = 'https://sitevault.gumroad.com/l/sitevault';

export class PaymentConfigError extends Error {
  constructor(message, status = 400) {
    super(message);
    this.status = status;
  }
}

function readConfig() {
  try {
    const config = JSON.parse(fs.readFileSync(CONFIG_FILE, 'utf8'));
    if (
      !config ||
      typeof config !== 'object' ||
      Array.isArray(config) ||
      typeof config.gumroadProductLink !== 'string' ||
      typeof config.webhookSecret !== 'string'
    ) {
      throw new Error('Payment settings file has an invalid format.');
    }
    return config;
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
    return { gumroadProductLink: '', webhookSecret: '', zynthrionGumroadUrl: '', zynthrionPriceUsd: 9 };
  }
}

let config = readConfig();

function useFirestore() {
  return Boolean(getFirestoreDb());
}

async function writeConfigToFirestore(nextConfig) {
  await getFirestoreDb()
    .collection(FIRESTORE_CONFIG_COLLECTION)
    .doc(FIRESTORE_CONFIG_DOCUMENT)
    .set(nextConfig);
}

export async function initStores() {
  const db = getFirestoreDb();
  if (!db) {
    config = readConfig();
    return;
  }
  const snapshot = await db
    .collection(FIRESTORE_CONFIG_COLLECTION)
    .doc(FIRESTORE_CONFIG_DOCUMENT)
    .get();
  config = snapshot.exists
    ? snapshot.data()
    : { gumroadProductLink: '', webhookSecret: '', zynthrionGumroadUrl: '', zynthrionPriceUsd: 9 };
}

function persist(nextConfig) {
  config = nextConfig;
  if (useFirestore()) {
    writeConfigToFirestore(nextConfig).catch((error) => {
      console.error('Failed to persist payment config to Firestore:', error);
    });
    return;
  }
  fs.mkdirSync(DATA_DIR, { recursive: true });
  const temporaryFile = `${CONFIG_FILE}.${uuidv4()}.tmp`;
  try {
    fs.writeFileSync(temporaryFile, JSON.stringify(nextConfig, null, 2), { mode: 0o600 });
    fs.renameSync(temporaryFile, CONFIG_FILE);
  } finally {
    if (fs.existsSync(temporaryFile)) fs.unlinkSync(temporaryFile);
  }
}

function validateProductLink(value) {
  if (typeof value !== 'string' || value.length > 2048) {
    throw new PaymentConfigError('Enter a valid Gumroad product link.');
  }
  let url;
  try {
    url = new URL(value.trim());
  } catch {
    throw new PaymentConfigError('Enter a valid Gumroad product link.');
  }
  if (
    url.protocol !== 'https:' ||
    !GUMROAD_HOST.test(url.hostname) ||
    url.username ||
    url.password ||
    url.search ||
    url.hash ||
    !/^\/l\/[a-z0-9_-]+\/?$/i.test(url.pathname)
  ) {
    throw new PaymentConfigError('Product link must be an HTTPS Gumroad URL ending in /l/<product>.');
  }
  return url.toString().replace(/\/$/, '');
}

export function getPaymentConfig() {
  return { ...config };
}

export function getPublicPaymentSettings() {
  return {
    gumroadProductLink: config.gumroadProductLink,
    zynthrionGumroadUrl: config.zynthrionGumroadUrl || config.gumroadProductLink || DEFAULT_ZYNTHRION_GUMROAD_URL,
    zynthrionPriceUsd: Number.isFinite(Number(config.zynthrionPriceUsd)) ? Number(config.zynthrionPriceUsd) : 9,
    webhookSecretConfigured: Boolean(config.webhookSecret),
    webhookEndpoint: '/api/webhooks/gumroad?token=<your-webhook-secret>',
  };
}

export function savePaymentConfig({ gumroadProductLink, webhookSecret, zynthrionGumroadUrl, zynthrionPriceUsd }) {
  const productLink = validateProductLink(gumroadProductLink);
  const zynthrionLink = typeof zynthrionGumroadUrl === 'string' && zynthrionGumroadUrl.trim()
    ? validateProductLink(zynthrionGumroadUrl)
    : productLink || DEFAULT_ZYNTHRION_GUMROAD_URL;
  const price = zynthrionPriceUsd === undefined || zynthrionPriceUsd === ''
    ? (Number(config.zynthrionPriceUsd) || 9)
    : Number(zynthrionPriceUsd);
  if (!Number.isFinite(price) || price < 1 || price > 1000) {
    throw new PaymentConfigError('Zynthrion price must be between $1 and $1,000.');
  }
  const secret = typeof webhookSecret === 'string' ? webhookSecret.trim() : '';
  if (secret && (!/^[A-Za-z0-9_-]{32,256}$/.test(secret))) {
    throw new PaymentConfigError('Webhook secret must be 32–256 characters using letters, numbers, hyphens, or underscores.');
  }
  const nextConfig = {
    gumroadProductLink: productLink,
    zynthrionGumroadUrl: zynthrionLink,
    zynthrionPriceUsd: Number(price.toFixed(2)),
    webhookSecret: secret || config.webhookSecret,
    updatedAt: new Date().toISOString(),
  };
  if (!nextConfig.webhookSecret) {
    throw new PaymentConfigError('Set a webhook secret before saving Gumroad payment settings.');
  }
  persist(nextConfig);
  return getPublicPaymentSettings();
}

export function hasValidWebhookSecret(candidate) {
  if (typeof candidate !== 'string' || !config.webhookSecret) return false;
  const supplied = Buffer.from(candidate);
  const expected = Buffer.from(config.webhookSecret);
  return supplied.length === expected.length && timingSafeEqual(supplied, expected);
}
