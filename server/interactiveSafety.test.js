import test from 'node:test';
import assert from 'node:assert/strict';
import {
  MODAL_SAFETY_MARKER,
  MODAL_SAFETY_SCRIPT,
  auditTemplateHtml,
  attachTemplateSafetyBadge,
} from './interactiveSafety.js';

test('preserves modal safety marker', () => {
  assert.ok(MODAL_SAFETY_SCRIPT.includes(MODAL_SAFETY_MARKER));
});

test('fixes missing title and alt text and redacts leaked keys', () => {
  const fakeKey = `AIza${'A'.repeat(35)}`;
  const raw = `<html><head></head><body><h1>Hi</h1><h3>Jump</h3><img src="pic.png"><p>${fakeKey}</p></body></html>`;
  const result = attachTemplateSafetyBadge(raw, { license: 'Custom', aiAssisted: true });

  assert.match(result.html, /<title>SiteVault AI Page<\/title>/);
  assert.match(result.html, /alt="Descriptive image"/);
  assert.doesNotMatch(result.html, new RegExp(fakeKey));
  assert.match(result.html, /\[REDACTED_BY_SITEVAULT_SAFETY\]/);
  assert.match(result.html, /name="sitevault-ai-assisted" content="true"/);
  assert.equal(result.redactedCount, 1);
  assert.equal(auditTemplateHtml(raw).issues.length, 4);
});
