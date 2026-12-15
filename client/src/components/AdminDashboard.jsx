import React, { useCallback, useEffect, useState } from 'react';
import { ArrowLeft, BarChart3, Pause, Play, Plus, RefreshCw, ShieldCheck, Trash2 } from 'lucide-react';
import CoursesAdminPanel from './CoursesAdminPanel.jsx';
import { apiUrl } from '../api.js';

async function adminRequest(path, options = {}) {
  const token = await window.siteVaultAuth.getIdToken();
  const response = await fetch(apiUrl(path), {
    ...options,
    headers: {
      ...(options.body ? { 'Content-Type': 'application/json' } : {}),
      Authorization: `Bearer ${token}`,
      ...options.headers,
    },
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || 'Admin request failed.');
  return data;
}

export default function AdminDashboard({ onBack, user }) {
  const [stats, setStats] = useState(null);
  const [promos, setPromos] = useState([]);
  const [code, setCode] = useState('');
  const [discountType, setDiscountType] = useState('percent');
  const [amount, setAmount] = useState('');
  const [maxUses, setMaxUses] = useState('');
  const [paymentSettings, setPaymentSettings] = useState({ gumroadProductLink: '', webhookSecretConfigured: false, webhookEndpoint: '' });
  const [gumroadProductLink, setGumroadProductLink] = useState('');
  const [zynthrionGumroadUrl, setZynthrionGumroadUrl] = useState('');
  const [zynthrionPriceUsd, setZynthrionPriceUsd] = useState(9);
  const [zynthrionEmail, setZynthrionEmail] = useState('');
  const [webhookSecret, setWebhookSecret] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [tab, setTab] = useState('promos');

  const loadData = useCallback(async () => {
    const [statsData, promoData, paymentData] = await Promise.all([
      adminRequest('/api/admin/stats'),
      adminRequest('/api/admin/promos'),
      adminRequest('/api/admin/payment-settings'),
    ]);
    setStats(statsData);
    setPromos(promoData.promos || []);
    setPaymentSettings(paymentData.settings);
    setGumroadProductLink(paymentData.settings.gumroadProductLink || '');
    setZynthrionGumroadUrl(paymentData.settings.zynthrionGumroadUrl || '');
    setZynthrionPriceUsd(paymentData.settings.zynthrionPriceUsd ?? 9);
  }, []);

  useEffect(() => {
    let active = true;
    const refresh = async () => {
      try {
        await loadData();
        if (active) setError('');
      } catch (requestError) {
        if (active) setError(requestError.message);
      }
    };
    refresh();
    const timer = window.setInterval(refresh, 30_000);
    return () => {
      active = false;
      window.clearInterval(timer);
    };
  }, [loadData]);

  const handleCreate = async (event) => {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      await adminRequest('/api/admin/promos', {
        method: 'POST',
        body: JSON.stringify({
          code,
          discountType,
          amount: Number(amount),
          maxUses: maxUses === '' ? null : Number(maxUses),
        }),
      });
      setCode('');
      setAmount('');
      setMaxUses('');
      await loadData();
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusy(false);
    }
  };

  const updatePromo = async (promo, changes) => {
    setBusy(true);
    setError('');
    try {
      if (changes.delete) {
        await adminRequest(`/api/admin/promos/${encodeURIComponent(promo.code)}`, { method: 'DELETE' });
      } else {
        await adminRequest(`/api/admin/promos/${encodeURIComponent(promo.code)}`, {
          method: 'PATCH',
          body: JSON.stringify({ active: changes.active }),
        });
      }
      await loadData();
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusy(false);
    }
  };

  const savePaymentSettings = async (event) => {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      const data = await adminRequest('/api/admin/payment-settings', {
        method: 'POST',
        body: JSON.stringify({
          gumroadProductLink,
          webhookSecret,
          zynthrionGumroadUrl,
          zynthrionPriceUsd: Number(zynthrionPriceUsd),
        }),
      });
      setPaymentSettings(data.settings);
      setWebhookSecret('');
      setError('');
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusy(false);
    }
  };

  const grantZynthrion = async (email) => {
    const targetEmail = typeof email === 'string' ? email : zynthrionEmail;
    if (!targetEmail.trim()) return;
    setBusy(true);
    setError('');
    try {
      await adminRequest('/api/admin/zynthrion/grant', {
        method: 'POST',
        body: JSON.stringify({ email: targetEmail.trim() }),
      });
      setZynthrionEmail('');
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusy(false);
    }
  };

  const statItems = stats ? [
    ['Templates', stats.totalTemplates],
    ['Projects created', stats.totalSessions],
    ['Paid orders', stats.paidOrders],
    ['Active promo codes', stats.activePromoCodes],
  ] : [];

  return (
    <main className="sv-page-shell">
      <header className="sv-nav">
        <div className="sv-container sv-nav-inner">
          <button type="button" className="sv-brand" onClick={onBack}>
            <span className="sv-brand-mark"><ShieldCheck size={17} /></span>
            <span>SiteVault Admin</span>
          </button>
          <button type="button" className="btn btn-outline" onClick={onBack}>
            <ArrowLeft size={15} /> Marketplace
          </button>
        </div>
      </header>

      <div className="sv-container sv-admin-content">
        <div className="sv-page-heading">
          <div>
            <span className="sv-page-kicker">Control panel</span>
            <h1>Promotions and platform health</h1>
            <p>Signed in as {user.email}. Changes take effect immediately at checkout.</p>
          </div>
          <BarChart3 size={28} aria-hidden="true" />
        </div>

        {error && <div className="sv-alert error" role="alert">{error}</div>}

        <section className="sv-admin-stats" aria-label="Platform statistics">
          {statItems.map(([label, value]) => (
            <div className="sv-admin-stat" key={label}>
              <span>{label}</span>
              <strong>{value}</strong>
            </div>
          ))}
          {!stats && <p role="status">Loading platform statistics…</p>}
        </section>

        <div className="sv-admin-tabs" role="tablist" aria-label="Admin management">
          <button type="button" role="tab" aria-selected={tab === 'promos'} className={tab === 'promos' ? 'active' : ''} onClick={() => setTab('promos')}>
            Promo codes
          </button>
          <button type="button" role="tab" aria-selected={tab === 'courses'} className={tab === 'courses' ? 'active' : ''} onClick={() => setTab('courses')}>
            Courses &amp; Video Lessons
          </button>
          <button type="button" role="tab" aria-selected={tab === 'payments'} className={tab === 'payments' ? 'active' : ''} onClick={() => setTab('payments')}>
            Payment Settings
          </button>
        </div>

        {tab === 'promos' && (
        <div className="sv-admin-layout">
          <section className="sv-admin-panel">
            <h2>Create a promo code</h2>
            <p>Use a percentage discount, a fixed dollar amount, or 100% off for a free order.</p>
            <form className="sv-admin-promo-form" onSubmit={handleCreate}>
              <label>
                <span>Code name</span>
                <input value={code} onChange={(event) => setCode(event.target.value.toUpperCase())} maxLength={32} required />
              </label>
              <label>
                <span>Discount type</span>
                <select value={discountType} onChange={(event) => setDiscountType(event.target.value)}>
                  <option value="percent">Percent off</option>
                  <option value="fixed">Dollars off</option>
                </select>
              </label>
              <label>
                <span>Amount {discountType === 'percent' ? '(%)' : '($)'}</span>
                <input type="number" min="0.01" max={discountType === 'percent' ? 100 : 1000} step="0.01" value={amount} onChange={(event) => setAmount(event.target.value)} required />
              </label>
              <label>
                <span>Maximum uses <small>Leave blank for unlimited</small></span>
                <input type="number" min="1" step="1" value={maxUses} onChange={(event) => setMaxUses(event.target.value)} />
              </label>
              <button type="submit" className="btn btn-primary" disabled={busy}>
                <Plus size={15} /> {busy ? 'Saving…' : 'Create promo code'}
              </button>
            </form>
          </section>

          <section className="sv-admin-panel">
            <div className="sv-admin-panel-heading">
              <div>
                <h2>Promo codes</h2>
                <p>Pause a code without deleting its usage history.</p>
              </div>
              <button type="button" className="btn btn-outline" onClick={() => loadData().catch((requestError) => setError(requestError.message))}>
                <RefreshCw size={14} /> Refresh
              </button>
            </div>
            <div className="sv-promo-list">
              {promos.map((promo) => (
                <article className="sv-promo-row" key={promo.code}>
                  <div>
                    <strong>{promo.code}</strong>
                    <span>
                      {promo.discountType === 'percent' ? `${promo.amount}% off` : `$${promo.amount} off`}
                      {' · '}{promo.uses}{promo.maxUses === null ? ' used' : ` / ${promo.maxUses} uses`}
                    </span>
                  </div>
                  <div className="sv-promo-actions">
                    <span className={`sv-promo-status ${promo.active ? 'active' : ''}`}>{promo.active ? 'Active' : 'Paused'}</span>
                    <button type="button" className="btn btn-outline" disabled={busy} aria-label={`${promo.active ? 'Pause' : 'Activate'} ${promo.code}`} onClick={() => updatePromo(promo, { active: !promo.active })}>
                      {promo.active ? <Pause size={14} /> : <Play size={14} />}
                    </button>
                    <button type="button" className="btn btn-ghost" disabled={busy} aria-label={`Delete ${promo.code}`} onClick={() => updatePromo(promo, { delete: true })}>
                      <Trash2 size={14} />
                    </button>
                  </div>
                </article>
              ))}
              {!promos.length && <p>No promo codes have been created.</p>}
            </div>
          </section>
        </div>
        )}
        {tab === 'courses' && <CoursesAdminPanel />}
        {tab === 'payments' && (
          <section className="sv-admin-panel">
            <h2>Gumroad card checkout</h2>
            <p>Use a Gumroad product configured to accept variable pricing so each $4–$5 order and promo total can be verified against its sale.</p>
            <form className="sv-admin-promo-form" onSubmit={savePaymentSettings}>
              <label>
                <span>Gumroad product link</span>
                <input type="url" value={gumroadProductLink} onChange={(event) => setGumroadProductLink(event.target.value)} placeholder="https://yourname.gumroad.com/l/sitevault" required />
              </label>
              <label>
                <span>Zynthrion Pro Gumroad link</span>
                <input type="url" value={zynthrionGumroadUrl} onChange={(event) => setZynthrionGumroadUrl(event.target.value)} placeholder="https://sitevault.gumroad.com/l/sitevault" />
              </label>
              <label>
                <span>Zynthrion Pro price (USD)</span>
                <input type="number" min="1" max="1000" step="0.01" value={zynthrionPriceUsd} onChange={(event) => setZynthrionPriceUsd(event.target.value)} required />
              </label>
              <label>
                <span>Webhook secret {paymentSettings.webhookSecretConfigured ? <small>Leave blank to keep the current secret</small> : null}</span>
                <input type="password" value={webhookSecret} onChange={(event) => setWebhookSecret(event.target.value)} minLength={32} maxLength={256} placeholder={paymentSettings.webhookSecretConfigured ? 'Configured; enter a new secret to rotate' : 'Set a random secret of 32–256 characters'} autoComplete="new-password" />
              </label>
              <button type="submit" className="btn btn-primary" disabled={busy}>
                {busy ? 'Saving…' : 'Save payment settings'}
              </button>
            </form>
            <div className="sv-admin-zynthrion-grant" style={{ marginTop: 20 }}>
              <h2>Zynthrion Pro access</h2>
              <p>Manually grant a 30-day Pro subscription for testing or support.</p>
              <div className="sv-admin-promo-form">
                <label>
                  <span>User email</span>
                  <input type="email" value={zynthrionEmail} onChange={(event) => setZynthrionEmail(event.target.value)} placeholder="user@example.com" />
                </label>
              </div>
              <button type="button" className="btn btn-primary" disabled={busy || !zynthrionEmail.trim()} onClick={() => grantZynthrion(zynthrionEmail)}>
                Grant 30-day Pro access
              </button>
              {user.email?.toLowerCase() === 'arinbappu@gmail.com' && (
                <button type="button" className="btn btn-outline" style={{ marginLeft: 8 }} disabled={busy} onClick={() => grantZynthrion('arinbappu@gmail.com')}>
                  Grant/test my account
                </button>
              )}
            </div>
            <div className="sv-alert info" style={{ marginTop: 16 }}>
              <strong>Gumroad Ping URL</strong>
              <div><code>{paymentSettings.webhookEndpoint}</code></div>
              <div style={{ marginTop: 6 }}>Enter this URL in the product’s Gumroad Ping settings, replacing <code>&lt;your-webhook-secret&gt;</code> with the saved secret. The secret is never displayed again.</div>
              <div style={{ marginTop: 6 }}>Secret configured: <strong>{paymentSettings.webhookSecretConfigured ? 'Yes' : 'No'}</strong></div>
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
