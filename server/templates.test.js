import assert from 'node:assert/strict';
import test from 'node:test';
import { MODAL_SAFETY_CSS, MODAL_SAFETY_SCRIPT, MODAL_SAFETY_MARKER } from './interactiveSafety.js';
import { TEMPLATES } from './templates/index.js';

test('all 192 catalog templates have valid scripts and universal modal safeguards', () => {
  assert.equal(TEMPLATES.length, 192);
  assert.match(MODAL_SAFETY_SCRIPT, /document\.addEventListener\('click'/);
  assert.match(MODAL_SAFETY_SCRIPT, /event\.key !== 'Escape'/);
  assert.match(MODAL_SAFETY_SCRIPT, /aria-hidden/);
  assert.match(MODAL_SAFETY_SCRIPT, /style\.display = 'none'/);
  assert.match(MODAL_SAFETY_SCRIPT, /data-modal-backdrop/);
  new Function(MODAL_SAFETY_SCRIPT);

  for (const template of TEMPLATES) {
    assert.doesNotThrow(() => new Function(template.files['app.js']), template.id);
    assert.ok(template.files['app.js'].includes(MODAL_SAFETY_MARKER), template.id);
    assert.ok(template.files['styles.css'].includes(MODAL_SAFETY_CSS), template.id);
  }
});
