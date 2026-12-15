import React, { useEffect, useRef, useState } from 'react';
import { Bot, ImagePlus, Send, Sparkles, X } from 'lucide-react';
import { apiUrl } from '../api.js';
import { apiRequest } from '../api.js';

const ENGINES = [
  ['Zynthrion Coder', 'Code generation, scripts, and web components'],
  ['Zynthrion DeepLogic', 'Debugging, errors, math, and step-by-step reasoning'],
  ['Zynthrion Vision', 'Screenshots and image understanding'],
  ['Zynthrion Ultra', 'General chat, writing, and long context'],
];

export default function ZynthrionChat({ authUser, subscription, onSubscribe, onOpenAuth, onBack }) {
  const [messages, setMessages] = useState([]);
  const [prompt, setPrompt] = useState('');
  const [imageDataUrl, setImageDataUrl] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [sessionId, setSessionId] = useState('');
  const [previewHtml, setPreviewHtml] = useState('');
  const [previewLoading, setPreviewLoading] = useState(false);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, busy]);

  const attachScreenshot = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!/^image\/(png|jpeg|webp|gif)$/i.test(file.type)) {
      setError('Attach a PNG, JPEG, WebP, or GIF screenshot.');
      return;
    }
    if (file.size > 8 * 1024 * 1024) {
      setError('Screenshot must be smaller than 8 MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => setImageDataUrl(typeof reader.result === 'string' ? reader.result : '');
    reader.onerror = () => setError('Could not read the screenshot.');
    reader.readAsDataURL(file);
  };

  const sendMessage = async (event) => {
    event.preventDefault();
    if (!prompt.trim() || busy) return;
    setBusy(true);
    setError('');
    const userMessage = { role: 'user', content: prompt.trim(), imageDataUrl };
    setMessages((current) => [...current, userMessage]);
    setPrompt('');
    setImageDataUrl('');
    try {
      const idToken = await window.siteVaultAuth.getIdToken();
      const data = await apiRequest('/api/zynthrion/edit-template', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${idToken}`,
        },
        body: JSON.stringify({
          prompt: userMessage.content,
          sessionId: sessionId || undefined,
        }),
      });
      setSessionId(data.sessionId);
      setPreviewLoading(true);
      const previewResponse = await apiRequest(
        `/api/preview/${data.sessionId}?v=${data.session?.currentIndex ? data.session.history[data.session.currentIndex].version : 1}&paid=0`,
        { headers: { Authorization: `Bearer ${idToken}` } }
      );
      if (typeof previewResponse === 'string') setPreviewHtml(previewResponse);
      else setPreviewHtml('');
      setPreviewLoading(false);
      setMessages((current) => [...current, {
        role: 'assistant',
        content: data.summary || 'Updated the live preview.',
        engine: 'Coder',
      }]);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusy(false);
    }
  };

  const isActive = Boolean(subscription?.active) ||
    authUser?.email?.toLowerCase() === 'arinbappu@gmail.com';
  if (!authUser || !isActive) {
    return (
      <main className="sv-zynthrion-shell">
        <header className="sv-nav">
          <div className="sv-container sv-nav-inner">
            <button type="button" className="sv-brand" onClick={onBack}>
              <span className="sv-brand-mark">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true"><circle cx="12" cy="12" r="3" /><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M18.4 5.6l-2.1 2.1M7.7 16.3l-2.1 2.1" /></svg>
              </span>
              <span>Zynthrion AI</span>
            </button>
            <button type="button" className="btn btn-outline sv-zynthrion-back" onClick={onBack}>← Back to Marketplace</button>
          </div>
        </header>
        <div className="sv-container sv-zynthrion-paywall-wrap">
          <section className="sv-zynthrion-paywall">
            <span className="sv-zynthrion-kicker"><Sparkles size={14} /> Subscribers-only</span>
            <h1>Zynthrion <em>Pro</em></h1>
            <p>A calm, senior-engineering AI assistant for code, debugging, screenshots, and deep reasoning.</p>
            <div className="sv-zynthrion-engines">
              {ENGINES.map(([name, copy]) => (
                <article key={name}>
                  <Bot size={18} />
                  <div><strong>{name}</strong><span>{copy}</span></div>
                </article>
              ))}
            </div>
            <button
              type="button"
              className="btn btn-primary"
              onClick={authUser ? onSubscribe : onOpenAuth}
            >
              {authUser ? 'Subscribe via Gumroad' : 'Sign in to Subscribe'}
            </button>
          </section>
        </div>
      </main>
    );
  }

  return (
    <main className="sv-zynthrion-shell">
      <header className="sv-nav">
        <div className="sv-container sv-nav-inner">
          <button type="button" className="sv-brand" onClick={onBack}>
            <span className="sv-brand-mark">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true"><circle cx="12" cy="12" r="3" /><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M18.4 5.6l-2.1 2.1M7.7 16.3l-2.1 2.1" /></svg>
            </span>
            <span>Zynthrion AI</span>
          </button>
          <button type="button" className="btn btn-outline sv-zynthrion-back" onClick={onBack}>← Back to Marketplace</button>
          <span className="sv-zynthrion-pro-badge">PRO</span>
        </div>
      </header>
      <div className="sv-zynthrion-chat sv-zynthrion-split">
        <section className="sv-zynthrion-chat-column">
        <div className="sv-zynthrion-messages" aria-live="polite">
          {!messages.length && (
            <div className="sv-zynthrion-empty">
              <span className="sv-zynthrion-empty-mark"><Bot size={28} /></span>
              <h1>What are we building?</h1>
              <p>Ask Zynthrion to write code, diagnose an error, review a screenshot, or reason through a problem.</p>
            </div>
          )}
          {messages.map((message, index) => (
            <article key={`${message.role}-${index}`} className={`sv-zynthrion-message ${message.role}`}>
              <div className="sv-zynthrion-message-meta">
                <strong>{message.role === 'assistant' ? 'Zynthrion' : 'You'}</strong>
                {message.engine && <span className="sv-zynthrion-engine">{message.engine}</span>}
              </div>
              {message.imageDataUrl && (
                <img className="sv-zynthrion-attachment" src={message.imageDataUrl} alt="Attached screenshot" />
              )}
              <div className="sv-zynthrion-content">
                {message.content
                  .replace(/```[\s\S]*?```/g, '[Live preview updated]')
                  .split(/\n{2,}/)
                  .map((part, partIndex) => <p key={partIndex}>{part}</p>)}
              </div>
            </article>
          ))}
          {busy && <div className="sv-zynthrion-thinking"><span /><span /><span /> Zynthrion is reasoning…</div>}
          <div ref={messagesEndRef} />
        </div>
        {error && <div className="sv-zynthrion-error" role="alert">{error}</div>}
        {imageDataUrl && (
          <div className="sv-zynthrion-image-preview">
            <img src={imageDataUrl} alt="Screenshot preview" />
            <button type="button" aria-label="Remove screenshot" onClick={() => setImageDataUrl('')}><X size={14} /></button>
          </div>
        )}
        <form className="sv-zynthrion-composer" onSubmit={sendMessage}>
          <label className="sv-zynthrion-attach" title="Attach screenshot">
            <ImagePlus size={18} />
            <input type="file" accept="image/png,image/jpeg,image/webp,image/gif" onChange={attachScreenshot} />
          </label>
          <textarea
            value={prompt}
            onChange={(event) => setPrompt(event.target.value)}
            maxLength={6000}
            placeholder="Message Zynthrion…"
            rows={2}
          />
          <button type="submit" disabled={busy || !prompt.trim()} aria-label="Send message">
            <Send size={18} />
          </button>
        </form>
        </section>
        <section className="sv-zynthrion-preview-column">
          <div className="sv-zynthrion-preview-head">
            <div>
              <span>LIVE APP PREVIEW</span>
              <strong>{previewLoading ? 'Updating…' : 'Interactive preview'}</strong>
            </div>
            {sessionId && (
              <button
                type="button"
                className="btn btn-primary"
                onClick={async () => {
                  try {
                    const idToken = await window.siteVaultAuth.getIdToken();
                    const data = await apiRequest(`/api/sessions/${sessionId}/gumroad-checkout`, {
                      method: 'POST',
                      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${idToken}` },
                      body: JSON.stringify({}),
                    });
                    if (data.checkoutUrl) window.location.assign(data.checkoutUrl);
                  } catch (requestError) {
                    setError(requestError.message);
                  }
                }}
              >
                Save to My Projects / Buy Clean ZIP ($5)
              </button>
            )}
          </div>
          {previewHtml ? (
            <iframe
              title="Zynthrion live app preview"
              srcDoc={previewHtml}
              sandbox="allow-scripts allow-forms allow-modals"
            />
          ) : (
            <div className="sv-zynthrion-preview-empty">
              <Bot size={28} />
              <p>Your live visual preview will appear here.</p>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
