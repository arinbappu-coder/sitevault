import React, { useState, useEffect, useCallback, useRef } from 'react';
import Marketplace from './components/Marketplace.jsx';
import StudioEditor from './components/StudioEditor.jsx';
import ApiKeyModal from './components/ApiKeyModal.jsx';
import CheckoutModal from './components/CheckoutModal.jsx';
import AuthModal from './components/AuthModal.jsx';
import AdminDashboard from './components/AdminDashboard.jsx';
import LearnHub from './components/LearnHub.jsx';
import ZynthrionChat from './components/ZynthrionChat.jsx';
import { apiRequest, apiUrl } from './api.js';

const VAULT_STORAGE_PREFIX = 'sitevault_vault_';
const VAULT_KEY_DATABASE = 'sitevault-vault-crypto';
const VAULT_KEY_STORE = 'keys';
const APPEARANCE_STORAGE_KEY = 'sitevault_appearance';
const VALID_THEMES = new Set(['clean-light', 'studio-dark', 'midnight-obsidian']);
const VALID_ACCENTS = new Set(['royal-blue', 'emerald', 'violet', 'amber']);

function readAppearance() {
  try {
    const saved = JSON.parse(localStorage.getItem(APPEARANCE_STORAGE_KEY) || '{}');
    return {
      theme: VALID_THEMES.has(saved.theme) ? saved.theme : 'clean-light',
      accent: VALID_ACCENTS.has(saved.accent) ? saved.accent : 'royal-blue',
    };
  } catch {
    return { theme: 'clean-light', accent: 'royal-blue' };
  }
}

function openVaultKeyDatabase() {
  if (!globalThis.indexedDB) {
    return Promise.reject(new Error('Encrypted key storage is unavailable in this browser.'));
  }
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(VAULT_KEY_DATABASE, 1);
    request.onupgradeneeded = () => {
      if (!request.result.objectStoreNames.contains(VAULT_KEY_STORE)) {
        request.result.createObjectStore(VAULT_KEY_STORE, { keyPath: 'uid' });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error || new Error('Could not open encrypted key storage.'));
    request.onblocked = () => reject(new Error('Encrypted key storage is blocked by another browser tab.'));
  });
}

async function readVaultCryptoKey(uid) {
  const database = await openVaultKeyDatabase();
  try {
    return await new Promise((resolve, reject) => {
      const request = database.transaction(VAULT_KEY_STORE, 'readonly')
        .objectStore(VAULT_KEY_STORE)
        .get(uid);
      request.onsuccess = () => resolve(request.result?.key || null);
      request.onerror = () => reject(request.error || new Error('Could not read the local encryption key.'));
    });
  } finally {
    database.close();
  }
}

async function storeVaultCryptoKey(uid, key) {
  const database = await openVaultKeyDatabase();
  try {
    await new Promise((resolve, reject) => {
      const transaction = database.transaction(VAULT_KEY_STORE, 'readwrite');
      transaction.objectStore(VAULT_KEY_STORE).add({ uid, key });
      transaction.oncomplete = resolve;
      transaction.onerror = () => reject(transaction.error || new Error('Could not save the local encryption key.'));
      transaction.onabort = () => reject(transaction.error || new Error('Could not save the local encryption key.'));
    });
  } finally {
    database.close();
  }
}

async function getOrCreateVaultCryptoKey(uid) {
  if (!globalThis.crypto?.subtle) {
    throw new Error('Web Crypto is unavailable; API keys cannot be encrypted on this origin.');
  }
  const existing = await readVaultCryptoKey(uid);
  if (existing) return existing;

  const generated = await crypto.subtle.generateKey(
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt'],
  );
  try {
    await storeVaultCryptoKey(uid, generated);
    return generated;
  } catch (error) {
    const concurrentKey = await readVaultCryptoKey(uid);
    if (concurrentKey) return concurrentKey;
    throw error;
  }
}

function bytesToBase64(bytes) {
  let binary = '';
  for (let offset = 0; offset < bytes.length; offset += 0x8000) {
    binary += String.fromCharCode(...bytes.subarray(offset, offset + 0x8000));
  }
  return btoa(binary);
}

function base64ToBytes(value) {
  const binary = atob(value);
  return Uint8Array.from(binary, (character) => character.charCodeAt(0));
}

function accountVaultStorageKey(uid) {
  return `${VAULT_STORAGE_PREFIX}${uid}`;
}

async function saveAccountAiConfig(uid, config) {
  if (!globalThis.crypto?.subtle) {
    throw new Error('Web Crypto is unavailable; API keys cannot be encrypted on this origin.');
  }
  const key = await getOrCreateVaultCryptoKey(uid);
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const additionalData = new TextEncoder().encode(uid);
  const plaintext = new TextEncoder().encode(JSON.stringify(config));
  const ciphertext = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv, additionalData },
    key,
    plaintext,
  );
  localStorage.setItem(accountVaultStorageKey(uid), JSON.stringify({
    version: 1,
    iv: bytesToBase64(iv),
    ciphertext: bytesToBase64(new Uint8Array(ciphertext)),
  }));
}

async function loadAccountAiConfig(uid) {
  const serialized = localStorage.getItem(accountVaultStorageKey(uid));
  if (!serialized) return normalizeAiConfig();
  if (!globalThis.crypto?.subtle) {
    throw new Error('Web Crypto is unavailable; saved API keys cannot be decrypted.');
  }
  const record = JSON.parse(serialized);
  if (record?.version !== 1 || typeof record.iv !== 'string' || typeof record.ciphertext !== 'string') {
    throw new Error('The saved encrypted key vault has an unsupported format. Wipe it to start again.');
  }
  const key = await readVaultCryptoKey(uid);
  if (!key) throw new Error('The local encryption key is missing. Wipe this account’s saved keys to start again.');
  try {
    const plaintext = await crypto.subtle.decrypt(
      {
        name: 'AES-GCM',
        iv: base64ToBytes(record.iv),
        additionalData: new TextEncoder().encode(uid),
      },
      key,
      base64ToBytes(record.ciphertext),
    );
    return normalizeAiConfig(JSON.parse(new TextDecoder().decode(plaintext)));
  } catch {
    throw new Error('Saved keys could not be decrypted for this account. Wipe them to start again.');
  }
}

async function wipeAccountAiConfig(uid) {
  localStorage.removeItem(accountVaultStorageKey(uid));
  const database = await openVaultKeyDatabase();
  try {
    await new Promise((resolve, reject) => {
      const transaction = database.transaction(VAULT_KEY_STORE, 'readwrite');
      transaction.objectStore(VAULT_KEY_STORE).delete(uid);
      transaction.oncomplete = resolve;
      transaction.onerror = () => reject(transaction.error || new Error('Could not wipe the local encryption key.'));
      transaction.onabort = () => reject(transaction.error || new Error('Could not wipe the local encryption key.'));
    });
  } finally {
    database.close();
  }
}

function normalizeAiConfig(config = {}) {
  const legacyCatalog = config.modelCatalog && typeof config.modelCatalog === 'object'
    ? config.modelCatalog
    : {};
  const providers = new Set([
    'gemini', 'groq', 'openrouter', 'cerebras', 'mistral', 'github', 'nvidia',
    'cohere', 'together', 'fireworks', 'sambanova', 'deepseek', 'xai', 'openai', 'custom',
  ]);
  let vault = Array.isArray(config.vault)
    ? config.vault
      .filter((entry) => entry && typeof entry === 'object' && providers.has(entry.provider) &&
        typeof entry.apiKey === 'string' && entry.apiKey.length <= 512)
      .slice(0, 40)
      .map((entry, index) => {
        const catalog = entry.modelCatalog && typeof entry.modelCatalog === 'object'
          ? entry.modelCatalog
          : entry;
        return {
          id: typeof entry.id === 'string' ? entry.id.slice(0, 80) : `${entry.provider}-${index}`,
          provider: entry.provider,
          apiKey: entry.apiKey,
          label: typeof entry.label === 'string' ? entry.label.slice(0, 80) : '',
          baseUrl: typeof entry.baseUrl === 'string' ? entry.baseUrl.slice(0, 2048) : '',
          status: ['active', 'ready', 'invalid'].includes(entry.status) ? entry.status : 'not-set',
          verificationStatus: entry.verificationStatus === 'ready' ? 'ready' : 'verified',
          discoveredModels: Array.isArray(catalog.discoveredModels)
            ? catalog.discoveredModels.filter((model) => typeof model === 'string' && model.length <= 200).slice(0, 100)
            : [],
          fastModel: typeof catalog.fastModel === 'string' ? catalog.fastModel.slice(0, 200) : '',
          complexModel: typeof catalog.complexModel === 'string' ? catalog.complexModel.slice(0, 200) : '',
          selectedModel: typeof catalog.selectedModel === 'string' ? catalog.selectedModel.slice(0, 200) : '',
        };
      })
    : [];

  if (!vault.length) {
    const legacyKeys = config.keys && typeof config.keys === 'object' ? config.keys : {};
    for (const [provider, apiKey] of Object.entries(legacyKeys)) {
      if (!providers.has(provider) || typeof apiKey !== 'string' || !apiKey) continue;
      const catalog = legacyCatalog[provider] || {};
      vault.push({
        id: `${provider}-legacy`,
        provider,
        apiKey,
        label: '',
        baseUrl: provider === 'custom' && typeof config.customBaseUrl === 'string' ? config.customBaseUrl : '',
        status: config.verifiedProviders?.[provider]?.ok ? 'active' : 'not-set',
        discoveredModels: Array.isArray(catalog.discoveredModels) ? catalog.discoveredModels.slice(0, 100) : [],
        fastModel: catalog.fastModel || '',
        complexModel: catalog.complexModel || '',
        selectedModel: catalog.selectedModel || '',
      });
    }
    if (!vault.length && providers.has(config.provider) && typeof config.apiKey === 'string' && config.apiKey) {
      vault.push({
        id: `${config.provider}-legacy`,
        provider: config.provider,
        apiKey: config.apiKey,
        label: '',
        baseUrl: config.provider === 'custom' && typeof config.customBaseUrl === 'string' ? config.customBaseUrl : '',
        status: 'not-set',
        discoveredModels: [],
        fastModel: '',
        complexModel: '',
        selectedModel: '',
      });
    }
  }

  return {
    vault,
    autoPick: typeof config.autoPick === 'boolean'
      ? config.autoPick
      : typeof config.autoRoute === 'boolean' ? config.autoRoute : true,
    manualKeyId: typeof config.manualKeyId === 'string' ? config.manualKeyId : '',
    manualModel: typeof config.manualModel === 'string' ? config.manualModel : '',
    offlineSimulator: Boolean(config.offlineSimulator || config.manualProvider === 'sandbox-simulator'),
  };
}

export default function App() {
  const [templates, setTemplates] = useState([]);
  const [providers, setProviders] = useState([]);
  const [savedSessions, setSavedSessions] = useState([]);
  const [activeSession, setActiveSession] = useState(null);
  const [showKeyModal, setShowKeyModal] = useState(false);
  const [showCheckoutModal, setShowCheckoutModal] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authUser, setAuthUser] = useState(null);
  const [loadingTemplates, setLoadingTemplates] = useState(true);
  const [projectError, setProjectError] = useState('');
  const [keyVaultLoading, setKeyVaultLoading] = useState(false);
  const [keyVaultError, setKeyVaultError] = useState('');
  const [appPage, setAppPageState] = useState(() => (
    window.location.pathname.replace(/\/+$/, '') === '/learn'
      ? 'learn'
      : window.location.pathname.replace(/\/+$/, '') === '/zynthrion'
        ? 'zynthrion'
        : 'marketplace'
  ));
  const [zynthrionSubscription, setZynthrionSubscription] = useState({ active: false });
  const [showCreatePaywall, setShowCreatePaywall] = useState(false);
  const [generatorPrompt, setGeneratorPrompt] = useState('');
  const [appearance, setAppearance] = useState(readAppearance);
  const previousAuthUid = useRef(null);
  const authUidRef = useRef(null);

  const [aiConfig, setAiConfig] = useState(() => normalizeAiConfig());

  const setAppPage = useCallback((page) => {
    const path = page === 'learn'
      ? '/learn'
      : page === 'zynthrion'
        ? '/zynthrion'
        : '/';
    if (window.location.pathname !== path) {
      window.history.pushState({}, '', path);
    }
    setAppPageState(page);
  }, []);

  useEffect(() => {
    const handlePopState = () => {
      const pathname = window.location.pathname.replace(/\/+$/, '');
      setAppPageState(pathname === '/learn' ? 'learn' : pathname === '/zynthrion' ? 'zynthrion' : 'marketplace');
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  useEffect(() => {
    const isLearnPage = appPage === 'learn';
    const isZynthrionPage = appPage === 'zynthrion';
    const favicon = document.querySelector('link[rel="icon"][type="image/svg+xml"]');
    if (!favicon) {
      const svgFavicon = document.createElement('link');
      svgFavicon.rel = 'icon';
      svgFavicon.type = 'image/svg+xml';
      svgFavicon.href = '/favicon.svg';
      document.head.appendChild(svgFavicon);
    } else if (!favicon.href.endsWith('/favicon.svg')) {
      favicon.href = '/favicon.svg';
    }
    const title = isZynthrionPage
      ? 'Zynthrion Pro | AI Coding & Reasoning Assistant'
      : isLearnPage
        ? 'SiteVault Learn | Engineering Courses & AI Learning Labs'
        : 'SiteVault AI – AI Website Builder & Template Marketplace';
    const description = isZynthrionPage
      ? 'Use Zynthrion Pro for code generation, debugging, screenshot analysis, and senior-engineering reasoning.'
      : isLearnPage
        ? 'Explore hands-on engineering courses, video lessons, and AI-guided learning labs with SiteVault Learn.'
        : 'Browse website templates, customize designs and behavior with your own AI provider key, and download the clean source code after purchase with SiteVault AI.';
    const canonicalUrl = `https://site-vault-ai.web.app${isZynthrionPage ? '/zynthrion' : isLearnPage ? '/learn' : '/'}`;

    document.title = title;
    document.querySelector('link[rel="canonical"]')?.setAttribute('href', canonicalUrl);
    [
      ['meta[name="description"]', description],
      ['meta[property="og:title"]', title],
      ['meta[property="og:description"]', description],
      ['meta[property="og:url"]', canonicalUrl],
      ['meta[name="twitter:title"]', title],
      ['meta[name="twitter:description"]', description],
    ].forEach(([selector, content]) => {
      document.querySelector(selector)?.setAttribute('content', content);
    });
  }, [appPage]);

  useEffect(() => {
    try {
      window.localStorage.removeItem('sitevault_session_ids');
      sessionStorage.removeItem('sitevault_byok');
      localStorage.removeItem('sitevault_byok');
    } catch {
      // Browser storage may be unavailable in restricted contexts.
    }
    if (!window.siteVaultAuth?.subscribe) return undefined;
    return window.siteVaultAuth.subscribe((user) => {
      const previousUid = previousAuthUid.current;
      const nextUid = user?.uid || null;
      if (previousUid !== nextUid) {
        setAiConfig(normalizeAiConfig());
        setKeyVaultError('');
        setKeyVaultLoading(Boolean(nextUid));
      }
      if (previousUid && previousUid !== nextUid) {
        setSavedSessions([]);
        setActiveSession(null);
      }
      if (!nextUid) setShowKeyModal(false);
      previousAuthUid.current = nextUid;
      authUidRef.current = nextUid;
      setAuthUser(user);
    });
  }, []);

  useEffect(() => {
    const uid = authUser?.uid;
    if (!uid) {
      setAiConfig(normalizeAiConfig());
      setKeyVaultLoading(false);
      return undefined;
    }
    let active = true;
    setKeyVaultLoading(true);
    setKeyVaultError('');
    loadAccountAiConfig(uid)
      .then((config) => {
        if (active && authUidRef.current === uid) setAiConfig(config);
      })
      .catch((error) => {
        if (!active || authUidRef.current !== uid) return;
        setAiConfig(normalizeAiConfig());
        setKeyVaultError(error.message || 'Could not restore this account’s encrypted keys.');
      })
      .finally(() => {
        if (active && authUidRef.current === uid) setKeyVaultLoading(false);
      });
    return () => { active = false; };
  }, [authUser?.uid]);

  useEffect(() => {
    if (!authUser) {
      setZynthrionSubscription({ active: false });
      return;
    }
    if (authUser.email?.toLowerCase() === 'arinbappu@gmail.com') {
      setZynthrionSubscription({ active: true, plan: 'pro', expiresAt: null });
      return undefined;
    }
    let active = true;
    (async () => {
      try {
        const idToken = await window.siteVaultAuth.getIdToken();
        const data = await apiRequest('/api/zynthrion/status', {
          headers: { Authorization: `Bearer ${idToken}` },
        });
        if (active) setZynthrionSubscription(data.subscription || { active: false });
      } catch {
        if (active) setZynthrionSubscription({ active: false });
      }
    })();
    return () => { active = false; };
  }, [authUser?.uid, authUser?.email]);

  useEffect(() => {
    const root = document.documentElement;
    root.dataset.theme = appearance.theme;
    root.dataset.accent = appearance.accent;
    try {
      localStorage.setItem(APPEARANCE_STORAGE_KEY, JSON.stringify(appearance));
    } catch {
      // Theme preferences are optional when browser storage is unavailable.
    }
  }, [appearance]);

  const handleAppearanceChange = (nextAppearance) => {
    setAppearance({
      theme: VALID_THEMES.has(nextAppearance.theme) ? nextAppearance.theme : 'clean-light',
      accent: VALID_ACCENTS.has(nextAppearance.accent) ? nextAppearance.accent : 'royal-blue',
    });
  };

  const refreshSavedSessions = useCallback(async () => {
    if (!authUser?.uid) {
      setSavedSessions([]);
      return;
    }
    const requestUid = authUser.uid;
    try {
      const idToken = await window.siteVaultAuth.getIdToken();
      const res = await fetch(apiUrl('/api/sessions/lookup'), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${idToken}`,
        },
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not load your projects.');
      if (authUidRef.current !== requestUid) return;
      setSavedSessions(Array.isArray(data.sessions) ? data.sessions : []);
      setProjectError('');
    } catch (error) {
      if (authUidRef.current !== requestUid) return;
      setSavedSessions([]);
      setProjectError(error.message);
    }
  }, [authUser?.uid]);

  useEffect(() => {
    Promise.all([
      fetch(apiUrl('/api/templates')).then((r) => r.json()),
      fetch(apiUrl('/api/providers')).then((r) => r.json()),
    ])
      .then(([tData, pData]) => {
        setTemplates(tData.templates || []);
        setProviders(pData.providers || []);
      })
      .finally(() => setLoadingTemplates(false));
  }, []);

  useEffect(() => {
    setSavedSessions([]);
    setProjectError('');
    refreshSavedSessions();
  }, [refreshSavedSessions]);

  useEffect(() => {
    if (!activeSession || !authUser?.uid) return;
    if (activeSession.ownerUid && activeSession.ownerUid !== authUser.uid) {
      setActiveSession(null);
      return;
    }
    if (activeSession.ownerUid === authUser.uid) return;

    let active = true;
    (async () => {
      try {
        const idToken = await window.siteVaultAuth.getIdToken();
        const res = await fetch(apiUrl(`/api/sessions/${activeSession.id}/claim`), {
          method: 'POST',
          headers: { Authorization: `Bearer ${idToken}` },
        });
        const data = await res.json();
        if (!res.ok || !data.session) throw new Error(data.error || 'Could not link this project to your account.');
        if (active) {
          setActiveSession(data.session);
          setProjectError('');
          refreshSavedSessions();
        }
      } catch (error) {
        if (active) setProjectError(error.message);
      }
    })();

    return () => { active = false; };
  }, [activeSession?.id, activeSession?.ownerUid, authUser?.uid, refreshSavedSessions]);

  const handleSaveAiConfig = async (nextConfig) => {
    const uid = authUidRef.current;
    if (!uid) throw new Error('Sign in before saving API keys.');
    if (keyVaultError) throw new Error(keyVaultError);
    const normalized = normalizeAiConfig(nextConfig);
    await saveAccountAiConfig(uid, normalized);
    if (authUidRef.current !== uid) throw new Error('Account changed before the encrypted key vault could be saved.');
    setAiConfig(normalized);
  };

  const handleWipeSavedKeys = async () => {
    const uid = authUidRef.current;
    if (!uid) throw new Error('Sign in before wiping saved keys.');
    try {
      await wipeAccountAiConfig(uid);
    } finally {
      if (authUidRef.current === uid) {
        setAiConfig(normalizeAiConfig());
        setKeyVaultError('');
      }
    }
  };

  const handleSelectTemplate = async (template) => {
    const idToken = authUser?.uid ? await window.siteVaultAuth.getIdToken() : null;
    const res = await fetch(apiUrl('/api/sessions'), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(idToken ? { Authorization: `Bearer ${idToken}` } : {}),
      },
      body: JSON.stringify({ templateId: template.id }),
    });
    const data = await res.json();
    if (res.ok && data.session) {
      if (data.session.ownerUid && data.session.ownerUid !== authUidRef.current) return;
      setActiveSession(data.session);
      refreshSavedSessions();
    } else {
      throw new Error(data.error || 'Could not start this project.');
    }
  };

  const handleGenerateWebsite = async ({ prompt, style }) => {
    if (!authUser?.emailVerified) {
      setShowAuthModal(true);
      throw new Error('Sign in with a verified email before creating an AI website.');
    }
    if (keyVaultLoading) throw new Error('Your encrypted key vault is still loading. Try again in a moment.');
    const vault = (aiConfig.vault || []).filter((entry) =>
      typeof entry.apiKey === 'string' && entry.apiKey.trim() && entry.status !== 'invalid'
    );
    if (!vault.length) {
      setShowKeyModal(true);
      throw new Error('Add an AI key in Settings to create your first website.');
    }
    const idToken = await window.siteVaultAuth.getIdToken();
    const response = await fetch(apiUrl('/api/sessions/generate-ai'), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${idToken}`,
      },
      body: JSON.stringify({
        prompt,
        style,
        vault: vault.map((entry) => ({
          ...entry,
          discoveredModels: (entry.discoveredModels || []).slice(0, 20),
        })),
      }),
    });
    const data = await response.json();
    if (!response.ok || !data.session) throw new Error(data.error || 'Could not generate the website.');
    setActiveSession(data.session);
    setAppPage('marketplace');
    refreshSavedSessions();
  };

  const handleTryPrompt = (prompt) => {
    setGeneratorPrompt(prompt);
    setAppPage('marketplace');
  };

  const handleUpdateSession = (updated) => {
    if (updated.ownerUid && updated.ownerUid !== authUidRef.current) return;
    setActiveSession(updated);
    if (!authUidRef.current || updated.ownerUid !== authUidRef.current) return;
    setSavedSessions((prev) => {
      const idx = prev.findIndex((s) => s.id === updated.id);
      if (idx === -1) return [updated, ...prev];
      const next = [...prev];
      next[idx] = updated;
      return next;
    });
  };

  const handleRenameSession = async (sessionId, projectName) => {
    const requestUid = authUidRef.current;
    const idToken = await window.siteVaultAuth.getIdToken();
    const res = await fetch(apiUrl(`/api/sessions/${sessionId}`), {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${idToken}`,
      },
      body: JSON.stringify({ projectName }),
    });
    const data = await res.json();
    if (!res.ok || !data.session) throw new Error(data.error || 'Could not rename this project.');
    if (authUidRef.current !== requestUid) return data.session;
    setSavedSessions((current) => current.map((item) => item.id === sessionId ? data.session : item));
    setActiveSession((current) => current?.id === sessionId ? data.session : current);
    return data.session;
  };

  const handleDeleteSession = async (sessionId) => {
    const requestUid = authUidRef.current;
    const idToken = await window.siteVaultAuth.getIdToken();
    const res = await fetch(apiUrl(`/api/sessions/${sessionId}`), {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${idToken}` },
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Could not delete this project.');
    if (authUidRef.current !== requestUid) return;
    setSavedSessions((current) => current.filter((item) => item.id !== sessionId));
    setActiveSession((current) => current?.id === sessionId ? null : current);
  };

  const subscribeToZynthrion = async () => {
    try {
      const idToken = await window.siteVaultAuth.getIdToken();
      const data = await apiRequest('/api/zynthrion/checkout', {
        method: 'POST',
        headers: { Authorization: `Bearer ${idToken}` },
      });
      if (!data.checkoutUrl) throw new Error('Checkout could not be opened.');
      window.location.assign(data.checkoutUrl);
    } catch (error) {
      window.alert(error.message);
    }
  };

  const handleCreateWithAI = () => {
    const active = zynthrionSubscription.active ||
      authUser?.email?.toLowerCase() === 'arinbappu@gmail.com';
    if (!authUser || !active) {
      setShowCreatePaywall(true);
      return;
    }
    document.getElementById('catalog-section')?.scrollIntoView({ behavior: 'smooth' });
  };

  if (loadingTemplates) {
    return (
      <div style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', color: '#5b6478' }}>
        Loading SiteVault Marketplace...
      </div>
    );
  }

  return (
    <>
      {activeSession ? (
        <StudioEditor
          session={activeSession}
          onUpdateSession={handleUpdateSession}
          onBack={() => {
            setActiveSession(null);
            refreshSavedSessions();
          }}
          aiConfig={aiConfig}
          authUser={authUser}
          subscription={zynthrionSubscription}
          zynthrionSubscription={zynthrionSubscription}
          onOpenApiKeyModal={() => setShowKeyModal(true)}
          onOpenCheckout={() => setShowCheckoutModal(true)}
          onOpenAuthModal={() => setShowAuthModal(true)}
          projectError={projectError}
        />
      ) : appPage === 'admin' && authUser?.emailVerified &&
        authUser.email?.toLowerCase() === 'arinbappu@gmail.com' ? (
        <AdminDashboard onBack={() => setAppPage('marketplace')} user={authUser} />
      ) : appPage === 'zynthrion' ? (
        <ZynthrionChat
          authUser={authUser}
          subscription={zynthrionSubscription}
          onSubscribe={subscribeToZynthrion}
          onOpenAuth={() => setShowAuthModal(true)}
          onBack={() => setAppPage('marketplace')}
        />
      ) : appPage === 'learn' ? (
        <LearnHub
          onBack={() => setAppPage('marketplace')}
          onTryPrompt={handleTryPrompt}
          aiConfig={aiConfig}
          authUser={authUser}
          onOpenApiKeyModal={() => setShowKeyModal(true)}
        />
      ) : (
        <Marketplace
          templates={templates}
          onSelectTemplate={handleSelectTemplate}
          savedSessions={savedSessions}
          onResumeSession={(s) => setActiveSession(s)}
          onRenameSession={handleRenameSession}
          onDeleteSession={handleDeleteSession}
          onOpenApiKeyModal={() => setShowKeyModal(true)}
          aiConfig={aiConfig}
          authUser={authUser}
          onOpenAuthModal={() => setShowAuthModal(true)}
          onOpenLearn={() => setAppPage('learn')}
          onOpenZynthrion={() => setAppPage('zynthrion')}
          onCreateWithAI={handleCreateWithAI}
          onOpenAdmin={() => setAppPage('admin')}
          onGenerateWebsite={handleGenerateWebsite}
          initialPrompt={generatorPrompt}
          onPromptChange={setGeneratorPrompt}
          projectError={projectError}
        />
      )}

      {showCreatePaywall && (
        <div className="sv-create-paywall-backdrop" role="dialog" aria-modal="true" aria-labelledby="create-paywall-title">
          <section className="sv-create-paywall">
            <button type="button" className="sv-create-paywall-close" aria-label="Close" onClick={() => setShowCreatePaywall(false)}>×</button>
            <span className="sv-create-paywall-kicker">Zynthrion Pro included</span>
            <h2 id="create-paywall-title">Pro Subscription Required</h2>
            <p>Unlock <strong>Create With AI</strong> and <strong>Zynthrion Pro</strong> for one calm, capable coding and reasoning workspace.</p>
            <ul>
              <li>AI website generation and editing</li>
              <li>Coder, DeepLogic, Vision, and Ultra engines</li>
            </ul>
            <button
              type="button"
              className="btn btn-primary"
              onClick={authUser ? subscribeToZynthrion : () => setShowAuthModal(true)}
            >
              {authUser ? 'Subscribe to Zynthrion Pro' : 'Sign in to Subscribe'}
            </button>
          </section>
        </div>
      )}

      <ApiKeyModal
        open={showKeyModal}
        onClose={() => setShowKeyModal(false)}
        providers={providers}
        aiConfig={aiConfig}
        onSaveConfig={handleSaveAiConfig}
        onWipeSavedKeys={handleWipeSavedKeys}
        user={authUser}
        keyVaultLoading={keyVaultLoading}
        keyVaultError={keyVaultError}
        appearance={appearance}
        onAppearanceChange={handleAppearanceChange}
      />

      <CheckoutModal
        open={showCheckoutModal}
        onClose={() => setShowCheckoutModal(false)}
        session={activeSession}
        onPurchased={handleUpdateSession}
        authUser={authUser}
        onOpenAuthModal={() => setShowAuthModal(true)}
      />

      <AuthModal
        open={showAuthModal}
        onClose={() => setShowAuthModal(false)}
        user={authUser}
      />
    </>
  );
}
