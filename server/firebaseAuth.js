import { verify as verifySignature, X509Certificate } from 'node:crypto';
import { getApp, getApps } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';

const PROJECT_ID = process.env.FIREBASE_PROJECT_ID || 'site-vault-ai';
const CERT_URL = 'https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com';
const CLOCK_SKEW_SECONDS = 60;
const ADMIN_EMAIL = 'arinbappu@gmail.com';

let certificateCache = new Map();
let certificateCacheExpiresAt = 0;
let testVerifier = null;

export class FirebaseAuthError extends Error {
  constructor(message, status = 401) {
    super(message);
    this.status = status;
  }
}

async function getCertificates(forceRefresh = false) {
  if (!forceRefresh && Date.now() < certificateCacheExpiresAt && certificateCache.size) {
    return certificateCache;
  }

  let response;
  try {
    response = await fetch(CERT_URL, {
      redirect: 'error',
      signal: AbortSignal.timeout(10000),
    });
  } catch {
    throw new FirebaseAuthError('Firebase identity verification is temporarily unavailable.', 503);
  }
  if (!response.ok) {
    throw new FirebaseAuthError('Firebase identity verification is temporarily unavailable.', 503);
  }

  let certificates;
  try {
    certificates = await response.json();
  } catch {
    throw new FirebaseAuthError('Firebase identity verification is temporarily unavailable.', 503);
  }
  if (!certificates || typeof certificates !== 'object' || Array.isArray(certificates)) {
    throw new FirebaseAuthError('Firebase identity verification is temporarily unavailable.', 503);
  }

  const maxAge = response.headers.get('cache-control')?.match(/max-age=(\d+)/i)?.[1];
  certificateCache = new Map(Object.entries(certificates));
  certificateCacheExpiresAt = Date.now() + (Number(maxAge || 300) * 1000);
  return certificateCache;
}

function decodeSegment(segment) {
  try {
    return JSON.parse(Buffer.from(segment, 'base64url').toString('utf8'));
  } catch {
    throw new FirebaseAuthError('A valid Firebase sign-in is required.');
  }
}

export function setFirebaseAuthVerifierForTests(verifier) {
  if (process.env.NODE_ENV === 'production') {
    throw new Error('Test authentication overrides are disabled in production.');
  }
  if (typeof verifier !== 'function') {
    throw new TypeError('A test token verifier function is required.');
  }
  testVerifier = verifier;
}

export async function verifyFirebaseIdToken(token) {
  if (testVerifier) return testVerifier(token);
  if (getApps().length > 0) {
    return verifyFirebaseTokenWithAdmin(token);
  }
  return verifyFirebaseTokenWithCertificates(token);
}

async function verifyFirebaseTokenWithAdmin(token) {
  if (typeof token !== 'string' || token.length > 8192) {
    throw new FirebaseAuthError('A valid Firebase sign-in is required.');
  }
  try {
    const decoded = await getAuth(getApp()).verifyIdToken(token);
    return {
      uid: decoded.uid,
      email: decoded.email,
      emailVerified: decoded.email_verified === true,
    };
  } catch {
    throw new FirebaseAuthError('A valid Firebase sign-in is required.');
  }
}

async function verifyFirebaseTokenWithCertificates(token) {
  if (typeof token !== 'string' || token.length > 8192) {
    throw new FirebaseAuthError('A valid Firebase sign-in is required.');
  }

  const parts = token.split('.');
  if (parts.length !== 3) throw new FirebaseAuthError('A valid Firebase sign-in is required.');

  const header = decodeSegment(parts[0]);
  const claims = decodeSegment(parts[1]);
  if (
    !header ||
    typeof header !== 'object' ||
    Array.isArray(header) ||
    !claims ||
    typeof claims !== 'object' ||
    Array.isArray(claims) ||
    header.alg !== 'RS256' ||
    typeof header.kid !== 'string'
  ) {
    throw new FirebaseAuthError('A valid Firebase sign-in is required.');
  }

  let certificates = await getCertificates();
  let certificate = certificates.get(header.kid);
  if (!certificate) {
    certificates = await getCertificates(true);
    certificate = certificates.get(header.kid);
  }
  if (!certificate) throw new FirebaseAuthError('A valid Firebase sign-in is required.');

  let validSignature = false;
  try {
    validSignature = verifySignature(
      'RSA-SHA256',
      Buffer.from(`${parts[0]}.${parts[1]}`),
      new X509Certificate(certificate).publicKey,
      Buffer.from(parts[2], 'base64url'),
    );
  } catch {
    validSignature = false;
  }
  if (!validSignature) throw new FirebaseAuthError('A valid Firebase sign-in is required.');

  const now = Math.floor(Date.now() / 1000);
  if (
    claims.aud !== PROJECT_ID ||
    claims.iss !== `https://securetoken.google.com/${PROJECT_ID}` ||
    typeof claims.sub !== 'string' ||
    claims.sub.length < 1 ||
    claims.sub.length > 128 ||
    !Number.isFinite(claims.exp) ||
    claims.exp <= now - CLOCK_SKEW_SECONDS ||
    !Number.isFinite(claims.iat) ||
    claims.iat > now + CLOCK_SKEW_SECONDS ||
    !Number.isFinite(claims.auth_time) ||
    claims.auth_time > now + CLOCK_SKEW_SECONDS ||
    typeof claims.email !== 'string' ||
    !claims.email.includes('@')
  ) {
    throw new FirebaseAuthError('A valid Firebase sign-in is required.');
  }

  return {
    uid: claims.sub,
    email: claims.email,
    emailVerified: claims.email_verified === true,
  };
}

export async function requireAdmin(req, res, next) {
  const authorization = req.get('authorization') || '';
  const match = authorization.match(/^Bearer ([^\s]+)$/i);
  if (!match) return res.status(401).json({ error: 'A valid Firebase sign-in is required.' });

  try {
    const user = await verifyFirebaseIdToken(match[1]);
    if (user.email?.toLowerCase() !== ADMIN_EMAIL || user.emailVerified !== true) {
      return res.status(403).json({ error: 'Administrator access is required.' });
    }
    req.firebaseUser = user;
    return next();
  } catch (error) {
    return res.status(error.status || 401).json({
      error: error.message || 'Firebase identity verification failed.',
    });
  }
}
