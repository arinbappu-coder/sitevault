import assert from 'node:assert/strict';
import fs from 'node:fs';
import { after, before, test } from 'node:test';
import JSZip from 'jszip';
import { app, redactErrorMessage } from './index.js';
import { setFirebaseAuthVerifierForTests } from './firebaseAuth.js';
import { discoverProviderModels } from './aiProviders.js';
import { createGeneratedSession, createSession, deleteSession, getRawSession } from './sessionStore.js';
import { getTemplateById, TEMPLATES } from './templates/index.js';
import { consumeZynthrionMessage, grantProSubscription } from './subscriptionStore.js';

const tokens = new Map([
  ['owner-token', { uid: 'security-test-owner', email: 'owner@example.test', emailVerified: true }],
  ['other-token', { uid: 'security-test-other', email: 'other@example.test', emailVerified: true }],
  ['unverified-admin-token', { uid: 'security-test-admin', email: 'arinbappu@gmail.com', emailVerified: false }],
  ['admin-token', { uid: 'security-test-admin', email: 'arinbappu@gmail.com', emailVerified: true }],
  ['ordinary-token', { uid: 'ordinary-user', email: 'ordinary@example.test', emailVerified: true }],
]);

let server;
let origin;
const createdSessionIds = [];
const createdPromoCodes = [];
let createdCourseLessonId;
const paymentConfigFile = new URL('./.data/paymentConfig.json', import.meta.url);
let previousPaymentConfigFile = null;
const previousNodeEnv = process.env.NODE_ENV;

before(async () => {
  try {
    previousPaymentConfigFile = fs.readFileSync(paymentConfigFile);
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
  }
  process.env.NODE_ENV = 'test';
  setFirebaseAuthVerifierForTests(async (token) => {
    const user = tokens.get(token);
    if (!user) {
      const error = new Error('A valid Firebase sign-in is required.');
      error.status = 401;
      throw error;
    }
    return user;
  });
  server = app.listen(0, '127.0.0.1');
  await new Promise((resolve) => server.once('listening', resolve));
  origin = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  for (const id of createdSessionIds) deleteSession(id);
  for (const code of createdPromoCodes) {
    await fetch(`${origin}/api/admin/promos/${code}`, {
      method: 'DELETE',
      headers: { Authorization: 'Bearer admin-token' },
    }).catch(() => {});
  }
  if (createdCourseLessonId) {
    await fetch(`${origin}/api/admin/courses/lessons/${createdCourseLessonId}`, {
      method: 'DELETE',
      headers: { Authorization: 'Bearer admin-token' },
    }).catch(() => {});
  }
  await new Promise((resolve) => server?.close(resolve));
  if (previousNodeEnv === undefined) delete process.env.NODE_ENV;
  else process.env.NODE_ENV = previousNodeEnv;
  if (previousPaymentConfigFile) fs.writeFileSync(paymentConfigFile, previousPaymentConfigFile);
  else {
    try {
      fs.unlinkSync(paymentConfigFile);
    } catch (error) {
      if (error.code !== 'ENOENT') throw error;
    }
  }
});

async function request(path, { token, ...options } = {}) {
  const headers = new Headers(options.headers || {});
  if (token) headers.set('Authorization', `Bearer ${token}`);
  return fetch(`${origin}${path}`, { ...options, headers });
}

test('admin routes reject unauthenticated, ordinary, and unverified users', async () => {
  const anonymous = await request('/api/admin/stats');
  const ordinary = await request('/api/admin/stats', { token: 'ordinary-token' });
  const unverified = await request('/api/admin/promos', { token: 'unverified-admin-token' });
  assert.equal(anonymous.status, 401);
  assert.equal(ordinary.status, 403);
  assert.equal(unverified.status, 403);
});

test('Zynthrion chat rejects unauthenticated and non-subscriber users before external inference', async () => {
  const anonymous = await request('/api/zynthrion/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message: 'Write a hello world function.' }),
  });
  assert.equal(anonymous.status, 401);

  const subscriberRequired = await request('/api/zynthrion/chat', {
    token: 'ordinary-token',
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message: 'Write a hello world function.' }),
  });
  assert.equal(subscriberRequired.status, 403);
  assert.deepEqual(await subscriberRequired.json(), {
    error: 'Zynthrion Pro subscription required.',
    subscription_required: true,
  });

  const editRequired = await request('/api/zynthrion/edit-template', {
    token: 'ordinary-token',
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ prompt: 'Make the page dark.' }),
  });
  assert.equal(editRequired.status, 403);
  assert.deepEqual(await editRequired.json(), {
    error: 'Zynthrion Pro subscription required.',
    subscription_required: true,
  });
});

test('Zynthrion Pro usage resets after 20 weekly messages', async () => {
  const email = 'weekly-limit@example.test';
  await grantProSubscription(email, 30, 'test');
  for (let index = 0; index < 20; index += 1) {
    const usage = await consumeZynthrionMessage(email);
    assert.equal(usage.allowed, true);
  }
  const exhausted = await consumeZynthrionMessage(email);
  assert.equal(exhausted.allowed, false);
  assert.equal(exhausted.status, 429);
  assert.ok(exhausted.resetDays >= 1);
});

test('course mutations require the verified admin and video uploads are validated', async () => {
  const anonymous = await request('/api/admin/courses');
  const ordinary = await request('/api/admin/courses', { token: 'ordinary-token' });
  assert.equal(anonymous.status, 401);
  assert.equal(ordinary.status, 403);

  const catalogResponse = await request('/api/courses');
  const catalog = await catalogResponse.json();
  assert.equal(catalogResponse.status, 200);
  assert.deepEqual(
    catalog.courses.slice(0, 5).map((item) => [item.title, item.description, item.topics]),
    [
      ['Prompt Engineering', 'Shaping single or chained AI responses', 'Instructions, examples, formatting rules'],
      ['Context Engineering', 'Feeding the right data at the right time', 'RAG pipelines, memory, APIs, state'],
      ['Reverse Engineering', 'Working backward from a finished artifact', 'Binaries, network traffic, UI, hardware'],
      ['Chaos Engineering', 'Testing system resilience under stress', 'Production servers, network delays, faults'],
      ['Social Engineering', 'Exploiting human trust and habits', 'Communication, pretexting, psychology'],
    ],
  );
  const course = catalog.courses.find((item) => item.slug === 'prompt-engineering');
  assert.ok(course);

  const invalidType = new FormData();
  invalidType.append('courseId', course.id);
  invalidType.append('partNumber', '90');
  invalidType.append('title', 'Rejected unsafe upload');
  invalidType.append('video', new Blob(['not a video'], { type: 'text/html' }), 'lesson.html');
  const invalidTypeResponse = await request('/api/admin/courses/lessons', {
    token: 'admin-token',
    method: 'POST',
    body: invalidType,
  });
  assert.equal(invalidTypeResponse.status, 400);

  const invalidSignature = new FormData();
  invalidSignature.append('courseId', course.id);
  invalidSignature.append('partNumber', '90');
  invalidSignature.append('title', 'Rejected invalid video');
  invalidSignature.append('video', new Blob(['not an mp4'], { type: 'video/mp4' }), 'lesson.mp4');
  const invalidSignatureResponse = await request('/api/admin/courses/lessons', {
    token: 'admin-token',
    method: 'POST',
    body: invalidSignature,
  });
  assert.equal(invalidSignatureResponse.status, 400);

  const mp4Header = Buffer.from([0x00, 0x00, 0x00, 0x18, 0x66, 0x74, 0x79, 0x70, 0x69, 0x73, 0x6f, 0x6d]);
  const validUpload = new FormData();
  validUpload.append('courseId', course.id);
  validUpload.append('partNumber', '90');
  validUpload.append('title', 'Security Test Lesson');
  validUpload.append('notes', 'A test video lesson.');
  validUpload.append('video', new Blob([mp4Header], { type: 'video/mp4' }), 'lesson.mp4');
  const published = await request('/api/admin/courses/lessons', {
    token: 'admin-token',
    method: 'POST',
    body: validUpload,
  });
  const publishedData = await published.json();
  assert.equal(published.status, 201);
  const lesson = publishedData.course.lessons.find((item) => item.title === 'Security Test Lesson');
  assert.ok(lesson);
  createdCourseLessonId = lesson.id;
  assert.equal('videoFile' in lesson, false);
  const sessionId = 'c5713242-1789-484c-9a7a-244ac9a7ee31';
  const likeRequest = () => request(`/api/courses/lessons/${lesson.id}/like`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ sessionId }),
  });
  const firstLikeResponse = await likeRequest();
  const firstLike = await firstLikeResponse.json();
  assert.equal(firstLikeResponse.status, 200);
  assert.deepEqual(firstLike, { likes: 1, liked: true });

  const duplicateLikeResponse = await likeRequest();
  const duplicateLike = await duplicateLikeResponse.json();
  assert.equal(duplicateLikeResponse.status, 200);
  assert.deepEqual(duplicateLike, { likes: 1, liked: false });

  const catalogAfterLikes = await (await request('/api/courses')).json();
  const persistedLesson = catalogAfterLikes.courses
    .find((item) => item.id === course.id)
    .lessons.find((item) => item.id === lesson.id);
  assert.equal(persistedLesson.likes, 1);

  const videoResponse = await request(lesson.videoUrl);
  assert.equal(videoResponse.status, 200);
  assert.equal(videoResponse.headers.get('content-type'), 'video/mp4');
  assert.deepEqual(Buffer.from(await videoResponse.arrayBuffer()), mp4Header);

  const deletion = await request(`/api/admin/courses/lessons/${lesson.id}`, {
    token: 'admin-token',
    method: 'DELETE',
  });
  assert.equal(deletion.status, 200);
  createdCourseLessonId = null;
  assert.equal((await request(lesson.videoUrl)).status, 404);

  for (const [partNumber, videoUrl] of [
    [91, 'https://youtube.com/watch?v=dQw4w9WgXcQ'],
    [92, 'https://www.youtube.com/watch?v=dQw4w9WgXcQ'],
    [93, 'https://youtu.be/dQw4w9WgXcQ'],
  ]) {
    const youtubeLesson = new FormData();
    youtubeLesson.append('courseId', course.id);
    youtubeLesson.append('partNumber', String(partNumber));
    youtubeLesson.append('title', `YouTube Test Lesson ${partNumber}`);
    youtubeLesson.append('videoUrl', videoUrl);
    const youtubeResponse = await request('/api/admin/courses/lessons', {
      token: 'admin-token',
      method: 'POST',
      body: youtubeLesson,
    });
    const youtubeData = await youtubeResponse.json();
    assert.equal(youtubeResponse.status, 201);
    const createdLesson = youtubeData.course.lessons.find((item) => item.partNumber === partNumber);
    assert.equal(createdLesson.videoUrl, videoUrl);
    createdCourseLessonId = createdLesson.id;
    const youtubeDeletion = await request(`/api/admin/courses/lessons/${createdLesson.id}`, {
      token: 'admin-token',
      method: 'DELETE',
    });
    assert.equal(youtubeDeletion.status, 200);
    createdCourseLessonId = null;
  }

  const untrustedYoutube = new FormData();
  untrustedYoutube.append('courseId', course.id);
  untrustedYoutube.append('partNumber', '94');
  untrustedYoutube.append('title', 'Rejected untrusted YouTube URL');
  untrustedYoutube.append('videoUrl', 'https://youtube.com.evil.example/watch?v=dQw4w9WgXcQ');
  const untrustedYoutubeResponse = await request('/api/admin/courses/lessons', {
    token: 'admin-token',
    method: 'POST',
    body: untrustedYoutube,
  });
  assert.equal(untrustedYoutubeResponse.status, 400);
});

test('all catalog templates are priced at four or five dollars', async () => {
  const response = await request('/api/templates');
  const data = await response.json();
  assert.equal(response.status, 200);
  assert.equal(data.templates.length, 192);
  assert.ok(data.templates.every((template) => template.price === 4 || template.price === 5));
  assert.ok(data.templates.every((template) => !('files' in template)));
});

test('JSON endpoints stay unframeable while HTML previews allow trusted local origins', async () => {
  const health = await request('/api/health', {
    headers: { Origin: 'https://site-vault-ai.web.app' },
  });
  assert.equal(health.headers.get('x-frame-options'), 'DENY');
  assert.match(health.headers.get('content-security-policy'), /frame-ancestors 'none'/);
  assert.equal(health.headers.get('access-control-allow-origin'), 'https://site-vault-ai.web.app');

  const template = TEMPLATES[0];
  const preview = await request(`/api/templates/${template.id}/preview`);
  assert.equal(preview.status, 200);
  assert.equal(preview.headers.get('x-frame-options'), null);
  const policy = preview.headers.get('content-security-policy');
  assert.match(policy, /frame-ancestors 'self'/);
  assert.match(policy, /http:\/\/localhost:5173/);
  assert.match(policy, /http:\/\/localhost:3001/);
  assert.match(policy, /https:\/\/site-vault-ai\.web\.app/);
  assert.match(policy, /https:\/\/site-vault-ai\.firebaseapp\.com/);
  const previewHtml = await preview.text();
  assert.match(previewHtml, /event\.target\.closest && event\.target\.closest\('a\[href\]'\)/);
  assert.match(previewHtml, /scrollIntoView\(\{ behavior: 'smooth' \}\)/);
  assert.match(previewHtml, /↑ Top \/ Reset/);

  const burst = await Promise.all(Array.from({ length: 21 }, () =>
    request(`/api/templates/${template.id}/preview`)));
  assert.ok(burst.every((response) => response.status === 200));
});

test('AI-generated sessions start at v1, cost five dollars, and bind to the creator', () => {
  const session = createGeneratedSession({
    projectName: 'Security Test AI Site',
    prompt: 'Create a test site.',
    provider: 'groq',
    files: {
      'index.html': '<!doctype html><html><body>Generated</body></html>',
      'styles.css': 'body { color: #111; }',
      'app.js': 'document.body.dataset.ready = "true";',
    },
  }, { ownerUid: 'security-test-owner' });
  createdSessionIds.push(session.id);
  assert.equal(session.price, 5);
  assert.equal(session.ownerUid, 'security-test-owner');
  assert.equal(session.history.length, 1);
  assert.equal(session.history[0].version, 1);
  assert.equal('files' in session, false);
});

test('session metadata never returns clean source, and cross-account operations are denied', async () => {
  const template = TEMPLATES[0];
  const session = createSession(template, { ownerUid: 'security-test-owner' });
  createdSessionIds.push(session.id);

  const ownerRead = await request(`/api/sessions/${session.id}`, { token: 'owner-token' });
  const ownerData = await ownerRead.json();
  assert.equal(ownerRead.status, 200);
  assert.equal('files' in ownerData.session, false);
  assert.equal(JSON.stringify(ownerData).includes(template.files['index.html']), false);

  const otherRead = await request(`/api/sessions/${session.id}`, { token: 'other-token' });
  const otherDelete = await request(`/api/sessions/${session.id}`, { token: 'other-token', method: 'DELETE' });
  const otherPreview = await request(`/api/preview/${session.id}`, { token: 'other-token' });
  assert.equal(otherRead.status, 403);
  assert.equal(otherDelete.status, 403);
  assert.equal(otherPreview.status, 403);

  const preview = await request(`/api/preview/${session.id}`, { token: 'owner-token' });
  const previewHtml = await preview.text();
  assert.equal(preview.status, 200);
  assert.match(previewHtml, /SiteVault Preview • Buy \(\$4–\$5\) to Unlock Clean Source/);
  assert.match(preview.headers.get('content-security-policy'), /default-src 'none'/);
  assert.equal(preview.headers.get('x-frame-options'), null);

  const nestedPreview = await request(`/api/sessions/${session.id}/preview`, { token: 'owner-token' });
  assert.equal(nestedPreview.status, 200);
  assert.equal(nestedPreview.headers.get('x-frame-options'), null);

  const rawSession = getRawSession(session.id);
  rawSession.paid = true;
  rawSession.ownerUid = null;
  rawSession.purchaserUid = null;
  const ownerlessPaidPreview = await request(`/api/preview/${session.id}`);
  assert.equal(ownerlessPaidPreview.status, 401);
});

test('invalid UUIDs are rejected before session lookup and downloads require auth', async () => {
  const invalid = await request('/api/sessions/not-a-uuid', { token: 'owner-token' });
  const invalidDownload = await request('/api/sessions/not-a-uuid/download', { token: 'owner-token' });
  const unauthenticatedDownload = await request(`/api/sessions/${createdSessionIds[0]}/download`);
  assert.equal(invalid.status, 400);
  assert.equal(invalidDownload.status, 400);
  assert.equal(unauthenticatedDownload.status, 401);
});

test('only an admin-created 100% promo unlocks free checkout and its ZIP contains clean files', async () => {
  const session = createSession(getTemplateById(TEMPLATES[0].id), { ownerUid: 'security-test-owner' });
  createdSessionIds.push(session.id);

  const partialCode = `HALF${Date.now().toString().slice(-6)}`;
  const freeCode = `FREE${Date.now().toString().slice(-6)}`;
  createdPromoCodes.push(partialCode, freeCode);
  for (const [code, amount] of [[partialCode, 50], [freeCode, 100]]) {
    const createPromo = await request('/api/admin/promos', {
      token: 'admin-token',
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code, discountType: 'percent', amount, maxUses: 1 }),
    });
    assert.equal(createPromo.status, 201);
  }

  const validation = await request('/api/promos/validate', {
    token: 'owner-token',
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ sessionId: session.id, code: partialCode }),
  });
  const validationData = await validation.json();
  assert.equal(validation.status, 200);
  assert.equal(validationData.quote.finalPrice, session.price / 2);

  const unpaidDownload = await request(`/api/sessions/${session.id}/download`, { token: 'owner-token' });
  assert.equal(unpaidDownload.status, 403);

  const partialCheckout = await request(`/api/sessions/${session.id}/checkout-promo`, {
    token: 'owner-token',
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ promoCode: partialCode }),
  });
  assert.equal(partialCheckout.status, 400);

  const freeCheckout = await request(`/api/sessions/${session.id}/checkout-promo`, {
    token: 'owner-token',
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ promoCode: freeCode }),
  });
  const checkoutData = await freeCheckout.json();
  assert.equal(freeCheckout.status, 200);
  assert.equal(checkoutData.session.finalPrice, 0);
  assert.equal(checkoutData.session.paid, true);

  const download = await request(`/api/sessions/${session.id}/download`, { token: 'owner-token' });
  assert.equal(download.status, 200);
  const zip = await JSZip.loadAsync(Buffer.from(await download.arrayBuffer()));
  assert.deepEqual(Object.keys(zip.files).sort(), ['LICENSE.txt', 'app.js', 'index.html', 'styles.css']);
  const source = await zip.file('index.html').async('string');
  const license = await zip.file('LICENSE.txt').async('string');
  assert.equal(source, getRawSession(session.id).versions[0].files['index.html']);
  assert.equal(
    license,
    'Licensed exclusively to owner@example.test via SiteVault. Redistribution, resale, or public GitHub re-uploading is prohibited.',
  );
});

test('Gumroad settings are admin-only and webhook secret gates paid unlocks', async () => {
  const deniedSettings = await request('/api/admin/payment-settings', {
    token: 'ordinary-token',
  });
  assert.equal(deniedSettings.status, 403);

  const secret = 'sv-gumroad-webhook-secret-123456789';
  const saveSettings = await request('/api/admin/payment-settings', {
    token: 'admin-token',
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      gumroadProductLink: 'https://sitevault.gumroad.com/l/sitevault',
      webhookSecret: secret,
    }),
  });
  const settingsData = await saveSettings.json();
  assert.equal(saveSettings.status, 200);
  assert.equal(settingsData.settings.webhookSecretConfigured, true);
  assert.equal(JSON.stringify(settingsData).includes(secret), false);

  const session = createSession(getTemplateById(TEMPLATES[1].id), { ownerUid: 'security-test-owner' });
  createdSessionIds.push(session.id);
  const checkoutResponse = await request(`/api/sessions/${session.id}/gumroad-checkout`, {
    token: 'owner-token',
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({}),
  });
  const checkoutData = await checkoutResponse.json();
  assert.equal(checkoutResponse.status, 200);
  const checkoutUrl = new URL(checkoutData.checkoutUrl);
  const intentId = checkoutUrl.searchParams.get('intent_id');
  assert.ok(intentId);

  const payload = new URLSearchParams({
    'url_params[session_id]': session.id,
    'url_params[uid]': 'security-test-owner',
    'url_params[intent_id]': intentId,
    email: 'owner@example.test',
    sale_id: 'gumroad-sale-security-test',
    price: String(session.price * 100),
    currency: 'usd',
    product_permalink: 'sitevault',
  });
  const invalidSecret = await request('/api/webhooks/gumroad?token=wrong-secret', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: payload.toString(),
  });
  assert.equal(invalidSecret.status, 401);
  assert.equal(getRawSession(session.id).paid, false);

  const validWebhook = await request(`/api/webhooks/gumroad?token=${secret}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: payload.toString(),
  });
  const webhookData = await validWebhook.json();
  assert.equal(validWebhook.status, 200);
  assert.equal(webhookData.session.paid, true);
  assert.equal(webhookData.session.receiptId, 'gumroad-sale-security-test');

  const download = await request(`/api/sessions/${session.id}/download`, { token: 'owner-token' });
  assert.equal(download.status, 200);
  const zip = await JSZip.loadAsync(Buffer.from(await download.arrayBuffer()));
  assert.deepEqual(Object.keys(zip.files).sort(), ['LICENSE.txt', 'app.js', 'index.html', 'styles.css']);
});

test('SSRF checks reject local custom endpoints and API error redaction hides keys', async () => {
  await assert.rejects(discoverProviderModels({
    provider: 'custom',
    apiKey: 'secret-key',
    customBaseUrl: 'http://127.0.0.1:8080/v1',
  }), /public HTTPS/);
  await assert.rejects(discoverProviderModels({
    provider: 'custom',
    apiKey: 'secret-key',
    customBaseUrl: 'https://[::1]:443/v1',
  }), /private|local|restricted|public HTTPS/i);
  assert.equal(
    redactErrorMessage('Provider rejected secret-key at https://host/?api_key=secret-key', ['secret-key']),
    'Provider rejected [redacted] at https://host/?api_key=[redacted]',
  );

  const secret = 'sv-security-test-secret';
  const verifyResponse = await request('/api/ai/verify', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      provider: 'custom',
      apiKey: secret,
      baseUrl: 'http://127.0.0.1:8080/v1',
    }),
  });
  const verifyData = await verifyResponse.json();
  assert.equal(verifyResponse.status, 400);
  assert.equal(JSON.stringify(verifyData).includes(secret), false);

  const coachSecret = 'sv-prompt-coach-secret';
  const coachResponse = await request('/api/ai/prompt-coach', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      prompt: 'Build a simple website.',
      vault: [{
        id: 'custom-test',
        provider: 'custom',
        apiKey: coachSecret,
        baseUrl: 'http://127.0.0.1:8080/v1',
      }],
    }),
  });
  const coachData = await coachResponse.json();
  assert.equal(coachResponse.status, 502);
  assert.equal(JSON.stringify(coachData).includes(coachSecret), false);
});

test('legacy demo checkout route is removed', async () => {
  const session = createSession(TEMPLATES[0], { ownerUid: 'security-test-owner' });
  createdSessionIds.push(session.id);
  const response = await request(`/api/sessions/${session.id}/checkout`, {
    token: 'owner-token',
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({}),
  });
  assert.equal(response.status, 404);
});
