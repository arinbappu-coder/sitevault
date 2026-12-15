import React, { useState } from 'react';
import { X, MailCheck, LogIn, UserPlus, ExternalLink } from 'lucide-react';

export default function AuthModal({ open, onClose, user }) {
  const [mode, setMode] = useState('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [needsPassword, setNeedsPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState(null);

  if (!open) return null;

  const authApi = window.siteVaultAuth;

  const handleGoogleSignIn = async () => {
    if (!authApi) {
      setStatus({ type: 'error', text: 'Firebase SDK still loading, please retry in a moment.' });
      return;
    }
    setBusy(true);
    setStatus(null);
    try {
      const result = await authApi.signInWithGoogle();
      if (!result.passwordLinked) {
        setNeedsPassword(true);
        setEmail(result.email);
        return;
      }
      setStatus({ type: 'success', text: `Signed in as ${result.email}.` });
    } catch (err) {
      setStatus({ type: 'error', text: err.message.replace('Firebase: ', '') });
    } finally {
      setBusy(false);
    }
  };

  const handleSetPassword = async (event) => {
    event.preventDefault();
    if (password.length < 6) {
      setStatus({ type: 'error', text: 'Use at least 6 characters for your password.' });
      return;
    }
    if (password !== confirmPassword) {
      setStatus({ type: 'error', text: 'The passwords do not match.' });
      return;
    }
    setBusy(true);
    setStatus(null);
    try {
      await authApi.linkPassword(password);
      setNeedsPassword(false);
      setPassword('');
      setConfirmPassword('');
      setStatus({ type: 'success', text: 'Password saved. You can now sign in with Google or your Gmail and password.' });
    } catch (err) {
      setStatus({ type: 'error', text: err.message.replace('Firebase: ', '') });
    } finally {
      setBusy(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!authApi) {
      setStatus({ type: 'error', text: 'Firebase SDK still loading, please retry in a moment.' });
      return;
    }
    setBusy(true);
    setStatus(null);
    try {
      if (mode === 'signup') {
        const res = await authApi.signUp(email.trim(), password);
        setStatus({ type: 'success', text: res.message });
        setMode('login');
      } else {
        const u = await authApi.logIn(email.trim(), password);
        setStatus({ type: 'success', text: `Signed in as ${u.email}!` });
      }
    } catch (err) {
      setStatus({ type: 'error', text: err.message.replace('Firebase: ', '') });
    } finally {
      setBusy(false);
    }
  };

  const handleForgot = async () => {
    if (!email.trim()) {
      setStatus({ type: 'error', text: 'Enter your email address above first to receive the reset link.' });
      return;
    }
    setBusy(true);
    setStatus(null);
    try {
      const res = await authApi.forgotPassword(email.trim());
      setStatus({ type: 'success', text: res.message });
    } catch (err) {
      setStatus({ type: 'error', text: err.message.replace('Firebase: ', '') });
    } finally {
      setBusy(false);
    }
  };

  const handleLogout = async () => {
    if (!authApi) return;
    await authApi.logOut();
    setStatus({ type: 'info', text: 'Signed out.' });
  };

  return (
    <div className="sv-modal-backdrop" onClick={onClose}>
      <div className="sv-modal" style={{ maxWidth: 440 }} onClick={(e) => e.stopPropagation()}>
        <div className="sv-modal-head">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <MailCheck size={20} color="#2563eb" />
            <h2>{needsPassword ? 'Set a SiteVault Password' : user ? 'Verified Account' : 'Account Sign In'}</h2>
          </div>
          <button className="btn btn-ghost" onClick={onClose} aria-label="Close">
            <X size={18} />
          </button>
        </div>

        {needsPassword ? (
          <form onSubmit={handleSetPassword}>
            <p className="sv-alert info">Google sign-in is ready for {email}. Add a password so you can also sign in with Gmail and a password.</p>
            <div className="sv-field">
              <label>New Password</label>
              <input className="sv-input" type="password" value={password} onChange={(event) => setPassword(event.target.value)} minLength={6} autoComplete="new-password" required />
            </div>
            <div className="sv-field">
              <label>Confirm Password</label>
              <input className="sv-input" type="password" value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} minLength={6} autoComplete="new-password" required />
            </div>
            {status && <div className={`sv-alert ${status.type}`}>{status.text}</div>}
            <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={busy}>
              {busy ? 'Saving…' : 'Save Password'}
            </button>
            <button type="button" className="btn btn-ghost" style={{ width: '100%', marginTop: 8 }} disabled={busy} onClick={() => { setNeedsPassword(false); setStatus({ type: 'info', text: 'Password setup skipped. You can add one later from your account.' }); }}>
              Skip for now
            </button>
          </form>
        ) : user ? (
          <div>
            <div className="sv-alert success">
              Signed in and verified as <strong>{user.email}</strong>.
            </div>
            <div style={{ display: 'flex', gap: 10, justifyContent: 'space-between' }}>
              <a href="/login.html" className="btn btn-outline" style={{ textDecoration: 'none' }}>
                <ExternalLink size={14} /> Open Standalone Login Page
              </a>
              <button className="btn btn-dark" onClick={handleLogout}>
                Sign Out
              </button>
            </div>
          </div>
        ) : (
          <div>
            <button type="button" className="btn btn-outline" style={{ width: '100%', marginBottom: 14 }} onClick={handleGoogleSignIn} disabled={busy}>
              {busy ? 'Opening Google…' : 'Continue with Google'}
            </button>
            <div style={{ textAlign: 'center', color: '#7b8498', fontSize: 12, marginBottom: 12 }}>or use your email</div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6, background: '#f1f4f9', padding: 4, borderRadius: 10, marginBottom: 16 }}>
              <button
                type="button"
                className={`btn ${mode === 'login' ? 'btn-outline' : 'btn-ghost'}`}
                onClick={() => { setMode('login'); setStatus(null); }}
              >
                <LogIn size={14} /> Log In
              </button>
              <button
                type="button"
                className={`btn ${mode === 'signup' ? 'btn-outline' : 'btn-ghost'}`}
                onClick={() => { setMode('signup'); setStatus(null); }}
              >
                <UserPlus size={14} /> Sign Up
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="sv-field">
                <label>Email Address</label>
                <input
                  className="sv-input"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@gmail.com"
                  required
                />
              </div>

              <div className="sv-field">
                <label>Password</label>
                <input
                  className="sv-input"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimum 6 characters"
                  minLength={6}
                  required
                />
              </div>

              {status && <div className={`sv-alert ${status.type}`}>{status.text}</div>}

              <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={busy}>
                {busy ? 'Please wait...' : mode === 'login' ? 'Log In' : 'Create Account & Send Verification'}
              </button>
            </form>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 12 }}>
              {mode === 'login' ? (
                <button
                  type="button"
                  onClick={handleForgot}
                  disabled={busy}
                  style={{ background: 'none', border: 'none', color: '#2563eb', fontWeight: 600, fontSize: 13, cursor: 'pointer', padding: 0 }}
                >
                  Forgot password?
                </button>
              ) : <span />}

              <a
                href="/login.html"
                style={{ fontSize: 12.5, color: '#5b6478', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: 4 }}
              >
                Standalone HTML login <ExternalLink size={12} />
              </a>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
