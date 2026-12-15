import express from 'express';
import cors from 'cors';
import fs from 'fs';
import path from 'path';
import multer from 'multer';
import { randomUUID } from 'node:crypto';
import { fileURLToPath } from 'url';
import JSZip from 'jszip';
import { verifyFirebaseIdToken, requireAdmin } from './firebaseAuth.js';
import { getPublicTemplates, getTemplateById } from './templates/index.js';
import { MODAL_SAFETY_CSS, MODAL_SAFETY_MARKER, MODAL_SAFETY_SCRIPT } from './interactiveSafety.js';
import {
  createSession,
  getRawSession,
  getSanitizedSession,
  listUserSessions,
  claimSession,
  renameSession,
  deleteSession,
  commitVersion,
  undoSession,
  redoSession,
  jumpToVersion,
  markSessionPaid,
  beginGumroadPayment,
  getActiveFiles,
  createGeneratedSession,
  getPlatformSessionStats,
} from './sessionStore.js';
import {
  FREE_PROVIDERS,
  verifyProviderKey,
  routeByokWebsiteEdit,
  runByokPromptCoach,
  runByokContextSandbox,
  runZynthrionChat,
  runZynthrionTemplateEdit,
} from './aiProviders.js';
import {
  VIDEO_UPLOAD_DIR,
  CourseStoreError,
  createCourse,
  createLesson,
  deleteLesson,
  isSafeVideoFilename,
  likeLesson,
  listCourses,
  updateLesson,
} from './courseStore.js';
import {
  countActivePromoCodes,
  createPromoCode,
  consumePromoCode,
  deletePromoCode,
  listPromoCodes,
  PromoError,
  releasePromoUse,
  setPromoActive,
  validatePromoCode,
} from './promoStore.js';
import {
  getPaymentConfig,
  getPublicPaymentSettings,
  hasValidWebhookSecret,
  PaymentConfigError,
  savePaymentConfig,
} from './paymentConfigStore.js';
import { initializeFirestore } from './firestoreDb.js';
import { initStores as initPromoStore } from './promoStore.js';
import { initStores as initCourseStore } from './courseStore.js';
import { initStores as initSessionStore } from './sessionStore.js';
import { initStores as initPaymentConfigStore } from './paymentConfigStore.js';
import { initSubscriptionStore, getSubscriptionStatus, grantProSubscription, consumeZynthrionMessage } from './subscriptionStore.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = Number(process.env.PORT || 3001);
const distDir = path.join(__dirname, '..', 'client', 'dist');
const distIndexFile = path.join(distDir, 'index.html');
const FIREBASE_HOSTING_ORIGINS = [
  'https://site-vault-ai.web.app',
  'https://site-vault-ai.firebaseapp.com',
];
const UUID_V4_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const VIDEO_EXTENSIONS = new Map([
  ['.mp4', 'video/mp4'],
  ['.webm', 'video/webm'],
  ['.ogg', 'video/ogg'],
]);
const VIDEO_MAX_SIZE = 100 * 1024 * 1024;
fs.mkdirSync(VIDEO_UPLOAD_DIR, { recursive: true });
const lessonUpload = multer({
  storage: multer.diskStorage({
    destination: (_req, _file, callback) => callback(null, VIDEO_UPLOAD_DIR),
    filename: (_req, file, callback) => {
      const extension = path.extname(file.originalname).toLowerCase();
      callback(null, `${randomUUID()}${extension}`);
    },
  }),
  limits: { fileSize: VIDEO_MAX_SIZE, files: 1, fields: 12, fieldSize: 16 * 1024 },
  fileFilter: (_req, file, callback) => {
    const extension = path.extname(file.originalname).toLowerCase();
    const expectedMime = VIDEO_EXTENSIONS.get(extension);
    if (
      !expectedMime ||
      file.mimetype !== expectedMime ||
      file.originalname.includes('/') ||
      file.originalname.includes('\\')
    ) {
      const error = new Error('Upload an .mp4, .webm, or .ogg video with its matching video MIME type.');
      error.status = 400;
      callback(error);
      return;
    }
    callback(null, true);
  },
});
const allowedOrigins = new Set([
  ...(process.env.NODE_ENV === 'production' ? [] : [
    `http://localhost:${PORT}`,
    `http://127.0.0.1:${PORT}`,
    'http://localhost:5173',
    'http://127.0.0.1:5173',
    'http://localhost:4173',
    'http://127.0.0.1:4173',
  ]),
  ...FIREBASE_HOSTING_ORIGINS,
  process.env.APP_ORIGIN,
  process.env.CLIENT_ORIGIN,
  ...(process.env.ALLOWED_ORIGINS || '').split(',').map((origin) => origin.trim()),
  ...(process.env.CORS_ALLOWED_ORIGINS || '').split(',').map((origin) => origin.trim()),
].filter(Boolean));
const rateLimitBuckets = new Map();
let rateLimitRequestCount = 0;

function rateLimit(name, windowMs, maxRequests) {
  return (req, res, next) => {
    const key = `${name}:${req.ip || req.socket.remoteAddress || 'unknown'}`;
    const now = Date.now();
    let bucket = rateLimitBuckets.get(key);
    if (!bucket || bucket.resetAt <= now) {
      bucket = { count: 0, resetAt: now + windowMs };
      rateLimitBuckets.set(key, bucket);
    }

    bucket.count += 1;
    rateLimitRequestCount += 1;
    if (rateLimitRequestCount % 256 === 0) {
      for (const [bucketKey, value] of rateLimitBuckets) {
        if (value.resetAt <= now) rateLimitBuckets.delete(bucketKey);
      }
    }

    if (bucket.count > maxRequests) {
      res.setHeader('Retry-After', String(Math.ceil((bucket.resetAt - now) / 1000)));
      return res.status(429).json({ error: 'Too many requests. Please try again later.' });
    }
    next();
  };
}

function perUserRateLimit(name, windowMs, maxRequests) {
  return (req, res, next) => {
    const identity = req.firebaseUser?.uid || req.firebaseUser?.email || req.ip || 'unknown';
    const key = `${name}:${identity}`;
    const now = Date.now();
    let bucket = rateLimitBuckets.get(key);
    if (!bucket || bucket.resetAt <= now) {
      bucket = { count: 0, resetAt: now + windowMs };
      rateLimitBuckets.set(key, bucket);
    }
    bucket.count += 1;
    if (bucket.count > maxRequests) {
      res.setHeader('Retry-After', String(Math.ceil((bucket.resetAt - now) / 1000)));
      return res.status(429).json({ error: 'Too many Zynthrion requests. Please try again later.' });
    }
    return next();
  };
}

async function requireVerifiedFirebaseUser(req, res, next) {
  const authorization = req.get('authorization') || '';
  const match = authorization.match(/^Bearer ([^\s]+)$/i);
  if (!match) {
    return res.status(401).json({ error: 'A verified Firebase sign-in is required.' });
  }
  try {
    req.firebaseUser = await verifyFirebaseIdToken(match[1]);
    if (req.firebaseUser.emailVerified !== true) {
      return res.status(403).json({ error: 'A verified Firebase email account is required.' });
    }
    return next();
  } catch (err) {
    return res.status(err.status || 401).json({ error: err.message || 'Firebase sign-in could not be verified.' });
  }
}

const requireFirebaseUser = requireVerifiedFirebaseUser;

async function optionalFirebaseUser(req, res, next) {
  const authorization = req.get('authorization') || '';
  if (!authorization) return next();
  const match = authorization.match(/^Bearer ([^\s]+)$/i);
  if (!match) return res.status(401).json({ error: 'A valid Firebase sign-in is required.' });
  try {
    req.firebaseUser = await verifyFirebaseIdToken(match[1]);
    if (req.firebaseUser.emailVerified !== true) {
      return res.status(403).json({ error: 'A verified Firebase email account is required.' });
    }
    return next();
  } catch (err) {
    return res.status(err.status || 401).json({ error: err.message || 'Firebase sign-in could not be verified.' });
  }
}

function sessionOwnerUid(session) {
  return session?.ownerUid || session?.purchaserUid || null;
}

function userOwnsSession(session, uid) {
  return Boolean(session && uid && sessionOwnerUid(session) === uid);
}

function validateSessionUuid(req, res, next) {
  const sessionId = req.params.id;
  if (!UUID_V4_PATTERN.test(sessionId || '')) {
    return res.status(400).json({ error: 'Session ID must be a UUID v4.' });
  }
  return next();
}

function requestSecrets(body = {}) {
  const keys = [];
  if (typeof body.apiKey === 'string') keys.push(body.apiKey);
  if (body.keys && typeof body.keys === 'object') {
    keys.push(...Object.values(body.keys).filter((value) => typeof value === 'string'));
  }
  if (Array.isArray(body.vault)) {
    keys.push(...body.vault.map((entry) => entry?.apiKey).filter((value) => typeof value === 'string'));
  }
  return [...new Set(keys.filter(Boolean))];
}

export function redactErrorMessage(message, secrets = []) {
  let safeMessage = String(message || 'Request failed.');
  for (const secret of secrets) {
    safeMessage = safeMessage.split(secret).join('[redacted]');
    try {
      safeMessage = safeMessage.split(encodeURIComponent(secret)).join('[redacted]');
    } catch {
      // The raw value is still redacted above.
    }
  }
  return safeMessage
    .replace(/Bearer\s+[^\s,;]+/gi, 'Bearer [redacted]')
    .replace(/([?&](?:api[_-]?key|key)=)[^&\s]+/gi, '$1[redacted]')
    .slice(0, 1200);
}

app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Content-Security-Policy', "frame-ancestors 'none'");
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  return next();
});
app.use((req, res, next) => {
  const requestOrigin = `${req.protocol}://${req.get('host')}`.toLowerCase();
  return cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.has(origin) || origin.toLowerCase() === requestOrigin) {
        return callback(null, true);
      }
      return callback(new Error('CORS origin denied.'));
    },
    methods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })(req, res, next);
});
app.use('/api', rateLimit('api', 60_000, 120));
app.use(express.json({ limit: '250kb' }));
app.use(express.urlencoded({ extended: false, limit: '250kb' }));

async function validateVideoSignature(file) {
  const handle = await fs.promises.open(file.path, 'r');
  try {
    const header = Buffer.alloc(12);
    const { bytesRead } = await handle.read(header, 0, header.length, 0);
    const extension = path.extname(file.filename).toLowerCase();
    const valid = extension === '.mp4'
      ? bytesRead >= 8 && header.toString('ascii', 4, 8) === 'ftyp'
      : extension === '.webm'
        ? bytesRead >= 4 && header.subarray(0, 4).equals(Buffer.from([0x1a, 0x45, 0xdf, 0xa3]))
        : extension === '.ogg'
          ? bytesRead >= 4 && header.toString('ascii', 0, 4) === 'OggS'
          : false;
    if (!valid) {
      const error = new Error('Uploaded file contents do not match a supported video format.');
      error.status = 400;
      throw error;
    }
  } finally {
    await handle.close();
  }
}

async function removeUploadedVideo(filename) {
  if (!isSafeVideoFilename(filename)) return;
  try {
    await fs.promises.unlink(path.join(VIDEO_UPLOAD_DIR, filename));
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
  }
}

function setPreviewSecurityHeaders(res) {
  res.removeHeader('X-Frame-Options');
  const frameOrigins = new Set(["'self'", 'http://localhost:5173', 'http://localhost:3001']);
  for (const origin of [...allowedOrigins, process.env.CLIENT_ORIGIN]) {
    if (!origin) continue;
    try {
      const parsed = new URL(origin);
      if (['http:', 'https:'].includes(parsed.protocol) && !parsed.username && !parsed.password) {
        frameOrigins.add(parsed.origin);
      }
    } catch {
      continue;
    }
  }
  const frameAncestors = [...frameOrigins].join(' ');
  res.setHeader(
    'Content-Security-Policy',
    `default-src 'none'; script-src 'unsafe-inline' https:; style-src 'unsafe-inline' https://fonts.googleapis.com https:; img-src data: blob: https:; font-src data: https://fonts.gstatic.com https:; connect-src 'self' https:; form-action 'self' https:; base-uri 'none'; object-src 'none'; frame-ancestors ${frameAncestors}`,
  );
}

function buildProtectedPreviewHtml(files, { isPaid, templateName }) {
  let html = files['index.html'] || '<!DOCTYPE html><html><body></body></html>';
  const css = files['styles.css'] || '';
  const js = files['app.js'] || '';
  const previewCss = css.includes(MODAL_SAFETY_CSS) ? css : `${css}\n${MODAL_SAFETY_CSS}`;
  const modalSafetyScript = js.includes(MODAL_SAFETY_MARKER)
    ? ''
    : `<script>\n${MODAL_SAFETY_SCRIPT}\n</script>`;

  // Remove external relative links since we inline the active version safely for the preview frame
  html = html.replace(/<link[^>]*href=["']\.\/styles\.css["'][^>]*>/gi, '');
  html = html.replace(/<script[^>]*src=["']\.\/app\.js["'][^>]*><\/script>/gi, '');

  const lockBanner = isPaid
    ? ''
    : `<div id="sv-preview-lock" style="position:fixed;bottom:14px;right:14px;z-index:2147483647;background:rgba(17,22,37,0.92);color:#fff;padding:8px 10px 8px 14px;border-radius:999px;font-family:system-ui,sans-serif;font-size:12px;font-weight:600;box-shadow:0 8px 24px rgba(0,0,0,0.22);display:flex;align-items:center;gap:8px;pointer-events:auto;backdrop-filter:blur(6px);">
         <span style="width:8px;height:8px;border-radius:50%;background:#f59e0b;display:inline-block;"></span>
         <span>SiteVault Preview • Buy ($4–$5) to Unlock Clean Source</span>
         <button type="button" aria-label="Scroll to top and reset preview" onclick="if(location.hash)history.replaceState(null,'',location.pathname+location.search);window.scrollTo({top:0,behavior:'smooth'})" style="border:1px solid rgba(255,255,255,.35);border-radius:999px;background:transparent;color:#fff;padding:5px 8px;font:inherit;white-space:nowrap;cursor:pointer;">↑ Top / Reset</button>
       </div>`;

  const previewNavigationScript = `<script>
    document.addEventListener('click', function(event) {
      const link = event.target.closest && event.target.closest('a[href]');
      if (!link) return;
      const href = link.getAttribute('href') || '';
      if (href.startsWith('#')) {
        event.preventDefault();
        let id = href.slice(1);
        try { id = decodeURIComponent(id); } catch {}
        const target = document.getElementById(id) ||
          Array.from(document.querySelectorAll('section')).find(function(section) {
            return section.getAttribute('name') === id;
          });
        if (target) target.scrollIntoView({ behavior: 'smooth' });
        else window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'smooth' });
        return;
      }
      if (!/^https?:\\/\\//i.test(href)) event.preventDefault();
    });
  </script>`;

  const guardScript = isPaid
    ? ''
    : `<script>
        document.addEventListener('contextmenu', function(e) { e.preventDefault(); });
        document.addEventListener('keydown', function(e) {
          if ((e.ctrlKey || e.metaKey) && ['u','U','s','S'].includes(e.key)) {
            e.preventDefault();
          }
        });
      </script>`;

  const previewMeta = `<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline' https:; style-src 'unsafe-inline' https://fonts.googleapis.com https:; img-src data: blob: https:; font-src data: https:; connect-src https:; form-action 'self' https:; base-uri 'none'; object-src 'none'">`;
  const injectedHead = `${previewMeta}\n<style>\n${previewCss}\n</style>\n</head>`;
  const injectedBody = `${lockBanner}\n${guardScript}\n${previewNavigationScript}\n<script>\n${js}\n</script>\n${modalSafetyScript}\n</body>`;

  if (/<\/head>/i.test(html)) {
    html = html.replace(/<\/head>/i, () => injectedHead);
  } else {
    html = `<head>${previewMeta}<style>${previewCss}</style></head>` + html;
  }

  if (/<\/body>/i.test(html)) {
    html = html.replace(/<\/body>/i, () => injectedBody);
  } else {
    html = html + injectedBody;
  }

  return html;
}

// Health check
app.get('/api/health', (_req, res) => {
  res.json({ ok: true, service: 'SiteVault API' });
});

// Marketplace catalog (metadata only — never returns raw code)
app.get('/api/templates', (_req, res) => {
  res.json({ templates: getPublicTemplates() });
});

// Protected template preview (before starting a studio session)
app.get('/api/templates/:id/preview', rateLimit('template-preview', 60_000, 120), (req, res) => {
  const tpl = getTemplateById(req.params.id);
  if (!tpl) return res.status(404).send('Template not found');
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  setPreviewSecurityHeaders(res);
  res.send(buildProtectedPreviewHtml(tpl.files, { isPaid: false, templateName: tpl.name }));
});

// Free BYOK provider catalog
app.get('/api/providers', (_req, res) => {
  res.json({ providers: FREE_PROVIDERS });
});

app.post('/api/promos/validate', rateLimit('promo', 60_000, 20), requireVerifiedFirebaseUser, (req, res) => {
  const { sessionId, code } = req.body || {};
  if (!UUID_V4_PATTERN.test(sessionId || '')) {
    return res.status(400).json({ error: 'Session ID must be a UUID v4.' });
  }
  const session = getRawSession(sessionId);
  if (!session) return res.status(404).json({ error: 'Project not found.' });
  if (!userOwnsSession(session, req.firebaseUser.uid)) {
    return res.status(403).json({ error: 'You do not own this project.' });
  }
  if (session.paid) return res.status(409).json({ error: 'This project has already been purchased.' });
  try {
    return res.json({ quote: validatePromoCode(code, session.price) });
  } catch (error) {
    const status = error instanceof PromoError ? error.status : 400;
    return res.status(status).json({ error: error.message || 'Promo code could not be validated.' });
  }
});

app.get('/api/admin/stats', requireAdmin, (_req, res) => {
  const sessionStats = getPlatformSessionStats();
  res.json({
    totalTemplates: getPublicTemplates().length,
    totalSessions: sessionStats.totalSessions,
    paidOrders: sessionStats.paidOrders,
    activePromoCodes: countActivePromoCodes(),
  });
});

app.get('/api/admin/promos', requireAdmin, (_req, res) => {
  res.json({ promos: listPromoCodes() });
});

app.post('/api/admin/promos', requireAdmin, (req, res) => {
  try {
    const promo = createPromoCode(req.body || {});
    return res.status(201).json({ promo });
  } catch (error) {
    const status = error instanceof PromoError ? error.status : 400;
    return res.status(status).json({ error: error.message || 'Promo code could not be created.' });
  }
});

app.patch('/api/admin/promos/:code', requireAdmin, (req, res) => {
  try {
    const promo = setPromoActive(req.params.code, req.body?.active);
    return res.json({ promo });
  } catch (error) {
    const status = error instanceof PromoError ? error.status : 400;
    return res.status(status).json({ error: error.message || 'Promo code could not be updated.' });
  }
});

app.delete('/api/admin/promos/:code', requireAdmin, (req, res) => {
  try {
    deletePromoCode(req.params.code);
    return res.json({ ok: true });
  } catch (error) {
    const status = error instanceof PromoError ? error.status : 400;
    return res.status(status).json({ error: error.message || 'Promo code could not be deleted.' });
  }
});

app.get('/api/admin/payment-settings', requireAdmin, (_req, res) => {
  res.json({ settings: getPublicPaymentSettings() });
});

app.post('/api/admin/payment-settings', requireAdmin, (req, res) => {
  try {
    const settings = savePaymentConfig({
      gumroadProductLink: req.body?.gumroadProductLink,
      webhookSecret: req.body?.webhookSecret,
      zynthrionGumroadUrl: req.body?.zynthrionGumroadUrl,
      zynthrionPriceUsd: req.body?.zynthrionPriceUsd,
    });
    return res.json({ settings });
  } catch (error) {
    const status = error instanceof PaymentConfigError ? error.status : 400;
    return res.status(status).json({ error: error.message || 'Payment settings could not be saved.' });
  }
});

app.get('/api/zynthrion/status', requireFirebaseUser, (req, res) => {
  return res.json({ subscription: getSubscriptionStatus(req.firebaseUser.email) });
});

app.post('/api/zynthrion/checkout', requireFirebaseUser, (req, res) => {
  // paymentConfig was resolved above for Zynthrion webhook detection.
  const rawUrl = paymentConfig.zynthrionGumroadUrl ||
    paymentConfig.gumroadProductLink ||
    'https://sitevault.gumroad.com/l/sitevault';
  try {
    const checkoutUrl = new URL(rawUrl);
    checkoutUrl.searchParams.set('email', req.firebaseUser.email);
    checkoutUrl.searchParams.set('zynthrion_pro', '1');
    if (Number.isFinite(Number(paymentConfig.zynthrionPriceUsd))) {
      checkoutUrl.searchParams.set('price', Number(paymentConfig.zynthrionPriceUsd).toFixed(2));
    }
    return res.json({ checkoutUrl: checkoutUrl.toString() });
  } catch {
    return res.status(503).json({ error: 'Zynthrion checkout is not configured yet.' });
  }
});

app.post('/api/admin/zynthrion/grant', requireAdmin, async (req, res) => {
  const email = typeof req.body?.email === 'string' ? req.body.email : '';
  try {
    const subscription = await grantProSubscription(email, 30, 'admin');
    return res.json({ subscription });
  } catch (error) {
    return res.status(400).json({ error: error.message || 'Zynthrion Pro could not be granted.' });
  }
});

app.post('/api/zynthrion/edit-template',
  requireFirebaseUser,
  perUserRateLimit('zynthrion-edit', 60_000, 15),
  async (req, res) => {
    const subscription = getSubscriptionStatus(req.firebaseUser.email);
    if (!subscription.active) {
      return res.status(403).json({
        error: 'Zynthrion Pro subscription required.',
        subscription_required: true,
      });
    }
    const prompt = typeof req.body?.prompt === 'string' ? req.body.prompt.trim() : '';
    if (!prompt || prompt.length > 6000) {
      return res.status(400).json({ error: 'Edit prompt must be between 1 and 6,000 characters.' });
    }
    const usage = await consumeZynthrionMessage(req.firebaseUser.email);
    if (!usage.allowed && usage.status === 429) {
      return res.status(429).json({ error: `Weekly limit of 20 messages reached. Resets in ${usage.resetDays} day${usage.resetDays === 1 ? '' : 's'}.` });
    }
    let sessionId = typeof req.body?.sessionId === 'string' ? req.body.sessionId : '';
    let raw = sessionId ? getRawSession(sessionId) : null;
    if (!sessionId) {
      const generated = createGeneratedSession({
        projectName: 'Zynthrion Project',
        prompt,
        provider: 'nvidia',
        files: {
          'index.html': '<!doctype html><html><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Zynthrion App</title></head><body><main style="min-height:100vh;display:grid;place-items:center;font-family:system-ui;background:#f8fafc;color:#0f172a"><h1>Building with Zynthrion…</h1></main></body></html>',
          'styles.css': 'body{margin:0}*{box-sizing:border-box}',
          'app.js': 'document.addEventListener("DOMContentLoaded",()=>{});',
        },
      }, { ownerUid: req.firebaseUser.uid });
      sessionId = generated.id;
      raw = getRawSession(sessionId);
    } else {
      if (!UUID_V4_PATTERN.test(sessionId)) {
        return res.status(400).json({ error: 'Session ID must be a UUID v4.' });
      }
      if (!raw) return res.status(404).json({ error: 'Session not found.' });
      if (!userOwnsSession(raw, req.firebaseUser.uid)) {
        if (!raw.ownerUid && !raw.purchaserUid) {
          const claimed = claimSession(sessionId, req.firebaseUser.uid);
          if (!claimed) return res.status(403).json({ error: 'This project is linked to another account.' });
          raw = getRawSession(sessionId);
        } else {
          return res.status(403).json({ error: 'You do not own this project.' });
        }
      }
    }
    const abortController = new AbortController();
    try {
      const result = await runZynthrionTemplateEdit({
        prompt,
        currentFiles: getActiveFiles(sessionId),
        signal: abortController.signal,
      });
      const updated = commitVersion(sessionId, {
        label: result.summary,
        prompt,
        provider: 'nvidia',
        files: result.files,
      });
      return res.json({
        session: updated,
        summary: result.summary,
        model: result.model,
        sessionId,
        subscription: getSubscriptionStatus(req.firebaseUser.email),
      });
    } catch (error) {
      if (error?.status === 429) return res.status(429).json({ error: 'Zynthrion AI is busy. Please try again shortly.' });
      if (error?.status === 503) return res.status(503).json({ error: error.message || 'Zynthrion AI is temporarily unavailable.' });
      return res.status(502).json({
        error: redactErrorMessage(
          error.message || 'Zynthrion could not update the live preview.',
          [process.env.NVIDIA_API_KEY].filter(Boolean),
        ),
      });
    }
  });

app.post('/api/zynthrion/chat',
  requireFirebaseUser,
  (req, res, next) => {
    if (!getSubscriptionStatus(req.firebaseUser.email).active) {
      return res.status(403).json({
        error: 'Zynthrion Pro subscription required.',
        subscription_required: true,
      });
    }
    return next();
  },
  perUserRateLimit('zynthrion-chat', 60_000, 15),
  async (req, res) => {
    const subscription = getSubscriptionStatus(req.firebaseUser.email);
    if (!subscription.active) {
      return res.status(403).json({
        error: 'Zynthrion Pro subscription required.',
        subscription_required: true,
      });
    }
    const prompt = typeof req.body?.message === 'string'
      ? req.body.message
      : typeof req.body?.prompt === 'string'
        ? req.body.prompt
        : '';
    if (!prompt.trim() || prompt.length > 6000) {
      return res.status(400).json({ error: 'Message must be between 1 and 6,000 characters.' });
    }
    const history = Array.isArray(req.body?.history) ? req.body.history.slice(-6) : [];
    const imageDataUrl = typeof req.body?.imageDataUrl === 'string'
      ? req.body.imageDataUrl
      : null;
    if (imageDataUrl &&
      (!/^data:image\/(?:png|jpeg|webp|gif);base64,[A-Za-z0-9+/=\s]+$/i.test(imageDataUrl) ||
        imageDataUrl.length > 8 * 1024 * 1024)) {
      return res.status(400).json({ error: 'Screenshot must be a PNG, JPEG, WebP, or GIF data URL smaller than 8 MB.' });
    }
    const usage = await consumeZynthrionMessage(req.firebaseUser.email);
    if (!usage.allowed && usage.status === 429) {
      return res.status(429).json({ error: `Weekly limit of 20 messages reached. Resets in ${usage.resetDays} day${usage.resetDays === 1 ? '' : 's'}.` });
    }
    try {
      const result = await runZynthrionChat({
        prompt,
        history,
        imageDataUrl,
        signal: req.signal,
      });
      return res.json({ ...result, subscription: getSubscriptionStatus(req.firebaseUser.email) });
    } catch (error) {
      if (error?.status === 429) {
        return res.status(429).json({ error: 'Zynthrion AI is busy. Please try again shortly.' });
      }
      if (error?.status === 503) {
        return res.status(503).json({ error: error.message || 'Zynthrion AI is temporarily unavailable.' });
      }
      return res.status(502).json({ error: 'Zynthrion AI could not complete the request.' });
    }
  });

app.get('/api/courses', (_req, res) => {
  res.json({ courses: listCourses() });
});

app.get('/api/courses/videos/:filename', (req, res, next) => {
  const filename = req.params.filename;
  if (!isSafeVideoFilename(filename)) return res.status(400).json({ error: 'Video filename is invalid.' });
  const extension = path.extname(filename).toLowerCase();
  res.setHeader('Content-Type', VIDEO_EXTENSIONS.get(extension));
  res.setHeader('Cache-Control', 'public, max-age=3600');
  return res.sendFile(filename, {
    root: VIDEO_UPLOAD_DIR,
    dotfiles: 'deny',
  }, (error) => {
    if (error && !res.headersSent) {
      if (error.status === 404) return res.status(404).json({ error: 'Video not found.' });
      return next(error);
    }
    return undefined;
  });
});

app.post('/api/courses/lessons/:lessonId/like', rateLimit('course-like', 60_000, 30), optionalFirebaseUser, (req, res) => {
  const sessionId = req.body?.sessionId;
  if (!req.firebaseUser && !UUID_V4_PATTERN.test(sessionId || '')) {
    return res.status(400).json({ error: 'A valid session identifier is required.' });
  }
  try {
    const likerId = req.firebaseUser
      ? `user:${req.firebaseUser.uid}`
      : `session:${sessionId}`;
    return res.json(likeLesson(req.params.lessonId, likerId));
  } catch (error) {
    const status = error instanceof CourseStoreError ? error.status : 400;
    return res.status(status).json({ error: error.message || 'Lesson could not be liked.' });
  }
});

app.get('/api/admin/courses', requireAdmin, (_req, res) => {
  res.json({ courses: listCourses() });
});

app.post('/api/admin/courses', requireAdmin, (req, res) => {
  try {
    return res.status(201).json({ course: createCourse(req.body?.title) });
  } catch (error) {
    const status = error instanceof CourseStoreError ? error.status : 400;
    return res.status(status).json({ error: error.message || 'Course could not be created.' });
  }
});

app.post('/api/admin/courses/lessons', requireAdmin, lessonUpload.single('video'), async (req, res) => {
  try {
    if (req.file) await validateVideoSignature(req.file);
    const course = createLesson(req.body?.courseId, {
      partNumber: req.body?.partNumber,
      title: req.body?.title,
      notes: req.body?.notes || '',
      order: req.body?.order,
      videoFile: req.file?.filename,
      videoUrl: req.body?.videoUrl,
    });
    return res.status(201).json({ course });
  } catch (error) {
    if (req.file) {
      try {
        await removeUploadedVideo(req.file.filename);
      } catch (cleanupError) {
        console.error('Could not remove a rejected lesson upload:', cleanupError.message);
      }
    }
    const status = error instanceof CourseStoreError
      ? error.status
      : Number.isInteger(error.status) ? error.status : 400;
    return res.status(status).json({ error: error.message || 'Lesson could not be published.' });
  }
});

app.patch('/api/admin/courses/lessons/:lessonId', requireAdmin, lessonUpload.single('video'), async (req, res) => {
  if (!UUID_V4_PATTERN.test(req.params.lessonId || '')) {
    if (req.file) await removeUploadedVideo(req.file.filename);
    return res.status(400).json({ error: 'Lesson ID must be a UUID v4.' });
  }
  try {
    if (req.file) await validateVideoSignature(req.file);
    const result = updateLesson(req.params.lessonId, {
      partNumber: req.body?.partNumber,
      title: req.body?.title,
      notes: req.body?.notes,
      order: req.body?.order,
      videoFile: req.file?.filename,
      videoUrl: req.body?.videoUrl,
    });
    if (result.previousVideoFile) {
      try {
        await removeUploadedVideo(result.previousVideoFile);
      } catch (cleanupError) {
        console.error('Could not remove a replaced lesson video:', cleanupError.message);
      }
    }
    return res.json({ course: result.course });
  } catch (error) {
    if (req.file) {
      try {
        await removeUploadedVideo(req.file.filename);
      } catch (cleanupError) {
        console.error('Could not remove a rejected lesson upload:', cleanupError.message);
      }
    }
    const status = error instanceof CourseStoreError
      ? error.status
      : Number.isInteger(error.status) ? error.status : 400;
    return res.status(status).json({ error: error.message || 'Lesson could not be updated.' });
  }
});

app.delete('/api/admin/courses/lessons/:lessonId', requireAdmin, async (req, res) => {
  if (!UUID_V4_PATTERN.test(req.params.lessonId || '')) {
    return res.status(400).json({ error: 'Lesson ID must be a UUID v4.' });
  }
  try {
    const result = deleteLesson(req.params.lessonId);
    if (result.videoFile) await removeUploadedVideo(result.videoFile);
    return res.json({ course: result.course });
  } catch (error) {
    const status = error instanceof CourseStoreError ? error.status : 400;
    return res.status(status).json({ error: error.message || 'Lesson could not be deleted.' });
  }
});

// Verify user's uploaded/pasted API key (never stored)
app.post('/api/ai/verify', rateLimit('ai', 60_000, 20), async (req, res) => {
  try {
    const { provider, apiKey, model, baseUrl, customBaseUrl } = req.body || {};
    if (typeof apiKey === 'string' && apiKey.length > 512) {
      return res.status(400).json({ ok: false, error: 'API key is too long.' });
    }
    if (typeof model === 'string' && model.length > 200) {
      return res.status(400).json({ ok: false, error: 'Model name is too long.' });
    }
    if (typeof baseUrl === 'string' && baseUrl.length > 2048) {
      return res.status(400).json({ ok: false, error: 'Base URL is too long.' });
    }
    if (typeof customBaseUrl === 'string' && customBaseUrl.length > 2048) {
      return res.status(400).json({ ok: false, error: 'Custom Base URL is too long.' });
    }
    const result = await verifyProviderKey({ provider, apiKey, model, baseUrl, customBaseUrl });
    res.json(result);
  } catch (err) {
    const status = err.status && err.status >= 400 && err.status < 600 ? err.status : 400;
    res.status(status).json({
      ok: false,
      error: redactErrorMessage(err.message, [req.body?.apiKey].filter(Boolean)),
    });
  }
});

app.post('/api/ai/prompt-coach', rateLimit('ai', 60_000, 20), async (req, res) => {
  const body = req.body || {};
  const prompt = typeof body.prompt === 'string' ? body.prompt.trim() : '';
  if (!prompt || prompt.length > 4000) {
    return res.status(400).json({ error: 'Enter a prompt between 1 and 4,000 characters.' });
  }
  const vault = sanitizeKeyVault(body.vault);
  if (!vault || vault.length === 0) {
    return res.status(400).json({ error: 'Add an API key in Settings before using the prompt coach.' });
  }

  const controller = new AbortController();
  const abortOnDisconnect = () => {
    if (!res.writableEnded) controller.abort();
  };
  req.once('aborted', abortOnDisconnect);
  res.once('close', abortOnDisconnect);
  try {
    const result = await runByokPromptCoach({ vault, prompt }, { signal: controller.signal });
    return res.json({ result });
  } catch (error) {
    if (controller.signal.aborted || res.destroyed) return;
    const status = error.status && error.status >= 400 && error.status < 600 ? error.status : 502;
    return res.status(status).json({
      error: redactErrorMessage(error.message, requestSecrets(body)),
    });
  } finally {
    req.removeListener('aborted', abortOnDisconnect);
    res.removeListener('close', abortOnDisconnect);
  }
});

app.post('/api/ai/context-sandbox', rateLimit('ai', 60_000, 20), async (req, res) => {
  const body = req.body || {};
  const context = typeof body.context === 'string' ? body.context.trim() : '';
  const question = typeof body.question === 'string' ? body.question.trim() : '';
  if (!context || context.length > 6000) {
    return res.status(400).json({ error: 'Add reference context between 1 and 6,000 characters.' });
  }
  if (!question || question.length > 1200) {
    return res.status(400).json({ error: 'Enter a question between 1 and 1,200 characters.' });
  }
  const vault = sanitizeKeyVault(body.vault);
  if (!vault || vault.length === 0) {
    return res.status(400).json({ error: 'Add an API key in Settings before using the context sandbox.' });
  }

  const controller = new AbortController();
  const abortOnDisconnect = () => {
    if (!res.writableEnded) controller.abort();
  };
  req.once('aborted', abortOnDisconnect);
  res.once('close', abortOnDisconnect);
  try {
    const result = await runByokContextSandbox({ vault, context, question }, { signal: controller.signal });
    return res.json({ result });
  } catch (error) {
    if (controller.signal.aborted || res.destroyed) return;
    const status = error.status && error.status >= 400 && error.status < 600 ? error.status : 502;
    return res.status(status).json({
      error: redactErrorMessage(error.message, requestSecrets(body)),
    });
  } finally {
    req.removeListener('aborted', abortOnDisconnect);
    res.removeListener('close', abortOnDisconnect);
  }
});

// Create a new editable project session
app.post('/api/sessions', optionalFirebaseUser, (req, res) => {
  const { templateId } = req.body || {};
  const tpl = getTemplateById(templateId);
  if (!tpl) {
    return res.status(404).json({ error: 'Template not found' });
  }
  const session = createSession(tpl, { ownerUid: req.firebaseUser?.uid || null });
  res.status(201).json({ session });
});

app.post('/api/sessions/generate-ai', rateLimit('ai', 60_000, 20), requireVerifiedFirebaseUser, async (req, res) => {
  const body = req.body || {};
  const prompt = typeof body.prompt === 'string' ? body.prompt.trim() : '';
  if (!prompt || prompt.length > 3700) {
    return res.status(400).json({ error: 'Describe the website in 1 to 3,700 characters.' });
  }
  const vault = sanitizeKeyVault(body.vault);
  if (!vault || vault.length === 0) {
    return res.status(400).json({ error: 'Add a verified AI key in Settings before generating a website.' });
  }
  const style = typeof body.style === 'string' ? body.style.trim().slice(0, 80) : '';
  const requestPrompt = [
    'Create a complete, polished website from scratch. Return a self-contained HTML page, responsive CSS, and working vanilla JavaScript.',
    style ? `Visual direction: ${style}.` : '',
    prompt,
  ].filter(Boolean).join('\n\n');
  const controller = new AbortController();
  const abortOnDisconnect = () => {
    if (!res.writableEnded) controller.abort();
  };
  req.once('aborted', abortOnDisconnect);
  res.once('close', abortOnDisconnect);
  try {
    const result = await routeByokWebsiteEdit({
      vault,
      autoRoute: true,
      prompt: requestPrompt,
      currentFiles: {
        'index.html': '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>New Website</title></head><body><main></main></body></html>',
        'styles.css': '/* Build a complete responsive visual system for the requested website. */',
        'app.js': '// Add working interactions for the requested website.',
      },
    }, { signal: controller.signal });
    const files = result.files;
    if (!files || ['index.html', 'styles.css', 'app.js'].some((name) =>
      typeof files[name] !== 'string' || !files[name].trim() || files[name].length > 1_000_000
    )) {
      return res.status(502).json({ error: 'The AI provider returned incomplete website files. Try again with a more specific prompt.' });
    }
    const projectName = (typeof body.projectName === 'string' && body.projectName.trim()
      ? body.projectName
      : prompt.split(/[\n.!?]/)[0]).trim().slice(0, 80) || 'AI Website';
    const session = createGeneratedSession(
      { projectName, prompt, provider: result.provider, files },
      { ownerUid: req.firebaseUser.uid },
    );
    return res.status(201).json({
      session,
      summary: result.summary,
      route: {
        provider: result.provider,
        providerName: result.providerName,
        keyId: result.keyId,
        keyLabel: result.keyLabel,
        model: result.model,
      },
    });
  } catch (error) {
    if (controller.signal.aborted || res.destroyed) return;
    const status = error.status && error.status >= 400 && error.status < 600 ? error.status : 502;
    return res.status(status).json({
      error: redactErrorMessage(error.message, requestSecrets(body)),
    });
  } finally {
    req.removeListener('aborted', abortOnDisconnect);
    res.removeListener('close', abortOnDisconnect);
  }
});

// Projects are queried by Firebase UID, never by browser-provided session IDs.
app.post('/api/sessions/lookup', requireVerifiedFirebaseUser, (req, res) => {
  res.json({ sessions: listUserSessions(req.firebaseUser.uid) });
});

function sanitizeModelCatalog(value) {
  if (value === undefined) return {};
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null;

  const catalog = {};
  for (const provider of ['gemini', 'groq', 'openrouter', 'custom']) {
    const entry = value[provider];
    if (entry === undefined) continue;
    if (!entry || typeof entry !== 'object' || Array.isArray(entry)) return null;
    const cleanEntry = {};
    for (const field of ['fastModel', 'complexModel', 'selectedModel']) {
      if (entry[field] === undefined) continue;
      if (typeof entry[field] !== 'string' || entry[field].length > 200) return null;
      cleanEntry[field] = entry[field];
    }
    if (entry.discoveredModels !== undefined) {
      if (
        !Array.isArray(entry.discoveredModels) ||
        entry.discoveredModels.length > 100 ||
        entry.discoveredModels.some((model) => typeof model !== 'string' || model.length > 200)
      ) {
        return null;
      }
      cleanEntry.discoveredModels = entry.discoveredModels;
    }
    catalog[provider] = cleanEntry;
  }
  return catalog;
}

function sanitizeKeyVault(value) {
  if (value === undefined) return undefined;
  if (!Array.isArray(value) || value.length > 40) return null;
  const sanitized = [];
  for (const entry of value) {
    if (!entry || typeof entry !== 'object' || Array.isArray(entry)) return null;
    if (
      typeof entry.provider !== 'string' ||
      typeof entry.apiKey !== 'string' ||
      entry.apiKey.length > 512 ||
      (entry.id !== undefined && (typeof entry.id !== 'string' || entry.id.length > 80)) ||
      (entry.label !== undefined && (typeof entry.label !== 'string' || entry.label.length > 80)) ||
      (entry.baseUrl !== undefined && (typeof entry.baseUrl !== 'string' || entry.baseUrl.length > 2048))
    ) {
      return null;
    }

    const clean = {
      id: entry.id,
      provider: entry.provider,
      apiKey: entry.apiKey,
      label: entry.label || '',
      baseUrl: entry.baseUrl || '',
    };
    for (const field of ['fastModel', 'complexModel', 'selectedModel']) {
      if (entry[field] !== undefined) {
        if (typeof entry[field] !== 'string' || entry[field].length > 200) return null;
        clean[field] = entry[field];
      }
    }
    if (entry.discoveredModels !== undefined) {
      if (
        !Array.isArray(entry.discoveredModels) ||
        entry.discoveredModels.length > 20 ||
        entry.discoveredModels.some((model) => typeof model !== 'string' || model.length > 200)
      ) {
        return null;
      }
      clean.discoveredModels = entry.discoveredModels;
    }
    sanitized.push(clean);
  }
  return sanitized;
}

// Get sanitized session metadata + version history
app.get('/api/sessions/:id', validateSessionUuid, requireVerifiedFirebaseUser, (req, res) => {
  const raw = getRawSession(req.params.id);
  if (!raw) return res.status(404).json({ error: 'Session not found' });
  if (!userOwnsSession(raw, req.firebaseUser.uid)) {
    return res.status(403).json({ error: 'You do not own this project.' });
  }
  const session = getSanitizedSession(req.params.id);
  if (!session) return res.status(404).json({ error: 'Session not found' });
  res.json({ session });
});

app.post('/api/sessions/:id/claim', validateSessionUuid, requireVerifiedFirebaseUser, (req, res) => {
  const session = claimSession(req.params.id, req.firebaseUser.uid);
  if (!session) return res.status(403).json({ error: 'This project is already linked to another account.' });
  res.json({ session });
});

app.patch('/api/sessions/:id', validateSessionUuid, rateLimit('project-rename', 60_000, 20), requireVerifiedFirebaseUser, (req, res) => {
  const raw = getRawSession(req.params.id);
  if (!raw) return res.status(404).json({ error: 'Project not found.' });
  if (!userOwnsSession(raw, req.firebaseUser.uid)) {
    return res.status(403).json({ error: 'You do not own this project.' });
  }
  const projectName = typeof req.body?.projectName === 'string' ? req.body.projectName.trim() : '';
  if (!projectName || projectName.length > 80) {
    return res.status(400).json({ error: 'Project name must be between 1 and 80 characters.' });
  }
  const session = renameSession(req.params.id, projectName);
  if (!session) return res.status(404).json({ error: 'Project not found.' });
  res.json({ session });
});

app.delete('/api/sessions/:id', validateSessionUuid, rateLimit('project-delete', 60_000, 10), requireVerifiedFirebaseUser, (req, res) => {
  const raw = getRawSession(req.params.id);
  if (!raw) return res.status(404).json({ error: 'Project not found.' });
  if (!userOwnsSession(raw, req.firebaseUser.uid)) {
    return res.status(403).json({ error: 'You do not own this project.' });
  }
  if (!deleteSession(req.params.id)) return res.status(404).json({ error: 'Project not found.' });
  res.json({ ok: true });
});

// Serve live interactive preview for a session
function serveSessionPreview(req, res) {
  const raw = getRawSession(req.params.id);
  if (!raw) return res.status(404).send('Preview session not found');
  const ownerUid = sessionOwnerUid(raw);
  if ((ownerUid && !userOwnsSession(raw, req.firebaseUser?.uid)) || (raw.paid && !ownerUid)) {
    return res.status(req.firebaseUser ? 403 : 401).send('You do not have access to this project preview.');
  }
  const files = getActiveFiles(req.params.id);
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  setPreviewSecurityHeaders(res);
  res.send(buildProtectedPreviewHtml(files, { isPaid: raw.paid, templateName: raw.templateName }));
}

app.get('/api/preview/:id', rateLimit('preview', 60_000, 20), validateSessionUuid, optionalFirebaseUser, serveSessionPreview);
app.get('/api/sessions/:id/preview', rateLimit('preview', 60_000, 20), validateSessionUuid, optionalFirebaseUser, serveSessionPreview);

// BYOK keys are request-only: they are never added to session history or persisted.
async function handleAiEdit(req, res) {
  const body = req.body || {};
  const sessionId = body.sessionId || req.params.id;
  const prompt = body.prompt;
  if (!UUID_V4_PATTERN.test(sessionId || '')) {
    return res.status(400).json({ error: 'Session ID must be a UUID v4.' });
  }
  if (req.params.id && req.params.id !== sessionId) {
    return res.status(400).json({ error: 'Route session ID and request session ID must match.' });
  }

  if (typeof body.model === 'string' && body.model.length > 200) {
    return res.status(400).json({ error: 'Model name is too long.' });
  }
  if (typeof body.manualModel === 'string' && body.manualModel.length > 200) {
    return res.status(400).json({ error: 'Model name is too long.' });
  }
  if (typeof body.customModel === 'string' && body.customModel.length > 200) {
    return res.status(400).json({ error: 'Custom model name is too long.' });
  }
  if (typeof prompt !== 'string' || !prompt.trim() || prompt.length > 4000) {
    return res.status(400).json({ error: 'Edit prompt must be between 1 and 4,000 characters.' });
  }

  let keys = body.keys;
  let autoRoute = body.autoRoute;
  let manualProvider = body.manualProvider;
  let manualModel = body.manualModel;
  if (!keys && typeof body.apiKey === 'string') {
    keys = { [body.provider]: body.apiKey };
    autoRoute = false;
    manualProvider = body.provider;
    manualModel = body.model;
  }
  if (keys && (typeof keys !== 'object' || Array.isArray(keys))) {
    return res.status(400).json({ error: 'Provider keys must be sent as a provider-to-key map.' });
  }
  if (keys && Object.values(keys).some((key) => typeof key !== 'string' || key.length > 512)) {
    return res.status(400).json({ error: 'Each API key must be 512 characters or fewer.' });
  }
  const vault = sanitizeKeyVault(body.vault);
  if (vault === null) {
    return res.status(400).json({ error: 'Saved key vault entries are invalid or exceed the request limits.' });
  }
  const modelCatalog = sanitizeModelCatalog(body.modelCatalog);
  if (!modelCatalog) {
    return res.status(400).json({ error: 'Model catalogs contain invalid provider data.' });
  }

  const raw = getRawSession(sessionId);
  if (!raw) return res.status(404).json({ error: 'Session not found' });
  const ownerUid = sessionOwnerUid(raw);
  if (ownerUid && !userOwnsSession(raw, req.firebaseUser?.uid)) {
    return res.status(req.firebaseUser ? 403 : 401).json({
      error: req.firebaseUser ? 'You do not own this project.' : 'Sign in to edit this account-linked project.',
    });
  }
  if (req.firebaseUser && !ownerUid) {
    const claimed = claimSession(sessionId, req.firebaseUser.uid);
    if (!claimed) return res.status(403).json({ error: 'This project is already linked to another account.' });
  }

  const abortController = new AbortController();
  const abortIfDisconnected = () => {
    if (!res.writableEnded) abortController.abort();
  };
  req.once('aborted', abortIfDisconnected);
  res.once('close', abortIfDisconnected);

  try {
    const result = await routeByokWebsiteEdit({
      keys,
      vault,
      autoRoute: body.autoPick === false || autoRoute === false ? false : true,
      manualKeyId: body.manualKeyId,
      manualProvider,
      manualModel: manualModel || body.model,
      customModel: body.customModel,
      modelCatalog,
      prompt: prompt.trim(),
      currentFiles: getActiveFiles(sessionId),
    }, { signal: abortController.signal });

    const updated = commitVersion(sessionId, {
      label: result.summary,
      prompt: prompt.trim(),
      provider: result.provider,
      files: result.files,
    });

    res.json({
      session: updated,
      summary: result.summary,
      route: {
        provider: result.provider,
        providerName: result.providerName,
        keyId: result.keyId,
        keyLabel: result.keyLabel,
        model: result.model,
        task: result.task,
      },
    });
  } catch (err) {
    if (abortController.signal.aborted || res.destroyed) return;
    const status = err.status && err.status >= 400 && err.status < 600 ? err.status : 400;
    res.status(status).json({ error: redactErrorMessage(err.message, requestSecrets(body)) });
  } finally {
    req.removeListener('aborted', abortIfDisconnected);
    res.removeListener('close', abortIfDisconnected);
  }
}

app.post('/api/ai/edit', rateLimit('ai', 60_000, 20), optionalFirebaseUser, handleAiEdit);
app.post('/api/sessions/:id/ai-edit', validateSessionUuid, rateLimit('ai', 60_000, 20), optionalFirebaseUser, handleAiEdit);

// Undo / Redo / Revert version
function authorizeProjectMutation(req, res, next) {
  const raw = getRawSession(req.params.id);
  if (!raw) return res.status(404).json({ error: 'Session not found' });
  const ownerUid = sessionOwnerUid(raw);
  if (ownerUid && !userOwnsSession(raw, req.firebaseUser?.uid)) {
    return res.status(req.firebaseUser ? 403 : 401).json({
      error: req.firebaseUser ? 'You do not own this project.' : 'Sign in to edit this account-linked project.',
    });
  }
  if (req.firebaseUser && !ownerUid && !claimSession(req.params.id, req.firebaseUser.uid)) {
    return res.status(403).json({ error: 'This project is already linked to another account.' });
  }
  return next();
}

app.post('/api/sessions/:id/undo', validateSessionUuid, optionalFirebaseUser, authorizeProjectMutation, (req, res) => {
  const updated = undoSession(req.params.id);
  if (!updated) return res.status(404).json({ error: 'Session not found' });
  res.json({ session: updated });
});

app.post('/api/sessions/:id/redo', validateSessionUuid, optionalFirebaseUser, authorizeProjectMutation, (req, res) => {
  const updated = redoSession(req.params.id);
  if (!updated) return res.status(404).json({ error: 'Session not found' });
  res.json({ session: updated });
});

app.post('/api/sessions/:id/revert', validateSessionUuid, optionalFirebaseUser, authorizeProjectMutation, (req, res) => {
  const { index } = req.body || {};
  const updated = jumpToVersion(req.params.id, Number(index));
  if (!updated) return res.status(404).json({ error: 'Session not found' });
  res.json({ session: updated });
});

function getOwnedCheckoutSession(sessionId, user, res) {
  let raw = getRawSession(sessionId);
  if (!raw) {
    res.status(404).json({ error: 'Project not found.' });
    return null;
  }
  const ownerUid = sessionOwnerUid(raw);
  if (ownerUid && ownerUid !== user.uid) {
    res.status(403).json({ error: 'This project is linked to a different account.' });
    return null;
  }
  if (!ownerUid) {
    const claimed = claimSession(sessionId, user.uid);
    if (!claimed) {
      res.status(403).json({ error: 'This project is already linked to another account.' });
      return null;
    }
    raw = getRawSession(sessionId);
  }
  return raw;
}

app.post(
  '/api/sessions/:id/checkout-promo',
  validateSessionUuid,
  rateLimit('checkout', 60_000, 20),
  requireVerifiedFirebaseUser,
  (req, res) => {
    const raw = getOwnedCheckoutSession(req.params.id, req.firebaseUser, res);
    if (!raw) return;
    if (raw.paid) return res.status(409).json({ error: 'This project has already been purchased.' });

    const promoCode = typeof req.body?.promoCode === 'string' ? req.body.promoCode.trim() : '';
    let quote;
    try {
      quote = validatePromoCode(promoCode, raw.price);
    } catch (error) {
      const status = error instanceof PromoError ? error.status : 400;
      return res.status(status).json({ error: error.message || 'Promo code could not be validated.' });
    }
    if (quote.discountType !== 'percent' || quote.amount !== 100 || quote.finalPrice !== 0) {
      return res.status(400).json({ error: 'Only an active admin-created 100% promo code can unlock a free checkout.' });
    }

    let consumed = false;
    try {
      const redeemedQuote = consumePromoCode(promoCode, raw.price);
      consumed = true;
      const receiptId = `PROMO-${redeemedQuote.code}-${randomUUID().slice(0, 8)}`;
      const session = markSessionPaid(req.params.id, {
        buyerEmail: req.firebaseUser.email,
        purchaserUid: req.firebaseUser.uid,
        paymentMethod: 'promo',
        promoCode: redeemedQuote.code,
        discountAmount: redeemedQuote.discountAmount,
        finalPrice: 0,
        receiptId,
      });
      if (!session) {
        releasePromoUse(promoCode);
        return res.status(403).json({ error: 'This project belongs to a different account.' });
      }
      return res.json({ session, quote: redeemedQuote });
    } catch (error) {
      if (consumed) {
        try {
          releasePromoUse(promoCode);
        } catch {
          return res.status(500).json({ error: 'Promo checkout could not be completed safely. Contact support before retrying.' });
        }
      }
      return res.status(500).json({ error: 'Promo checkout could not be completed. Please retry.' });
    }
  },
);

app.post(
  '/api/sessions/:id/gumroad-checkout',
  validateSessionUuid,
  rateLimit('checkout', 60_000, 20),
  requireVerifiedFirebaseUser,
  (req, res) => {
    const raw = getOwnedCheckoutSession(req.params.id, req.firebaseUser, res);
    if (!raw) return;
    if (raw.paid) return res.status(409).json({ error: 'This project has already been purchased.' });

    const paymentConfig = getPaymentConfig();
    if (!paymentConfig.gumroadProductLink) {
      return res.status(503).json({ error: 'Card checkout is not configured yet. Contact SiteVault support.' });
    }
    const promoCode = typeof req.body?.promoCode === 'string' ? req.body.promoCode.trim() : '';
    let quote = {
      code: null,
      discountAmount: 0,
      finalPrice: raw.price,
    };
    if (promoCode) {
      try {
        quote = validatePromoCode(promoCode, raw.price);
      } catch (error) {
        const status = error instanceof PromoError ? error.status : 400;
        return res.status(status).json({ error: error.message || 'Promo code could not be validated.' });
      }
      if (quote.finalPrice === 0) {
        return res.status(400).json({ error: 'Redeem a 100% promo code using free checkout instead of Gumroad.' });
      }
    }

    try {
      const pendingPayment = beginGumroadPayment(req.params.id, {
        purchaserUid: req.firebaseUser.uid,
        buyerEmail: req.firebaseUser.email,
        promoCode: quote.code,
        discountAmount: quote.discountAmount,
        finalPrice: quote.finalPrice,
      });
      if (!pendingPayment) {
        return res.status(403).json({ error: 'Could not start checkout for this account.' });
      }
      const checkoutUrl = new URL(paymentConfig.gumroadProductLink);
      checkoutUrl.searchParams.set('session_id', raw.id);
      checkoutUrl.searchParams.set('uid', req.firebaseUser.uid);
      checkoutUrl.searchParams.set('email', req.firebaseUser.email);
      checkoutUrl.searchParams.set('intent_id', pendingPayment.intentId);
      checkoutUrl.searchParams.set('price', quote.finalPrice.toFixed(2));
      return res.json({ checkoutUrl: checkoutUrl.toString(), quote });
    } catch {
      return res.status(500).json({ error: 'Gumroad checkout could not be prepared.' });
    }
  },
);

function gumroadField(body, name) {
  const direct = body?.[name];
  if (typeof direct === 'string' && direct) return direct;
  const bracketed = body?.[`url_params[${name}]`];
  if (typeof bracketed === 'string' && bracketed) return bracketed;
  const nested = body?.url_params?.[name];
  return typeof nested === 'string' ? nested : '';
}

function gumroadPriceInCents(value) {
  if (typeof value !== 'string' && typeof value !== 'number') return null;
  const stringValue = String(value).trim();
  if (/^\d+$/.test(stringValue)) return Number(stringValue);
  if (/^\d+\.\d{1,2}$/.test(stringValue)) return Math.round(Number(stringValue) * 100);
  return null;
}

app.post('/api/webhooks/gumroad', rateLimit('gumroad-webhook', 60_000, 120), async (req, res) => {
  if (!hasValidWebhookSecret(typeof req.query.token === 'string' ? req.query.token : '')) {
    return res.status(401).json({ error: 'Invalid Gumroad webhook secret.' });
  }
  const body = req.body || {};
  const zynthrionFlag = gumroadField(body, 'zynthrion_pro');
  const productName = [
    gumroadField(body, 'product_name'),
    gumroadField(body, 'product_permalink'),
  ].filter(Boolean).join(' ');
  const paymentConfig = getPaymentConfig();
  let zynthrionUrlMatches = false;
  try {
    const configuredZynthrionUrl = typeof paymentConfig.zynthrionGumroadUrl === 'string'
      ? paymentConfig.zynthrionGumroadUrl.trim()
      : '';
    if (!configuredZynthrionUrl) throw new Error('Zynthrion URL is not configured.');
    const zynthrionUrl = new URL(configuredZynthrionUrl);
    if (configuredZynthrionUrl === String(paymentConfig.gumroadProductLink || '').replace(/\/$/, '')) {
      throw new Error('Zynthrion URL uses the regular project product.');
    }
    const productPermalink = gumroadField(body, 'product_permalink');
    zynthrionUrlMatches = productPermalink
      ? zynthrionUrl.pathname.split('/').filter(Boolean).pop() === productPermalink.replace(/^\/|\/$/g, '')
      : false;
  } catch {
    zynthrionUrlMatches = false;
  }
  if (
    ['1', 'true', 'yes'].includes(String(zynthrionFlag).toLowerCase()) ||
    /zynthrion/i.test(productName) ||
    zynthrionUrlMatches
  ) {
    if (['true', '1'].includes(String(body.refunded || '').toLowerCase())) {
      return res.status(400).json({ error: 'Refunded Gumroad sales cannot grant Zynthrion Pro.' });
    }
    const purchaserEmail = gumroadField(body, 'email').trim().toLowerCase();
    if (!purchaserEmail || !purchaserEmail.includes('@')) {
      return res.status(400).json({ error: 'Zynthrion purchaser email is missing.' });
    }
    try {
      await grantProSubscription(purchaserEmail, 30, 'gumroad');
      return res.json({ ok: true, zynthrionProGranted: true });
    } catch (error) {
      return res.status(500).json({ error: 'Zynthrion subscription could not be granted.' });
    }
  }
  const sessionId = gumroadField(body, 'session_id');
  const uid = gumroadField(body, 'uid');
  const intentId = gumroadField(body, 'intent_id');
  const saleId = gumroadField(body, 'sale_id');
  const buyerEmail = gumroadField(body, 'email').trim().toLowerCase();
  if (!UUID_V4_PATTERN.test(sessionId) || !uid || !intentId || !buyerEmail || !/^[A-Za-z0-9_-]{1,128}$/.test(saleId)) {
    return res.status(400).json({ error: 'Gumroad sale payload is incomplete or invalid.' });
  }
  if (['true', '1'].includes(String(body.refunded || '').toLowerCase())) {
    return res.status(400).json({ error: 'Refunded Gumroad sales cannot unlock downloads.' });
  }

  const raw = getRawSession(sessionId);
  if (!raw) return res.status(404).json({ error: 'Project not found.' });
  if (raw.paid && raw.receiptId === saleId && raw.purchaserUid === uid) {
    return res.json({ ok: true, duplicate: true });
  }
  const pending = raw.pendingPayment;
  if (
    !pending ||
    pending.intentId !== intentId ||
    pending.purchaserUid !== uid ||
    pending.buyerEmail !== buyerEmail ||
    sessionOwnerUid(raw) !== uid
  ) {
    return res.status(403).json({ error: 'Gumroad sale does not match an active checkout.' });
  }

  const expectedPermalink = new URL(paymentConfig.gumroadProductLink).pathname.split('/').filter(Boolean).pop();
  const productPermalink = gumroadField(body, 'product_permalink');
  if (productPermalink && productPermalink !== expectedPermalink) {
    return res.status(403).json({ error: 'Gumroad sale is for a different product.' });
  }
  const currency = String(body.currency || '').toUpperCase();
  const actualPrice = gumroadPriceInCents(body.price);
  if (
    (currency && currency !== 'USD') ||
    actualPrice === null ||
    actualPrice !== Math.round(pending.finalPrice * 100)
  ) {
    return res.status(400).json({ error: 'Gumroad sale amount does not match the authorized checkout.' });
  }

  let consumedPromo = false;
  try {
    if (pending.promoCode) {
      try {
        const quote = consumePromoCode(pending.promoCode, raw.price);
        if (quote.finalPrice !== pending.finalPrice) {
          releasePromoUse(pending.promoCode);
          return res.status(400).json({ error: 'Gumroad checkout promo amount no longer matches.' });
        }
        consumedPromo = true;
      } catch (error) {
        if (!(error instanceof PromoError)) throw error;
      }
    }
    const session = markSessionPaid(sessionId, {
      buyerEmail: pending.buyerEmail,
      purchaserUid: pending.purchaserUid,
      paymentMethod: 'gumroad',
      promoCode: pending.promoCode,
      discountAmount: pending.discountAmount,
      finalPrice: pending.finalPrice,
      receiptId: saleId,
    });
    if (!session) {
      if (consumedPromo) releasePromoUse(pending.promoCode);
      return res.status(403).json({ error: 'Gumroad sale could not be linked to this project.' });
    }
    return res.json({ ok: true, session });
  } catch {
    if (consumedPromo) {
      try {
        releasePromoUse(pending.promoCode);
      } catch {
        return res.status(500).json({ error: 'Sale could not be recorded safely. Contact SiteVault support.' });
      }
    }
    return res.status(500).json({ error: 'Gumroad sale could not be recorded.' });
  }
});

// Strictly Payment-Gated ZIP Download (reflects latest AI edits and Undo/Redo state)
app.get(
  '/api/sessions/:id/download',
  validateSessionUuid,
  rateLimit('download', 60_000, 10),
  requireVerifiedFirebaseUser,
  async (req, res) => {
    const raw = getRawSession(req.params.id);
    if (!raw) return res.status(404).json({ error: 'Project not found' });
    if (!raw.ownerUid || raw.ownerUid !== req.firebaseUser.uid ||
        (raw.purchaserUid && raw.purchaserUid !== req.firebaseUser.uid)) {
      return res.status(403).json({ error: 'This project is not owned by the signed-in account.' });
    }
    if (raw.paid !== true) {
      return res.status(403).json({
        error: 'Source code & ZIP download are locked until purchase is completed.',
      });
    }

    const activeVersion = raw.versions[raw.currentIndex];
    const files = activeVersion.files;
    const license = `Licensed exclusively to ${req.firebaseUser.email} via SiteVault. Redistribution, resale, or public GitHub re-uploading is prohibited.`;
    const zip = new JSZip();
    zip.file('index.html', files['index.html']);
    zip.file('styles.css', files['styles.css']);
    zip.file('app.js', files['app.js']);
    zip.file('LICENSE.txt', license);

    try {
      const buffer = await zip.generateAsync({ type: 'nodebuffer', compression: 'DEFLATE' });
      const filename = `${raw.templateSlug}-v${activeVersion.version}.zip`;
      res.setHeader('Content-Type', 'application/zip');
      res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
      res.setHeader('Cache-Control', 'private, no-store');
      return res.send(buffer);
    } catch {
      return res.status(500).json({ error: 'The project ZIP could not be prepared.' });
    }
  },
);

// Serve the production SPA while keeping unknown API paths as JSON 404s.
app.use(express.static(distDir));
app.get('*', (req, res) => {
  if (req.path === '/api' || req.path.startsWith('/api/')) {
    return res.status(404).json({ error: 'API route not found' });
  }
  if (!fs.existsSync(distIndexFile)) {
    return res.status(503).send('Frontend build is not available. Run npm run build first.');
  }
  return res.sendFile(distIndexFile);
});

app.use((err, _req, res, next) => {
  if (err?.type === 'entity.too.large') {
    return res.status(413).json({ error: 'Request body exceeds the 250 KB limit.' });
  }
  if (err?.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Request body must contain valid JSON.' });
  }
  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(413).json({ error: 'Video upload exceeds the 100 MiB limit.' });
    }
    return res.status(400).json({ error: 'Video upload contains an invalid field or too many fields.' });
  }
  if (res.headersSent) return next(err);
  if (err?.message === 'CORS origin denied.') {
    return res.status(403).json({ error: 'This origin is not allowed to access the API.' });
  }
  const status = Number.isInteger(err?.status) && err.status >= 400 && err.status < 600
    ? err.status
    : 500;
  const message = status >= 500
    ? 'The request could not be completed.'
    : redactErrorMessage(err?.message, requestSecrets(_req.body));
  return res.status(status).json({ error: message });
});

export { app };

async function initStores() {
  await initPromoStore();
  await initCourseStore();
  await initSessionStore();
  await initPaymentConfigStore();
  await initSubscriptionStore();
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  await initializeFirestore();
  await initStores();
  app.listen(PORT, () => {
    const mode = process.env.NODE_ENV || 'development';
    const frontendStatus = fs.existsSync(distIndexFile) ? 'built SPA enabled' : 'SPA build missing';
    console.log(`SiteVault server listening on port ${PORT} (${mode}); ${frontendStatus}.`);
    if (process.env.NODE_ENV === 'production') {
      console.log('Production security mode active; test/demo checkout bypasses are disabled.');
    }
  });
}
