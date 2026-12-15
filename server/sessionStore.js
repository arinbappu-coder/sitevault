import { getFirestoreDb } from './firestoreDb.js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { v4 as uuidv4 } from 'uuid';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.join(__dirname, '.data');
const SESSIONS_FILE = path.join(DATA_DIR, 'sessions.json');
const FIRESTORE_SESSIONS_COLLECTION = 'sitevault_sessions';

if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

let sessions = new Map();

function useFirestore() {
  return Boolean(getFirestoreDb());
}

async function writeSessionToFirestore(session) {
  await getFirestoreDb()
    .collection(FIRESTORE_SESSIONS_COLLECTION)
    .doc(String(session.id))
    .set(session);
}

async function removeSessionFromFirestore(id) {
  await getFirestoreDb()
    .collection(FIRESTORE_SESSIONS_COLLECTION)
    .doc(String(id))
    .delete();
}

export async function initStores() {
  const db = getFirestoreDb();
  if (!db) {
    loadSessions();
    return;
  }
  const snapshot = await db.collection(FIRESTORE_SESSIONS_COLLECTION).get();
  sessions = new Map();
  for (const document of snapshot.docs) {
    sessions.set(document.id, document.data());
  }
}

function loadSessions() {
  try {
    if (fs.existsSync(SESSIONS_FILE)) {
      const raw = fs.readFileSync(SESSIONS_FILE, 'utf-8');
      const parsed = JSON.parse(raw);
      sessions = new Map(Object.entries(parsed).map(([id, session]) => [id, {
        ...session,
        projectName: session.projectName || session.templateName,
        ownerUid: session.ownerUid || session.purchaserUid || null,
      }]));
    }
  } catch (err) {
    console.error('Failed to load persisted sessions:', err.message);
    sessions = new Map();
  }
}

function saveSessions() {
  try {
    const obj = Object.fromEntries(sessions.entries());
    fs.writeFileSync(SESSIONS_FILE, JSON.stringify(obj, null, 2), 'utf-8');
  } catch {
    throw new Error('Failed to persist session data.');
  }
}

loadSessions();

export function createSession(template, { ownerUid = null } = {}) {
  const id = uuidv4();
  const now = new Date().toISOString();
  const session = {
    id,
    templateId: template.id,
    templateName: template.name,
    projectName: template.name,
    templateSlug: template.slug,
    category: template.category,
    price: template.price,
    paid: false,
    purchasedAt: null,
    receiptId: null,
    buyerEmail: null,
    purchaserUid: null,
    ownerUid,
    pendingPayment: null,
    createdAt: now,
    updatedAt: now,
    currentIndex: 0,
    versions: [
      {
        version: 1,
        label: 'Initial template',
        prompt: null,
        provider: null,
        files: {
          'index.html': template.files['index.html'],
          'styles.css': template.files['styles.css'],
          'app.js': template.files['app.js'],
        },
        createdAt: now,
      },
    ],
  };
  sessions.set(id, session);
  if (useFirestore()) {
    writeSessionToFirestore(session).catch((error) => {
      sessions.delete(id);
      console.error('Failed to persist session to Firestore:', error);
    });
  } else {
    try {
      saveSessions();
    } catch (error) {
      sessions.delete(id);
      throw error;
    }
  }
  return sanitizeSession(session);
}

export function createGeneratedSession({ projectName, prompt, provider, files }, { ownerUid }) {
  if (typeof ownerUid !== 'string' || !ownerUid) {
    throw new Error('A signed-in account is required to create an AI website.');
  }
  const id = uuidv4();
  const now = new Date().toISOString();
  const safeProjectName = typeof projectName === 'string' && projectName.trim()
    ? projectName.trim().slice(0, 80)
    : 'AI Website';
  const session = {
    id,
    templateId: 'ai-generated',
    templateName: safeProjectName,
    projectName: safeProjectName,
    templateSlug: `ai-website-${id.slice(0, 8)}`,
    category: 'AI Created',
    price: 5,
    paid: false,
    purchasedAt: null,
    receiptId: null,
    buyerEmail: null,
    purchaserUid: null,
    ownerUid,
    pendingPayment: null,
    createdAt: now,
    updatedAt: now,
    currentIndex: 0,
    versions: [{
      version: 1,
      label: 'AI-generated from scratch',
      prompt,
      provider,
      files: {
        'index.html': files['index.html'],
        'styles.css': files['styles.css'],
        'app.js': files['app.js'],
      },
      createdAt: now,
    }],
  };
  sessions.set(id, session);
  if (useFirestore()) {
    writeSessionToFirestore(session).catch((error) => {
      sessions.delete(id);
      console.error('Failed to persist generated session to Firestore:', error);
    });
  } else {
    try {
      saveSessions();
    } catch (error) {
      sessions.delete(id);
      throw error;
    }
  }
  return sanitizeSession(session);
}

export function getRawSession(id) {
  return sessions.get(id) || null;
}

export function getSanitizedSession(id) {
  const s = sessions.get(id);
  return s ? sanitizeSession(s) : null;
}

export function listPurchasedSessions(ids = []) {
  const result = [];
  for (const id of ids) {
    const s = sessions.get(id);
    if (s) result.push(sanitizeSession(s));
  }
  return result;
}

export function getPlatformSessionStats() {
  const allSessions = [...sessions.values()];
  return {
    totalSessions: allSessions.length,
    paidOrders: allSessions.filter((session) => session.paid === true).length,
  };
}

export function listUserSessions(uid) {
  if (typeof uid !== 'string' || !uid) return [];
  return [...sessions.values()]
    .filter((session) => (session.ownerUid || session.purchaserUid) === uid)
    .sort((left, right) => right.updatedAt.localeCompare(left.updatedAt))
    .map(sanitizeSession);
}

export function claimSession(id, uid) {
  const session = sessions.get(id);
  if (!session || typeof uid !== 'string' || !uid) return null;
  const currentOwner = session.ownerUid || session.purchaserUid;
  if (currentOwner && currentOwner !== uid) return null;
  if (!session.ownerUid) {
    session.ownerUid = uid;
    session.updatedAt = new Date().toISOString();
    if (useFirestore()) {
      writeSessionToFirestore(session).catch((error) => {
        console.error('Failed to persist session claim to Firestore:', error);
      });
    } else {
      saveSessions();
    }
  }
  return sanitizeSession(session);
}

export function renameSession(id, projectName) {
  const session = sessions.get(id);
  if (!session) return null;
  session.projectName = projectName;
  session.updatedAt = new Date().toISOString();
  if (useFirestore()) {
    writeSessionToFirestore(session).catch((error) => {
      console.error('Failed to persist session rename to Firestore:', error);
    });
  } else {
    saveSessions();
  }
  return sanitizeSession(session);
}

export function deleteSession(id) {
  if (!sessions.has(id)) return false;
  sessions.delete(id);
  if (useFirestore()) {
    removeSessionFromFirestore(id).catch((error) => {
      console.error('Failed to persist session deletion to Firestore:', error);
    });
  } else {
    saveSessions();
  }
  return true;
}

export function sanitizeSession(session) {
  return {
    id: session.id,
    templateId: session.templateId,
    templateName: session.templateName,
    projectName: session.projectName || session.templateName,
    templateSlug: session.templateSlug,
    category: session.category,
    price: session.price,
    paid: session.paid,
    ownerUid: session.ownerUid || session.purchaserUid || null,
    purchasedAt: session.purchasedAt,
    receiptId: session.receiptId,
    promoCode: session.promoCode || null,
    discountAmount: Number.isFinite(session.discountAmount) ? session.discountAmount : null,
    finalPrice: Number.isFinite(session.finalPrice) ? session.finalPrice : null,
    createdAt: session.createdAt,
    updatedAt: session.updatedAt,
    currentIndex: session.currentIndex,
    canUndo: session.currentIndex > 0,
    canRedo: session.currentIndex < session.versions.length - 1,
    history: session.versions.map((v, idx) => ({
      index: idx,
      version: v.version,
      label: v.label,
      prompt: v.prompt,
      provider: v.provider,
      createdAt: v.createdAt,
      isActive: idx === session.currentIndex,
    })),
  };
}

export function commitVersion(id, { label, prompt, provider, files }) {
  const session = sessions.get(id);
  if (!session) return null;

  // Discard any redo branch if user edited after undoing
  const truncated = session.versions.slice(0, session.currentIndex + 1);
  const nextVersionNum = truncated.length + 1;
  const now = new Date().toISOString();

  truncated.push({
    version: nextVersionNum,
    label: label || `AI Edit #${nextVersionNum - 1}`,
    prompt,
    provider,
    files: {
      'index.html': files['index.html'],
      'styles.css': files['styles.css'],
      'app.js': files['app.js'],
    },
    createdAt: now,
  });

  session.versions = truncated;
  session.currentIndex = truncated.length - 1;
  session.updatedAt = now;
  if (useFirestore()) {
    writeSessionToFirestore(session).catch((error) => {
      console.error('Failed to persist session version to Firestore:', error);
    });
  } else {
    saveSessions();
  }
  return sanitizeSession(session);
}

export function undoSession(id) {
  const session = sessions.get(id);
  if (!session) return null;
  if (session.currentIndex > 0) {
    session.currentIndex -= 1;
    session.updatedAt = new Date().toISOString();
    if (useFirestore()) {
      writeSessionToFirestore(session).catch((error) => {
        console.error('Failed to persist session undo to Firestore:', error);
      });
    } else {
      saveSessions();
    }
  }
  return sanitizeSession(session);
}

export function redoSession(id) {
  const session = sessions.get(id);
  if (!session) return null;
  if (session.currentIndex < session.versions.length - 1) {
    session.currentIndex += 1;
    session.updatedAt = new Date().toISOString();
    if (useFirestore()) {
      writeSessionToFirestore(session).catch((error) => {
        console.error('Failed to persist session redo to Firestore:', error);
      });
    } else {
      saveSessions();
    }
  }
  return sanitizeSession(session);
}

export function jumpToVersion(id, targetIndex) {
  const session = sessions.get(id);
  if (!session) return null;
  if (targetIndex >= 0 && targetIndex < session.versions.length) {
    session.currentIndex = targetIndex;
    session.updatedAt = new Date().toISOString();
    if (useFirestore()) {
      writeSessionToFirestore(session).catch((error) => {
        console.error('Failed to persist session jump to Firestore:', error);
      });
    } else {
      saveSessions();
    }
  }
  return sanitizeSession(session);
}

export function markSessionPaid(id, {
  buyerEmail,
  purchaserUid,
  paymentMethod,
  promoCode = null,
  discountAmount = 0,
  finalPrice,
  receiptId = null,
}) {
  const session = sessions.get(id);
  if (!session) return null;
  if (session.paid) {
    return session.purchaserUid === purchaserUid && receiptId && session.receiptId === receiptId
      ? sanitizeSession(session)
      : null;
  }
  const currentOwner = session.ownerUid || session.purchaserUid;
  if (
    (currentOwner && currentOwner !== purchaserUid) ||
    (session.paid && session.purchaserUid && session.purchaserUid !== purchaserUid)
  ) {
    return null;
  }
  const previous = { ...session };
  session.paid = true;
  session.receiptId = receiptId || session.receiptId || `INV-${Math.floor(100000 + Math.random() * 900000)}`;
  session.purchasedAt = session.purchasedAt || new Date().toISOString();
  session.buyerEmail = buyerEmail;
  session.purchaserUid = purchaserUid;
  session.ownerUid = currentOwner || purchaserUid;
  session.paymentMethod = paymentMethod || 'card';
  session.promoCode = promoCode;
  session.discountAmount = discountAmount;
  session.finalPrice = Number.isFinite(finalPrice) ? finalPrice : session.price;
  session.pendingPayment = null;
  session.updatedAt = new Date().toISOString();
  if (useFirestore()) {
    writeSessionToFirestore(session).catch((error) => {
      Object.assign(session, previous);
      console.error('Failed to persist session payment to Firestore:', error);
    });
  } else {
    try {
      saveSessions();
    } catch (error) {
      Object.assign(session, previous);
      throw error;
    }
  }
  return sanitizeSession(session);
}

export function beginGumroadPayment(id, {
  purchaserUid,
  buyerEmail,
  promoCode = null,
  discountAmount = 0,
  finalPrice,
}) {
  const session = sessions.get(id);
  if (!session || session.paid || !purchaserUid || !buyerEmail) return null;
  const ownerUid = session.ownerUid || session.purchaserUid;
  if (ownerUid !== purchaserUid || !Number.isFinite(finalPrice) || finalPrice <= 0) return null;

  const previousPayment = session.pendingPayment;
  const pendingPayment = {
    intentId: uuidv4(),
    purchaserUid,
    buyerEmail: buyerEmail.toLowerCase(),
    promoCode,
    discountAmount,
    finalPrice,
    createdAt: new Date().toISOString(),
  };
  session.pendingPayment = pendingPayment;
  session.updatedAt = new Date().toISOString();
  if (useFirestore()) {
    writeSessionToFirestore(session).catch((error) => {
      session.pendingPayment = previousPayment || null;
      console.error('Failed to persist session payment intent to Firestore:', error);
    });
  } else {
    try {
      saveSessions();
    } catch (error) {
      session.pendingPayment = previousPayment || null;
      throw error;
    }
  }
  return { ...pendingPayment };
}

export function getActiveFiles(id) {
  const session = sessions.get(id);
  if (!session) return null;
  return session.versions[session.currentIndex].files;
}
