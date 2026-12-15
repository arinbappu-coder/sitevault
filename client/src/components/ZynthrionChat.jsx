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
  const [chatHistory, setChatHistory] = useState(() => {
    try {
      const key = `zynthrion_chats_${authUser?.email?.toLowerCase() || 'guest'}`;
      const saved = JSON.parse(localStorage.getItem(key) || '[]');
      return Array.isArray(saved) ? saved : [];
    } catch {
      return [];
    }
  });
  const [activeChatId, setActiveChatId] = useState('');
  const [weeklyMessagesLeft, setWeeklyMessagesLeft] = useState(
    typeof subscription?.weeklyMessagesLeft === 'number' ? subscription.weeklyMessagesLeft : 20
  );
  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, busy]);

  useEffect(() => {
    if (!authUser?.email) return;
    const key = `zynthrion_chats_${authUser.email.toLowerCase()}`;
    localStorage.setItem(key, JSON.stringify(chatHistory.slice(0, 30)));
  }, [chatHistory, authUser?.email]);

  const persistCurrentChat = (nextMessages) => {
    if (!nextMessages.length || !authUser?.email) return;
    const id = activeChatId || crypto.randomUUID?.() || `chat-${Date.now()}`;
    if (!activeChatId) setActiveChatId(id);
    const title = nextMessages.find((item) => item.role === 'user')?.content?.slice(0, 48) || 'New chat';
    setChatHistory((current) => [
      { id, title, updatedAt: new Date().toISOString(), messages: nextMessages },
      ...current.filter((chat) => chat.id !== id),
    ].slice(0, 30));
  };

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
      const buildIntent = /\b(build|create|design|make|edit|update|change|redesign|add|remove|replace|code|page|website|app|landing)\b/i.test(userMessage.content);
      if (buildIntent) {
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
        if (typeof data.subscription?.weeklyMessagesLeft === 'number') {
          setWeeklyMessagesLeft(data.subscription.weeklyMessagesLeft);
        }
        setSessionId(data.sessionId);
        setPreviewLoading(true);
        const previewResponse = await apiRequest(
          `/api/preview/${data.sessionId}?v=${data.session?.currentIndex ? data.session.history[data.session.currentIndex].version : 1}&paid=0`,
          { headers: { Authorization: `Bearer ${idToken}` } }
        );
        if (typeof previewResponse === 'string') setPreviewHtml(previewResponse);
        setPreviewLoading(false);
        const assistantMessage = {
          role: 'assistant',
          content: data.summary || 'Updated the live preview.',
          engine: 'Coder',
        };
        setMessages((current) => {
          const next = [...current, assistantMessage];
          persistCurrentChat(next);
          return next;
        });
      } else {
        const data = await apiRequest('/api/zynthrion/chat', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${idToken}`,
          },
          body: JSON.stringify({
            message: userMessage.content,
            history: messages.slice(-6),
            imageDataUrl: userMessage.imageDataUrl || null,
          }),
        });
        if (typeof data.subscription?.weeklyMessagesLeft === 'number') {
          setWeeklyMessagesLeft(data.subscription.weeklyMessagesLeft);
        }
        const assistantMessage = {
          role: 'assistant',
          content: data.answer,
          engine: data.engine,
        };
        setMessages((current) => {
          const next = [...current, assistantMessage];
          persistCurrentChat(next);
          return next;
        });
      }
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
            <div className="sv-zynthrion-plan-terms">
              <strong>Zynthrion Pro — 1 Month Access ($9 / month)</strong>
              <span>20 AI messages / week · resets every 7 days</span>
              <span>Includes Zynthrion AI Chat + Live Preview and AI Website Editing in Studio</span>
              <small>Source code ZIP export is purchased separately per template ($4–$5).</small>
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
          <span className="sv-zynthrion-pro-badge">
            {authUser?.email?.toLowerCase() === 'arinbappu@gmail.com'
              ? 'UNLIMITED · PRO'
              : `${weeklyMessagesLeft} / 20 weekly messages left`}
          </span>
        </div>
      </header>
      <div className="sv-zynthrion-chat sv-zynthrion-split">
        <aside className="sv-zynthrion-history">
          <button
            type="button"
            className="sv-zynthrion-new-chat"
            onClick={() => {
              setMessages([]);
              setSessionId('');
              setPreviewHtml('');
              setActiveChatId('');
              setError('');
            }}
          >
            <span>＋</span> New Chat
          </button>
          <div className="sv-zynthrion-history-label">Chat History</div>
          <div className="sv-zynthrion-history-list">
            {chatHistory.map((chat) => (
              <article className={activeChatId === chat.id ? 'active' : ''} key={chat.id}>
                <button
                  type="button"
                  onClick={() => {
                    setActiveChatId(chat.id);
                    setMessages(Array.isArray(chat.messages) ? chat.messages : []);
                  }}
                >
                  {chat.title}
                </button>
                <button
                  type="button"
                  className="sv-zynthrion-history-delete"
                  aria-label={`Delete ${chat.title}`}
                  onClick={() => {
                    setChatHistory((current) => current.filter((item) => item.id !== chat.id));
                    if (activeChatId === chat.id) {
                      setActiveChatId('');
                      setMessages([]);
                    }
                  }}
                >
                  <X size={13} />
                </button>
              </article>
            ))}
            {!chatHistory.length && <p>No saved chats yet.</p>}
          </div>
        </aside>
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
            onKeyDown={(event) => {
              if (event.key === 'Enter' && !event.shiftKey) {
                event.preventDefault();
                event.currentTarget.form?.requestSubmit();
              }
            }}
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
