import React, { useEffect, useState } from 'react';
import { Lock, Unlock, Download, CreditCard, CheckCircle2, X, FileArchive } from 'lucide-react';
import { downloadProjectZip } from '../authenticatedDownload.js';
import { apiUrl } from '../api.js';

export default function CheckoutModal({ open, onClose, session, onPurchased, authUser, onOpenAuthModal }) {
  const [submitting, setSubmitting] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [error, setError] = useState(null);
  const [promoCode, setPromoCode] = useState('');
  const [promoQuote, setPromoQuote] = useState(null);
  const [checkingPromo, setCheckingPromo] = useState(false);
  const [polling, setPolling] = useState(false);

  useEffect(() => {
    if (!session) return;
    setPromoCode('');
    setPromoQuote(null);
    setError(null);
    setPolling(false);
  }, [session?.id]);

  useEffect(() => {
    if (!open || !polling || !session?.id || !authUser?.emailVerified) return undefined;
    let active = true;
    const pollPayment = async () => {
      try {
        const idToken = await window.siteVaultAuth.getIdToken();
        const response = await fetch(apiUrl(`/api/sessions/${session.id}`), {
          headers: { Authorization: `Bearer ${idToken}` },
        });
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || 'Could not check payment status.');
        if (active && data.session?.paid) {
          setPolling(false);
          setError(null);
          onPurchased(data.session);
        }
      } catch (pollError) {
        if (active) setError(pollError.message);
      }
    };
    const timer = window.setInterval(pollPayment, 3000);
    return () => {
      active = false;
      window.clearInterval(timer);
    };
  }, [open, polling, session?.id, authUser?.emailVerified, onPurchased]);

  if (!open || !session) return null;

  const activeVersion = session.history?.[session.currentIndex];
  const finalPrice = promoQuote?.finalPrice ?? session.price;
  const hasFreePromo = promoQuote?.discountType === 'percent' &&
    promoQuote?.amount === 100 &&
    promoQuote?.finalPrice === 0;

  const getAuthToken = async () => {
    if (!authUser?.emailVerified) {
      onOpenAuthModal();
      throw new Error('Sign in with a verified Firebase email account to continue.');
    }
    return window.siteVaultAuth.getIdToken();
  };

  const handleApplyPromo = async () => {
    if (!promoCode.trim()) {
      setError('Enter a promo code first.');
      return;
    }
    setCheckingPromo(true);
    setError(null);
    try {
      const idToken = await getAuthToken();
      const response = await fetch(apiUrl('/api/promos/validate'), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${idToken}`,
        },
        body: JSON.stringify({ sessionId: session.id, code: promoCode.trim() }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Promo code could not be applied.');
      setPromoQuote(data.quote);
    } catch (applyError) {
      setPromoQuote(null);
      setError(applyError.message);
    } finally {
      setCheckingPromo(false);
    }
  };

  const handleRedeemFreePromo = async () => {
    setSubmitting(true);
    setError(null);
    try {
      const idToken = await getAuthToken();
      const response = await fetch(apiUrl(`/api/sessions/${session.id}/checkout-promo`), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${idToken}`,
        },
        body: JSON.stringify({ promoCode: promoCode.trim() }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Free checkout could not be completed.');
      onPurchased(data.session);
    } catch (checkoutError) {
      setError(checkoutError.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleGumroadCheckout = async () => {
    setSubmitting(true);
    setError(null);
    const checkoutWindow = window.open('about:blank', '_blank');
    try {
      const idToken = await getAuthToken();
      const response = await fetch(apiUrl(`/api/sessions/${session.id}/gumroad-checkout`), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${idToken}`,
        },
        body: JSON.stringify({ promoCode: promoQuote ? promoCode.trim() : '' }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Gumroad checkout could not be started.');
      setPolling(true);
      if (checkoutWindow) {
        checkoutWindow.opener = null;
        checkoutWindow.location.href = data.checkoutUrl;
      } else {
        window.location.assign(data.checkoutUrl);
      }
    } catch (checkoutError) {
      if (checkoutWindow && !checkoutWindow.closed) checkoutWindow.close();
      setError(checkoutError.message);
    } finally {
      setSubmitting(false);
    }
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
    } catch (downloadError) {
      setError(downloadError.message);
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="sv-modal-backdrop" onClick={onClose}>
      <div className="sv-modal" onClick={(event) => event.stopPropagation()}>
        <div className="sv-modal-head">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            {session.paid ? <Unlock size={20} color="#059669" /> : <Lock size={20} color="#d97706" />}
            <h2>{session.paid ? 'Payment Confirmed! Download Clean ZIP' : 'Unlock Clean Source ZIP'}</h2>
          </div>
          <button className="btn btn-ghost" onClick={onClose} aria-label="Close">
            <X size={18} />
          </button>
        </div>

        <div className="sv-panel-box" style={{ marginBottom: 16 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
            <strong>{session.projectName || session.templateName}</strong>
            <span style={{ fontWeight: 800, fontSize: 18 }}>${session.paid ? (session.finalPrice ?? session.price).toFixed(2) : finalPrice.toFixed(2)}</span>
          </div>
          <div style={{ fontSize: 12.5, color: '#5b6478', display: 'grid', gap: 4 }}>
            <div>Active version: <strong>v{activeVersion?.version || 1}</strong> ({activeVersion?.label})</div>
            <div>Package includes: <span className="mono">index.html</span>, <span className="mono">styles.css</span>, <span className="mono">app.js</span>, <span className="mono">LICENSE.txt</span></div>
            <div>Watermark-free source, including saved AI edits and version history.</div>
          </div>
        </div>

        {session.paid ? (
          <div>
            <div className="sv-alert success" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <CheckCircle2 size={18} />
              <div>
                <strong>Access unlocked ({session.receiptId})</strong>
                <div style={{ fontSize: 12 }}>Only the verified purchasing account can download this ZIP.</div>
              </div>
            </div>
            <button type="button" onClick={handleDownload} disabled={downloading} className="btn btn-emerald" style={{ width: '100%', padding: '12px 16px', fontSize: 15 }}>
              <Download size={17} /> {downloading ? 'Preparing ZIP...' : `Download ${session.templateSlug}-v${activeVersion?.version || 1}.zip`}
            </button>
          </div>
        ) : (
          <div>
            {!authUser?.emailVerified ? (
              <div className="sv-alert info">
                A verified Firebase account is required to purchase or download.
                <button type="button" className="btn btn-outline" style={{ display: 'flex', marginTop: 10 }} onClick={onOpenAuthModal}>
                  Sign in or create a verified account
                </button>
              </div>
            ) : (
              <>
                <div className="sv-alert info" style={{ fontSize: 12.5 }}>
                  Signed in as <strong>{authUser.email}</strong>. Checkout and download access are verified by SiteVault.
                </div>
                <div className="sv-promo-entry">
                  <label htmlFor="sv-promo-code">Promo Code</label>
                  <div>
                    <input
                      id="sv-promo-code"
                      value={promoCode}
                      maxLength={32}
                      onChange={(event) => {
                        setPromoCode(event.target.value.toUpperCase());
                        setPromoQuote(null);
                      }}
                      placeholder="e.g. LAUNCH2"
                      disabled={submitting || checkingPromo || polling}
                    />
                    <button type="button" className="btn btn-outline" onClick={handleApplyPromo} disabled={checkingPromo || submitting || polling}>
                      {checkingPromo ? 'Checking…' : 'Apply'}
                    </button>
                  </div>
                  {promoQuote && (
                    <p className="sv-promo-quote" role="status">
                      {promoQuote.code} applied: −${promoQuote.discountAmount.toFixed(2)}. Total ${promoQuote.finalPrice.toFixed(2)}.
                    </p>
                  )}
                </div>
                {hasFreePromo ? (
                  <button type="button" className="btn btn-primary" style={{ width: '100%', padding: '12px 16px' }} onClick={handleRedeemFreePromo} disabled={submitting || polling}>
                    {submitting ? 'Applying code…' : 'Redeem 100% Promo'}
                  </button>
                ) : (
                  <button type="button" className="btn btn-primary" style={{ width: '100%', padding: '12px 16px' }} onClick={handleGumroadCheckout} disabled={submitting || polling}>
                    <CreditCard size={16} /> {polling ? 'Waiting for Gumroad payment…' : submitting ? 'Opening secure checkout…' : 'Pay with Card / Apple Pay via Gumroad'}
                  </button>
                )}
                {polling && <p className="sv-promo-quote" role="status">Checkout is open. This page checks for payment confirmation every 3 seconds.</p>}
              </>
            )}
          </div>
        )}

        {error && <div className="sv-alert error" style={{ marginTop: 12 }} role="alert">{error}</div>}
        <div style={{ marginTop: 14, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, fontSize: 12, color: '#5b6478' }}>
          <FileArchive size={13} /> ZIP download requires a verified account and completed checkout.
        </div>
      </div>
    </div>
  );
}
