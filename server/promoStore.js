import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { getFirestoreDb } from './firestoreDb.js';

const DATA_DIR = path.join(path.dirname(fileURLToPath(import.meta.url)), '.data');
const PROMOS_FILE = path.join(DATA_DIR, 'promos.json');
const CODE_PATTERN = /^[A-Z0-9_-]{3,32}$/;
const FIRESTORE_PROMOS_COLLECTION = 'sitevault_promos';
const seedPromos = [{
  code: 'LAUNCH2',
  discountType: 'fixed',
  amount: 2,
  maxUses: null,
  uses: 0,
  active: true,
  createdAt: new Date().toISOString(),
}];

export class PromoError extends Error {
  constructor(message, status = 400) {
    super(message);
    this.name = 'PromoError';
    this.status = status;
  }
}

if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });

function readPromos() {
  if (!fs.existsSync(PROMOS_FILE)) {
    fs.writeFileSync(PROMOS_FILE, JSON.stringify(seedPromos, null, 2), 'utf8');
    return seedPromos.map((promo) => ({ ...promo }));
  }
  const parsed = JSON.parse(fs.readFileSync(PROMOS_FILE, 'utf8'));
  if (!Array.isArray(parsed)) throw new Error('Promo data must be a JSON array.');
  return parsed;
}

let promos = readPromos();

function savePromos() {
  const temporaryFile = `${PROMOS_FILE}.tmp`;
  fs.writeFileSync(temporaryFile, JSON.stringify(promos, null, 2), 'utf8');
  fs.renameSync(temporaryFile, PROMOS_FILE);
}

function useFirestore() {
  return Boolean(getFirestoreDb());
}

async function readPromosFromFirestore() {
  const snapshot = await getFirestoreDb().collection(FIRESTORE_PROMOS_COLLECTION).get();
  return snapshot.docs.map((document) => document.data());
}

async function writePromoToFirestore(promo) {
  await getFirestoreDb()
    .collection(FIRESTORE_PROMOS_COLLECTION)
    .doc(String(promo.code))
    .set(promo);
}

async function removePromoFromFirestore(code) {
  await getFirestoreDb()
    .collection(FIRESTORE_PROMOS_COLLECTION)
    .doc(String(code))
    .delete();
}

export async function initStores() {
  const db = getFirestoreDb();
  if (!db) {
    promos = readPromos();
    return;
  }
  promos = await readPromosFromFirestore();
}

function normalizeCode(code) {
  const normalized = typeof code === 'string' ? code.trim().toUpperCase() : '';
  if (!CODE_PATTERN.test(normalized)) throw new PromoError('Enter a valid promo code.');
  return normalized;
}

function roundMoney(value) {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

function getPromo(code) {
  const normalized = normalizeCode(code);
  const promo = promos.find((entry) => entry.code === normalized);
  if (!promo) throw new PromoError('Promo code was not found.');
  if (!promo.active) throw new PromoError('This promo code is paused.');
  if (promo.maxUses !== null && promo.uses >= promo.maxUses) {
    throw new PromoError('This promo code has reached its usage limit.');
  }
  return promo;
}

function quotePromo(promo, price) {
  if (!Number.isFinite(price) || price < 0) throw new PromoError('Project price is invalid.');
  const discountAmount = promo.discountType === 'percent'
    ? roundMoney(price * promo.amount / 100)
    : roundMoney(Math.min(price, promo.amount));
  return {
    code: promo.code,
    discountType: promo.discountType,
    amount: promo.amount,
    originalPrice: roundMoney(price),
    discountAmount,
    finalPrice: roundMoney(Math.max(0, price - discountAmount)),
  };
}

export function listPromoCodes() {
  return promos.map((promo) => ({ ...promo }));
}

export function validatePromoCode(code, price) {
  return quotePromo(getPromo(code), price);
}

export function consumePromoCode(code, price) {
  const promo = getPromo(code);
  const quote = quotePromo(promo, price);
  promo.uses += 1;
  if (useFirestore()) {
    writePromoToFirestore(promo).catch((error) => {
      promo.uses -= 1;
      console.error('Failed to persist promo code usage to Firestore:', error);
    });
  } else {
    try {
      savePromos();
    } catch (error) {
      promo.uses -= 1;
      throw error;
    }
  }
  return quote;
}

export function releasePromoUse(code) {
  const promo = promos.find((entry) => entry.code === String(code || '').trim().toUpperCase());
  if (!promo || promo.uses < 1) return false;
  promo.uses -= 1;
  if (useFirestore()) {
    writePromoToFirestore(promo).catch((error) => {
      promo.uses += 1;
      console.error('Failed to persist promo code release to Firestore:', error);
    });
  } else {
    try {
      savePromos();
    } catch (error) {
      promo.uses += 1;
      throw error;
    }
  }
  return true;
}

export function createPromoCode({ code, discountType, amount, maxUses = null }) {
  const normalized = normalizeCode(code);
  if (promos.some((promo) => promo.code === normalized)) {
    throw new PromoError('A promo code with that name already exists.', 409);
  }
  if (!['fixed', 'percent'].includes(discountType)) {
    throw new PromoError('Discount type must be fixed or percent.');
  }
  if (!Number.isFinite(amount) || amount <= 0 ||
      (discountType === 'percent' && amount > 100) ||
      (discountType === 'fixed' && amount > 1000)) {
    throw new PromoError('Discount amount is outside the allowed range.');
  }
  const normalizedMaxUses = maxUses === null || maxUses === undefined || maxUses === ''
    ? null
    : Number(maxUses);
  if (normalizedMaxUses !== null &&
      (!Number.isInteger(normalizedMaxUses) || normalizedMaxUses < 1 || normalizedMaxUses > 1_000_000)) {
    throw new PromoError('Maximum uses must be a whole number greater than zero.');
  }
  const promo = {
    code: normalized,
    discountType,
    amount,
    maxUses: normalizedMaxUses,
    uses: 0,
    active: true,
    createdAt: new Date().toISOString(),
  };
  promos.push(promo);
  if (useFirestore()) {
    writePromoToFirestore(promo).catch((error) => {
      promos = promos.filter((entry) => entry !== promo);
      console.error('Failed to persist promo code creation to Firestore:', error);
    });
  } else {
    try {
      savePromos();
    } catch (error) {
      promos = promos.filter((entry) => entry !== promo);
      throw error;
    }
  }
  return { ...promo };
}

export function setPromoActive(code, active) {
  const normalized = normalizeCode(code);
  const promo = promos.find((entry) => entry.code === normalized);
  if (!promo) throw new PromoError('Promo code was not found.', 404);
  if (typeof active !== 'boolean') throw new PromoError('Active status must be true or false.');
  const previous = promo.active;
  promo.active = active;
  if (useFirestore()) {
    writePromoToFirestore(promo).catch((error) => {
      promo.active = previous;
      console.error('Failed to persist promo active state to Firestore:', error);
    });
  } else {
    try {
      savePromos();
    } catch (error) {
      promo.active = previous;
      throw error;
    }
  }
  return { ...promo };
}

export function deletePromoCode(code) {
  const normalized = normalizeCode(code);
  const index = promos.findIndex((entry) => entry.code === normalized);
  if (index === -1) throw new PromoError('Promo code was not found.', 404);
  const [deleted] = promos.splice(index, 1);
  if (useFirestore()) {
    removePromoFromFirestore(normalized).catch((error) => {
      promos.splice(index, 0, deleted);
      console.error('Failed to persist promo code deletion to Firestore:', error);
    });
  } else {
    try {
      savePromos();
    } catch (error) {
      promos.splice(index, 0, deleted);
      throw error;
    }
  }
  return true;
}

export function countActivePromoCodes() {
  return promos.filter((promo) => promo.active && (promo.maxUses === null || promo.uses < promo.maxUses)).length;
}
