export const MODAL_SAFETY_MARKER = '/* SITEVAULT_MODAL_SAFETY_V1 */';
export const MODAL_SAFETY_CSS = '[hidden], .hidden { display: none !important; }';

export const MODAL_SAFETY_SCRIPT = `${MODAL_SAFETY_MARKER}
(() => {
  const modalSelector = 'dialog, [role="dialog"], [aria-modal="true"], .modal, .modal-overlay, .modal-backdrop, .drawer, [data-modal]';
  const closeSelector = 'button, [role="button"], a, [aria-label*="close" i], [data-close], .close-modal, .modal-close';
  const watched = new WeakSet();

  const hide = (modal) => {
    if (!modal) return;
    if (modal.style.display !== 'none') modal.style.display = 'none';
    if (modal.getAttribute('aria-hidden') !== 'true') modal.setAttribute('aria-hidden', 'true');
    if (!modal.hidden) modal.hidden = true;
  };
  const show = (modal) => {
    if (!modal) return;
    if (modal.hidden) modal.hidden = false;
    if (modal.classList.contains('hidden')) modal.classList.remove('hidden');
    if (modal.style.display) modal.style.removeProperty('display');
    if (modal.getAttribute('aria-hidden') !== 'false') modal.setAttribute('aria-hidden', 'false');
  };
  const observer = typeof MutationObserver === 'function'
    ? new MutationObserver((records) => {
      for (const record of records) {
        const modal = record.target;
        if (record.attributeName === 'hidden' && !modal.hidden) {
          show(modal);
        } else if (record.attributeName === 'class' &&
            record.oldValue?.split(/\\s+/).includes('hidden') &&
            !modal.classList.contains('hidden')) {
          show(modal);
        } else if (record.attributeName === 'style' &&
            modal.style.display !== 'none' &&
            modal.getAttribute('aria-hidden') === 'true') {
          show(modal);
        } else if (record.attributeName === 'class' && modal.classList.contains('hidden')) {
          hide(modal);
        } else if (record.attributeName === 'style' && modal.style.display === 'none') {
          hide(modal);
        } else if (record.attributeName === 'aria-hidden' && modal.getAttribute('aria-hidden') === 'true') {
          hide(modal);
        } else if (modal.hidden || modal.classList.contains('hidden') || modal.style.display === 'none') {
          hide(modal);
        } else if (modal.getAttribute('aria-hidden') === 'true') {
          show(modal);
        }
      }
    })
    : null;
  const watch = (modal) => {
    if (!observer || !modal || watched.has(modal)) return;
    watched.add(modal);
    observer.observe(modal, {
      attributes: true,
      attributeFilter: ['hidden', 'class', 'style', 'aria-hidden'],
      attributeOldValue: true,
    });
  };

  document.querySelectorAll(modalSelector).forEach(watch);
  document.addEventListener('click', (event) => {
    const target = event.target instanceof Element ? event.target : event.target?.parentElement;
    if (!target) return;
    const backdrop = target.closest('.modal, .modal-overlay, .modal-backdrop, [data-modal-backdrop]');
    if (backdrop === target) {
      hide(backdrop);
      return;
    }
    const close = target.closest(closeSelector);
    if (!close) return;
    const label = close.getAttribute('aria-label') || '';
    const explicitClose = close.matches('[data-close], .close-modal, .modal-close') || /close/i.test(label);
    if (!explicitClose && !/[×]|&times;|\\bclose\\b/i.test(close.textContent || '')) return;
    const dialog = close.closest('dialog, [role="dialog"], [aria-modal="true"]');
    const overlay = close.closest('.modal, .modal-overlay, .modal-backdrop, .drawer, [data-modal]');
    if (overlay) hide(overlay);
    if (dialog && dialog !== overlay) hide(dialog);
    if (!overlay && !dialog) hide(close.closest(modalSelector));
  }, true);
  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape') return;
    document.querySelectorAll(modalSelector).forEach((modal) => {
      if (!modal.hidden && modal.getAttribute('aria-hidden') !== 'true' &&
          !modal.classList.contains('hidden') && getComputedStyle(modal).display !== 'none') {
        hide(modal);
      }
    });
  }, true);
})();`;
export const ACCESSIBILITY_BADGE_MARKER = '<!-- SITEVAULT_ACCESSIBILITY_SAFETY_V1 -->';

const SECRET_PATTERNS = [
  { label: 'OpenAI/provider key', regex: /\bsk-[A-Za-z0-9_-]{20,}\b/g },
  { label: 'Google API key', regex: /\bAIza[0-9A-Za-z_-]{30,}\b/g },
  { label: 'GitHub token', regex: /\bgh[pousr]_[A-Za-z0-9]{30,}\b/g },
  { label: 'Private key block', regex: /-----BEGIN (?:RSA |EC )?PRIVATE KEY-----/g },
];

export function auditTemplateHtml(html = '') {
  const source = String(html);
  const issues = [];
  let fixedHtml = source;

  if (!/<title>\s*[^<]+<\/title>/i.test(fixedHtml)) {
    issues.push({
      code: 'missing-title',
      severity: 'warning',
      message: 'Missing non-empty <title> element.',
    });
    if (/<head[^>]*>/i.test(fixedHtml)) {
      fixedHtml = fixedHtml.replace(/<head([^>]*)>/i, '<head$1>\n  <title>SiteVault AI Page</title>');
    }
  }

  let missingAltCount = 0;
  fixedHtml = fixedHtml.replace(/<img\b([^>]*)>/gi, (match, attrs) => {
    if (/\balt\s*=/i.test(attrs)) return match;
    missingAltCount += 1;
    return `<img${attrs} alt="Descriptive image">`;
  });
  if (missingAltCount > 0) {
    issues.push({
      code: 'missing-alt',
      severity: 'warning',
      message: `${missingAltCount} image(s) missing alt text.`,
    });
  }

  const headingLevels = [...source.matchAll(/<h([1-6])\b/gi)].map((m) => Number(m[1]));
  for (let i = 1; i < headingLevels.length; i += 1) {
    if (headingLevels[i] - headingLevels[i - 1] > 1) {
      issues.push({
        code: 'skipped-heading',
        severity: 'info',
        message: `Heading jumps from h${headingLevels[i - 1]} to h${headingLevels[i]}.`,
      });
      break;
    }
  }

  let redactedCount = 0;
  for (const pattern of SECRET_PATTERNS) {
    fixedHtml = fixedHtml.replace(pattern.regex, () => {
      redactedCount += 1;
      return '[REDACTED_BY_SITEVAULT_SAFETY]';
    });
  }
  if (redactedCount > 0) {
    issues.push({
      code: 'exposed-secret',
      severity: 'critical',
      message: `Redacted ${redactedCount} possible API key(s) or secret(s) before export.`,
    });
  }

  const score = Math.max(
    0,
    100 - issues.reduce((total, item) => {
      if (item.severity === 'critical') return total + 40;
      if (item.severity === 'warning') return total + 15;
      return total + 5;
    }, 0)
  );

  return { score, issues, redactedCount, fixedHtml };
}

export function attachTemplateSafetyBadge(html = '', options = {}) {
  const { license = 'All Rights Reserved', aiAssisted = true } = options;
  const audit = auditTemplateHtml(html);
  if (audit.fixedHtml.includes(ACCESSIBILITY_BADGE_MARKER)) {
    return { ...audit, html: audit.fixedHtml, license, aiAssisted };
  }

  const metaTags = [
    ACCESSIBILITY_BADGE_MARKER,
    `<meta name="sitevault-license" content="${String(license).replace(/"/g, '&quot;')}">`,
    `<meta name="sitevault-ai-assisted" content="${aiAssisted ? 'true' : 'false'}">`,
    `<meta name="sitevault-a11y-score" content="${audit.score}">`,
  ].join('\n  ');

  const stampedHtml = /<\/head>/i.test(audit.fixedHtml)
    ? audit.fixedHtml.replace(/<\/head>/i, `  ${metaTags}\n</head>`)
    : `${metaTags}\n${audit.fixedHtml}`;

  return { ...audit, html: stampedHtml, license, aiAssisted };
}
