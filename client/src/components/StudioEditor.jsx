import React, { useState, useEffect, useRef } from 'react';
import { downloadProjectZip } from '../authenticatedDownload.js';
import { apiRequest, apiUrl } from '../api.js';
import {
  ArrowLeft,
  Undo2,
  Redo2,
  Lock,
  Unlock,
  Download,
  Send,
  Monitor,
  Tablet,
  Smartphone,
  RotateCcw,
  Settings,
  Sparkles,
  ShieldAlert,
  KeyRound,
} from 'lucide-react';

const PROMPT_SUGGESTIONS = [
  {
    group: 'Visual & Copy',
    text: 'Rename the brand to "Apex Studio" and switch the accent color to emerald green',
  },
  {
    group: 'Button Action',
    text: 'Make clicking the main hero CTA button open a sleek popup modal with a discount code "LAUNCH20"',
  },
  {
    group: 'Visual & Banner',
    text: 'Add a dismissible top announcement banner offering a free 15-minute consultation',
  },
  {
    group: 'Button Action',
    text: 'Make every secondary button show a confirmation toast message at the bottom of the page',
  },
];

export default function StudioEditor({
  session,
  onUpdateSession,
  onBack,
  aiConfig,
  authUser,
  onOpenApiKeyModal,
  onOpenCheckout,
  onOpenAuthModal,
  projectError,
  subscription,
}) {
  const [prompt, setPrompt] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [lastSummary, setLastSummary] = useState(null);
  const [routeBadge, setRouteBadge] = useState(null);
  const [device, setDevice] = useState('desktop');
  const [downloading, setDownloading] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [isCancelling, setIsCancelling] = useState(false);
  const [previewHtml, setPreviewHtml] = useState('');
  const [previewError, setPreviewError] = useState('');
  const editAbortControllerRef = useRef(null);
  const editStartedAtRef = useRef(0);

  const activeVersion = session.history?.[session.currentIndex];
  const hasConfiguredKey = (aiConfig.vault || []).some((entry) => Boolean(entry.apiKey?.trim()));
  const isZynthrionPro = Boolean(subscription?.active) ||
    authUser?.email?.toLowerCase() === 'arinbappu@gmail.com';
  const previewSrc = apiUrl(`/api/preview/${session.id}?v=${activeVersion?.version || 1}&idx=${session.currentIndex}&paid=${session.paid ? 1 : 0}&t=${encodeURIComponent(session.updatedAt)}`);
  const elapsedLabel = `${Math.floor(elapsedSeconds / 60)}:${String(elapsedSeconds % 60).padStart(2, '0')}`;
  const remainingLabel = elapsedSeconds < 10
    ? `${Math.max(0, 10 - elapsedSeconds)}–${Math.max(0, 15 - elapsedSeconds)}s`
    : elapsedSeconds < 35
      ? `up to ${35 - elapsedSeconds}s`
      : 'backup models may add time';
  const progressMessage = isCancelling
    ? 'Stopping the current request...'
    : elapsedSeconds < 3
      ? 'Routing to your fastest saved key...'
      : elapsedSeconds < 10
        ? 'Generating updated HTML, CSS & JS...'
        : 'Finishing the edit and checking available backups...';

  useEffect(() => {
    if (!loading) return undefined;
    const timer = window.setInterval(() => {
      setElapsedSeconds(Math.floor((Date.now() - editStartedAtRef.current) / 1000));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [loading]);

  useEffect(() => () => editAbortControllerRef.current?.abort(), []);

  const getSessionHeaders = async (json = false) => {
    const headers = json ? { 'Content-Type': 'application/json' } : {};
    if (authUser?.uid) headers.Authorization = `Bearer ${await window.siteVaultAuth.getIdToken()}`;
    return headers;
  };

  useEffect(() => {
    let active = true;
    const controller = new AbortController();
    setPreviewHtml('');
    setPreviewError('');
    (async () => {
      try {
        const headers = {};
        if (authUser?.uid) headers.Authorization = `Bearer ${await window.siteVaultAuth.getIdToken()}`;
        const response = await fetch(previewSrc, { headers, signal: controller.signal });
        if (!response.ok) {
          const text = await response.text();
          throw new Error(text || 'Could not load the project preview.');
        }
        const html = await response.text();
        if (active) setPreviewHtml(html);
      } catch (requestError) {
        if (active && requestError.name !== 'AbortError') {
          setPreviewError(requestError.message || 'Could not load the project preview.');
        }
      }
    })();
    return () => {
      active = false;
      controller.abort();
    };
  }, [previewSrc, authUser?.uid]);

  const handleUndo = async () => {
    if (!session.canUndo || loading) return;
    setError(null);
    const res = await fetch(apiUrl(`/api/sessions/${session.id}/undo`), {
      method: 'POST',
      headers: await getSessionHeaders(),
    });
    const data = await res.json();
    if (res.ok && data.session) {
      onUpdateSession(data.session);
      setLastSummary(`Reverted to v${data.session.history[data.session.currentIndex].version}`);
    } else setError(data.error || 'Undo failed.');
  };

  const handleRedo = async () => {
    if (!session.canRedo || loading) return;
    setError(null);
    const res = await fetch(apiUrl(`/api/sessions/${session.id}/redo`), {
      method: 'POST',
      headers: await getSessionHeaders(),
    });
    const data = await res.json();
    if (res.ok && data.session) {
      onUpdateSession(data.session);
      setLastSummary(`Restored to v${data.session.history[data.session.currentIndex].version}`);
    } else setError(data.error || 'Redo failed.');
  };

  const handleRevertToIndex = async (index) => {
    if (loading) return;
    setError(null);
    const res = await fetch(apiUrl(`/api/sessions/${session.id}/revert`), {
      method: 'POST',
      headers: await getSessionHeaders(true),
      body: JSON.stringify({ index }),
    });
    const data = await res.json();
    if (res.ok && data.session) {
      onUpdateSession(data.session);
      setLastSummary(`Switched to v${data.session.history[data.session.currentIndex].version}`);
    } else setError(data.error || 'Could not restore this version.');
  };

  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z' && !e.shiftKey) {
        if (document.activeElement?.tagName !== 'TEXTAREA') {
          e.preventDefault();
          handleUndo();
        }
      } else if ((e.ctrlKey || e.metaKey) && (e.key.toLowerCase() === 'y' || (e.key.toLowerCase() === 'z' && e.shiftKey))) {
        if (document.activeElement?.tagName !== 'TEXTAREA') {
          e.preventDefault();
          handleRedo();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  const handleApplyEdit = async (e) => {
    e.preventDefault();
    if (!prompt.trim()) return;
    if (!isZynthrionPro) return;

    setLoading(true);
    setError(null);
    setLastSummary(null);
    setElapsedSeconds(0);
    setIsCancelling(false);
    editStartedAtRef.current = Date.now();
    const controller = new AbortController();
    editAbortControllerRef.current = controller;

    try {
      const data = await apiRequest('/api/zynthrion/edit-template', {
        method: 'POST',
        headers: await getSessionHeaders(true),
        signal: controller.signal,
        body: JSON.stringify({
          sessionId: session.id,
          prompt: prompt.trim(),
        }),
      });
      onUpdateSession(data.session);
      setLastSummary(data.summary);
      setRouteBadge(data.route);
      setPrompt('');
    } catch (err) {
      setError(controller.signal.aborted || err.name === 'AbortError'
        ? 'AI edit cancelled.'
        : err.message);
    } finally {
      if (editAbortControllerRef.current === controller) editAbortControllerRef.current = null;
      setIsCancelling(false);
      setLoading(false);
    }
  };

  const handleCancelEdit = () => {
    if (!editAbortControllerRef.current || isCancelling) return;
    setIsCancelling(true);
    editAbortControllerRef.current.abort();
  };

  const handleDownload = async () => {
    if (!authUser?.emailVerified) {
      onOpenAuthModal();
      setError('Sign in with a verified Firebase email account to download.');
      return;
    }
    setDownloading(true);
    setError(null);
    try {
      await downloadProjectZip(session.id, `${session.templateSlug}-v${activeVersion?.version || 1}.zip`);
    } catch (err) {
      setError(err.message);
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="sv-studio">
      <header className="sv-studio-top">
        <div className="sv-studio-left">
          <button className="btn btn-outline" onClick={onBack}>
            <ArrowLeft size={15} /> Catalog
          </button>
          <div>
            <strong style={{ fontSize: 15 }}>{session.projectName || session.templateName}</strong>
            <span className="sv-version-pill" style={{ marginLeft: 8 }}>
              v{activeVersion?.version || 1}
            </span>
          </div>
        </div>

        <div className="sv-studio-center">
          <button
            className="btn btn-outline"
            onClick={handleUndo}
            disabled={!session.canUndo || loading}
            title="Undo last AI edit (Ctrl+Z)"
          >
            <Undo2 size={15} /> Undo
          </button>
          <button
            className="btn btn-outline"
            onClick={handleRedo}
            disabled={!session.canRedo || loading}
            title="Redo edit (Ctrl+Y)"
          >
            <Redo2 size={15} /> Redo
          </button>

          <div style={{ display: 'flex', border: '1px solid #e2e7f0', borderRadius: 9, overflow: 'hidden', marginLeft: 6 }}>
            <button
              className={`btn ${device === 'desktop' ? 'btn-dark' : 'btn-ghost'}`}
              style={{ borderRadius: 0, padding: '7px 10px' }}
              onClick={() => setDevice('desktop')}
              title="Desktop View"
            >
              <Monitor size={15} />
            </button>
            <button
              className={`btn ${device === 'tablet' ? 'btn-dark' : 'btn-ghost'}`}
              style={{ borderRadius: 0, padding: '7px 10px' }}
              onClick={() => setDevice('tablet')}
              title="Tablet View"
            >
              <Tablet size={15} />
            </button>
            <button
              className={`btn ${device === 'mobile' ? 'btn-dark' : 'btn-ghost'}`}
              style={{ borderRadius: 0, padding: '7px 10px' }}
              onClick={() => setDevice('mobile')}
              title="Mobile View"
            >
              <Smartphone size={15} />
            </button>
          </div>
        </div>

        <div className="sv-studio-right">
          <button type="button" className="btn btn-outline" onClick={onOpenApiKeyModal}>
            {authUser ? <Settings size={15} /> : <KeyRound size={15} />}
            {authUser ? 'Settings' : 'API Keys'}
          </button>
          <span className={`sv-lock-pill ${session.paid ? 'unlocked' : 'locked'}`}>
            {session.paid ? <Unlock size={13} /> : <Lock size={13} />}
            {session.paid ? 'ZIP Unlocked' : 'Source & ZIP Locked'}
          </span>

          {session.paid ? (
            <button
              type="button"
              onClick={handleDownload}
              disabled={downloading}
              className="btn btn-emerald"
            >
              <Download size={15} /> {downloading ? 'Preparing ZIP...' : `Download ZIP (v${activeVersion?.version})`}
            </button>
          ) : (
            <button className="btn btn-primary" onClick={onOpenCheckout}>
              <Lock size={15} /> Buy & Download ZIP (${session.price})
            </button>
          )}
        </div>
      </header>

      <div className="sv-studio-body">
        <aside className="sv-sidebar">
          {/* Zynthrion Pro status */}
          <div className="sv-panel-box">
            <div className="sv-byok-row">
              <div>
                <div style={{ fontSize: 12, fontWeight: 700, color: '#5b6478' }}>ZYNTHRION PRO</div>
                <div style={{ fontSize: 13.5, fontWeight: 700, marginTop: 2 }}>
                  {isZynthrionPro
                    ? authUser?.email?.toLowerCase() === 'arinbappu@gmail.com'
                      ? 'Active · Unlimited Pro'
                      : `Active · ${subscription?.weeklyMessagesLeft ?? 20} / 20 weekly messages left`
                    : 'Subscription required'}
                </div>
              </div>
            </div>
          </div>

          {/* AI Prompt Editor */}
          {!isZynthrionPro && (
            <section className="sv-zynthrion-editor-lock">
              <Sparkles size={18} />
              <h3>Zynthrion Pro AI</h3>
              <p>Subscribe to Zynthrion Pro to Edit Websites with AI.</p>
              <div className="sv-zynthrion-plan-terms">
                <strong>Zynthrion Pro — 1 Month Access ($9 / month)</strong>
                <span>20 AI messages / week · resets every 7 days</span>
                <span>Includes Zynthrion AI Chat + Live Preview and AI Website Editing in Studio</span>
                <small>Source code ZIP export is purchased separately per template ($4–$5).</small>
              </div>
              <button
                type="button"
                className="btn btn-primary"
                onClick={async () => {
                  if (!authUser) {
                    onOpenAuthModal();
                    return;
                  }
                  try {
                    const data = await apiRequest('/api/zynthrion/checkout', {
                      method: 'POST',
                      headers: await getSessionHeaders(),
                    });
                    if (data.checkoutUrl) window.location.assign(data.checkoutUrl);
                  } catch (requestError) {
                    setError(requestError.message);
                  }
                }}
              >
                Subscribe to Zynthrion Pro
              </button>
            </section>
          )}
          <form onSubmit={handleApplyEdit} style={{ display: 'grid', gap: 10 }}>
            <label style={{ fontSize: 13, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 6 }}>
              <Sparkles size={14} color="#2563eb" /> Tell the AI what to change
            </label>
            <textarea
              className="sv-prompt-area"
              placeholder="Describe visual updates OR button actions, e.g. 'Change the hero button to purple and make clicking it open a booking popup form'"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              disabled={loading || !isZynthrionPro}
            />
            {loading && (
              <section className="sv-ai-progress-card" role="status" aria-label="AI edit progress">
                <div className="sv-ai-progress-heading">
                  <div className="sv-ai-progress-copy">
                    <span className="sv-ai-progress-mark"><Sparkles size={15} /></span>
                    <div>
                      <strong aria-live="polite">{progressMessage}</strong>
                      <span>Building your latest project version</span>
                    </div>
                  </div>
                  <button
                    type="button"
                    className="sv-ai-cancel-button"
                    onClick={handleCancelEdit}
                    disabled={isCancelling}
                  >
                    {isCancelling ? 'Stopping…' : 'Stop / Cancel'}
                  </button>
                </div>
                <div className="sv-ai-progress-track" aria-hidden="true">
                  <span />
                </div>
                <div className="sv-ai-progress-timing">
                  <span>Elapsed <strong>{elapsedLabel}</strong></span>
                  <span>Est. ~10–15s <small>({remainingLabel} remaining)</small></span>
                </div>
              </section>
            )}
            {error && <div className="sv-alert error" style={{ marginBottom: 0 }}>{error}</div>}
            {projectError && <div className="sv-alert error" style={{ marginBottom: 0 }}>{projectError}</div>}
            {lastSummary && (
              <div className="sv-alert success" style={{ marginBottom: 0 }}>
                Updated ZIP & Preview: {lastSummary}
              </div>
            )}
            {routeBadge && (
              <div className="sv-route-badge" role="status">
                <Sparkles size={13} />
                {aiConfig.autoPick
                  ? `Auto-picked ${routeBadge.providerName}${routeBadge.keyLabel ? ` (${routeBadge.keyLabel})` : ''}`
                  : `Using ${routeBadge.providerName}${routeBadge.keyLabel ? ` (${routeBadge.keyLabel})` : ''}`}
                {' • '}{routeBadge.model}
              </div>
            )}
            <button type="submit" className="btn btn-primary" disabled={loading || !prompt.trim() || !isZynthrionPro}>
              <Send size={14} /> {loading ? 'Applying Zynthrion Changes...' : 'Apply Zynthrion Edit'}
            </button>
          </form>

          {/* Prompt Suggestions */}
          <div>
            <div style={{ fontSize: 12, fontWeight: 700, color: '#5b6478', marginBottom: 4 }}>
              IDEAS FOR VISUALS & BUTTON ACTIONS
            </div>
            <div className="sv-chip-grid">
              {PROMPT_SUGGESTIONS.map((s, idx) => (
                <button
                  key={idx}
                  type="button"
                  className="sv-prompt-chip"
                  onClick={() => setPrompt(s.text)}
                >
                  <strong>{s.group}:</strong> {s.text}
                </button>
              ))}
            </div>
          </div>

          {/* Version & Undo History */}
          <div style={{ marginTop: 'auto' }}>
            <div style={{ fontSize: 12, fontWeight: 700, color: '#5b6478', marginBottom: 8 }}>
              VERSION HISTORY ({session.history.length}) — UPDATES ZIP LIVE
            </div>
            <div className="sv-history-list">
              {[...session.history].reverse().map((item) => (
                <div
                  key={item.version}
                  className={`sv-history-item ${item.isActive ? 'active' : ''}`}
                >
                  <div>
                    <strong>v{item.version}:</strong> {item.label}
                    {item.prompt && (
                      <div style={{ fontSize: 11.5, color: '#5b6478', marginTop: 2 }}>
                        “{item.prompt.slice(0, 72)}{item.prompt.length > 72 ? '...' : ''}”
                      </div>
                    )}
                  </div>
                  {!item.isActive && (
                    <button
                      type="button"
                      className="btn btn-outline"
                      style={{ padding: '4px 8px', fontSize: 11 }}
                      onClick={() => handleRevertToIndex(item.index)}
                    >
                      <RotateCcw size={11} /> Restore
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          {!session.paid && (
            <div className="sv-panel-box" style={{ background: '#fffbeb', borderColor: '#fde68a', fontSize: 12, color: '#92400e', display: 'flex', gap: 8 }}>
              <ShieldAlert size={16} style={{ flexShrink: 0, marginTop: 2 }} />
              <span>
                Source code viewing & ZIP export are locked until purchase. Test every button directly in the live preview panel.
              </span>
            </div>
          )}
        </aside>

        <section className="sv-viewport-area">
          <div className={`sv-device-frame ${device}`}>
            <div className="sv-browser-bar">
              <div className="sv-dots">
                <span /><span /><span />
              </div>
              <span className="mono" style={{ fontSize: 11.5 }}>
                {session.templateSlug}.sitevault.preview · v{activeVersion?.version || 1}
              </span>
              <span style={{ fontSize: 11.5, fontWeight: 600, color: session.paid ? '#059669' : '#d97706' }}>
                {session.paid ? 'Purchased' : 'Preview Locked'}
              </span>
            </div>
            <iframe
              key={previewSrc}
              title="Interactive Website Preview"
              srcDoc={previewHtml || '<!doctype html><html><body></body></html>'}
              className="sv-preview-iframe"
              sandbox="allow-scripts allow-forms allow-modals"
            />
            {previewError && <div className="sv-preview-error" role="alert">{previewError}</div>}
          </div>
        </section>
      </div>
    </div>
  );
}
