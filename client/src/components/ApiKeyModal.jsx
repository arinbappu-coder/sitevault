import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { apiUrl } from '../api.js';
import {
  Check,
  ChevronDown,
  CircleHelp,
  KeyRound,
  LockKeyhole,
  Moon,
  MoonStar,
  Palette,
  Search,
  Settings,
  ShieldCheck,
  Trash2,
  X,
  Sun,
} from 'lucide-react';

const EMPTY_KEY_FORM = { provider: '', apiKey: '', label: '', baseUrl: '', model: '' };
const THEME_OPTIONS = [
  { id: 'clean-light', label: 'Clean Light', description: 'Bright surfaces and quiet contrast', icon: Sun },
  { id: 'studio-dark', label: 'Studio Dark', description: 'A balanced dark workspace', icon: Moon },
  { id: 'midnight-obsidian', label: 'Midnight Obsidian', description: 'Deep black surfaces with crisp edges', icon: MoonStar },
];
const ACCENT_OPTIONS = [
  { id: 'royal-blue', label: 'Royal Blue', color: '#2563eb' },
  { id: 'emerald', label: 'Emerald', color: '#059669' },
  { id: 'violet', label: 'Violet', color: '#7c3aed' },
  { id: 'amber', label: 'Amber', color: '#d97706' },
];

function createVaultId() {
  return globalThis.crypto?.randomUUID?.() || `key-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

function maskedKey(apiKey) {
  const key = String(apiKey || '');
  if (key.length <= 8) return `${key.slice(0, 2)}••••`;
  return `${key.slice(0, 4)}••••${key.slice(-4)}`;
}

function toVaultItem(providerId, apiKey, label, baseUrl, result, id = createVaultId()) {
  return {
    id,
    provider: providerId,
    apiKey,
    label: label.trim(),
    baseUrl: providerId === 'custom' ? baseUrl.trim() : '',
    status: result.verificationStatus === 'ready' ? 'ready' : 'active',
    verificationStatus: result.verificationStatus || 'verified',
    discoveredModels: result.discoveredModels || [],
    fastModel: result.fastModel || result.selectedModel || result.model || '',
    complexModel: result.complexModel || result.selectedModel || result.model || '',
    selectedModel: result.selectedModel || result.model || '',
  };
}

export default function ApiKeyModal({
  open,
  onClose,
  providers = [],
  aiConfig,
  onSaveConfig,
  onWipeSavedKeys,
  user,
  keyVaultLoading = false,
  keyVaultError = '',
  appearance = { theme: 'clean-light', accent: 'royal-blue' },
  onAppearanceChange,
}) {
  const [tab, setTab] = useState('api');
  const [vault, setVault] = useState([]);
  const [autoPick, setAutoPick] = useState(true);
  const [offlineSimulator, setOfflineSimulator] = useState(false);
  const [manualSelection, setManualSelection] = useState('');
  const [form, setForm] = useState(EMPTY_KEY_FORM);
  const [filter, setFilter] = useState('');
  const [hideAdded, setHideAdded] = useState(false);
  const [providerPickerOpen, setProviderPickerOpen] = useState(false);
  const [adding, setAdding] = useState(false);
  const [busyKeyId, setBusyKeyId] = useState('');
  const [formError, setFormError] = useState('');
  const [keyErrors, setKeyErrors] = useState({});
  const [confirmWipe, setConfirmWipe] = useState(false);
  const [wipingKeys, setWipingKeys] = useState(false);
  const providerPickerRef = useRef(null);
  const providerMenuRef = useRef(null);
  const [providerMenuPosition, setProviderMenuPosition] = useState(null);
  const [appearanceDraft, setAppearanceDraft] = useState(appearance);

  const providerById = useMemo(
    () => new Map(providers.map((provider) => [provider.id, provider])),
    [providers],
  );
  const selectedProvider = providerById.get(form.provider);
  const manualChoices = vault.flatMap((entry) => {
    const models = [...new Set([
      ...(Array.isArray(entry.discoveredModels) ? entry.discoveredModels : []),
      entry.selectedModel,
    ].filter(Boolean))];
    return models.map((model) => ({
      value: `${entry.id}::${model}`,
      label: `${providerById.get(entry.provider)?.name || entry.provider}${entry.label ? ` · ${entry.label}` : ''} — ${model}`,
    }));
  });
  const addedProviders = useMemo(
    () => new Set(vault.map((entry) => entry.provider)),
    [vault],
  );
  const filteredProviders = providers.filter((provider) => {
    const query = filter.trim().toLowerCase();
    const matchesText = !query ||
      provider.name.toLowerCase().includes(query) ||
      provider.id.toLowerCase().includes(query) ||
      (provider.baseUrl || '').toLowerCase().includes(query) ||
      vault.some((entry) => entry.provider === provider.id && entry.label.toLowerCase().includes(query));
    return matchesText && !(hideAdded && addedProviders.has(provider.id));
  });

  const updateProviderMenuPosition = useCallback(() => {
    const trigger = providerPickerRef.current;
    if (!trigger) return;

    const rect = trigger.getBoundingClientRect();
    const viewportPadding = 12;
    const gap = 6;
    const desiredHeight = 280;
    const spaceBelow = window.innerHeight - rect.bottom - viewportPadding - gap;
    const spaceAbove = rect.top - viewportPadding - gap;
    const placeAbove = spaceBelow < desiredHeight && spaceAbove > spaceBelow;
    const availableHeight = placeAbove ? spaceAbove : spaceBelow;
    const maxHeight = Math.max(100, Math.min(desiredHeight, availableHeight));
    const width = Math.min(Math.max(rect.width, 320), window.innerWidth - viewportPadding * 2);
    const left = Math.min(
      Math.max(viewportPadding, rect.left),
      window.innerWidth - viewportPadding - width,
    );

    setProviderMenuPosition({
      position: 'fixed',
      left,
      top: placeAbove ? Math.max(viewportPadding, rect.top - maxHeight - gap) : rect.bottom + gap,
      width,
      maxHeight,
    });
  }, []);

  useLayoutEffect(() => {
    if (!providerPickerOpen) {
      setProviderMenuPosition(null);
      return undefined;
    }

    updateProviderMenuPosition();
    const handlePointerDown = (event) => {
      if (
        !providerPickerRef.current?.contains(event.target) &&
        !providerMenuRef.current?.contains(event.target)
      ) {
        setProviderPickerOpen(false);
      }
    };
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setProviderPickerOpen(false);
        providerPickerRef.current?.focus();
      }
    };
    const handlePositionChange = () => updateProviderMenuPosition();

    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('scroll', handlePositionChange, true);
    window.addEventListener('resize', handlePositionChange);

    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('scroll', handlePositionChange, true);
      window.removeEventListener('resize', handlePositionChange);
    };
  }, [providerPickerOpen, updateProviderMenuPosition]);

  useEffect(() => {
    if (!open) return;
    setTab('api');
    setVault(Array.isArray(aiConfig.vault) ? aiConfig.vault : []);
    setAutoPick(typeof aiConfig.autoPick === 'boolean' ? aiConfig.autoPick : true);
    setOfflineSimulator(Boolean(aiConfig.offlineSimulator));
    setManualSelection(aiConfig.manualKeyId && aiConfig.manualModel
      ? `${aiConfig.manualKeyId}::${aiConfig.manualModel}`
      : '');
    setForm(EMPTY_KEY_FORM);
    setFilter('');
    setHideAdded(false);
    setProviderPickerOpen(false);
    setFormError('');
    setKeyErrors({});
  }, [open]);

  useEffect(() => {
    if (!user?.uid) {
      setVault([]);
      setManualSelection('');
      setConfirmWipe(false);
      return;
    }
    if (open) setVault(Array.isArray(aiConfig.vault) ? aiConfig.vault : []);
  }, [user?.uid, open, aiConfig.vault]);

  useEffect(() => {
    if (open) setAppearanceDraft(appearance);
  }, [open, appearance.theme, appearance.accent]);

  if (!open) return null;

  const updateForm = (field, value) => setForm((current) => ({ ...current, [field]: value }));

  const verifyKey = async (providerId, apiKey, baseUrl, model = '') => {
    const response = await fetch(apiUrl('/api/ai/verify'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        provider: providerId,
        apiKey,
        model,
        baseUrl: providerId === 'custom' ? baseUrl.trim() : undefined,
      }),
    });
    const data = await response.json();
    if (!response.ok || !data.ok) throw new Error(data.error || 'Provider verification failed.');
    return data;
  };

  const buildConfig = (overrides = {}) => {
    const selected = (overrides.manualSelection ?? manualSelection).split('::');
    return {
      vault: overrides.vault ?? vault,
      autoPick: overrides.autoPick ?? autoPick,
      offlineSimulator: overrides.offlineSimulator ?? offlineSimulator,
      manualProvider: overrides.offlineSimulator ?? offlineSimulator ? 'sandbox-simulator' : '',
      manualKeyId: selected[0] || '',
      manualModel: selected.slice(1).join('::'),
    };
  };

  const persistConfig = async (config) => {
    if (!user?.uid) throw new Error('Sign in before saving API keys.');
    if (keyVaultLoading) throw new Error('Your encrypted key vault is still loading.');
    if (keyVaultError) throw new Error(keyVaultError);
    await onSaveConfig(config);
  };

  const handleAddKey = async (event) => {
    event.preventDefault();
    const providerId = form.provider;
    const apiKey = form.apiKey.trim();
    if (!providerId) {
      setFormError('Choose a provider first.');
      return;
    }
    if (!apiKey) {
      setFormError('Paste an API key to add it.');
      return;
    }
    if (providerId === 'custom' && !form.baseUrl.trim()) {
      setFormError('Enter the public HTTPS base URL for this key.');
      return;
    }
    if (vault.length >= 20) {
      setFormError('The key vault can hold up to 20 keys.');
      return;
    }
    if (!user?.uid) {
      setFormError('Sign in to save API keys to your encrypted account vault.');
      return;
    }

    setAdding(true);
    setFormError('');
    try {
      const result = await verifyKey(
        providerId,
        apiKey,
        form.baseUrl,
        providerId === 'custom' ? form.model.trim() || selectedProvider?.defaultModel || '' : '',
      );
      const item = toVaultItem(providerId, apiKey, form.label, form.baseUrl, result);
      const nextVault = [...vault, item];
      await persistConfig(buildConfig({ vault: nextVault }));
      setVault(nextVault);
      setForm({ ...EMPTY_KEY_FORM, provider: providerId });
      setProviderPickerOpen(false);
      setFilter('');
    } catch (error) {
      setFormError(error.message);
    } finally {
      setAdding(false);
    }
  };

  const handleReverify = async (entry) => {
    setBusyKeyId(entry.id);
    setKeyErrors((current) => ({ ...current, [entry.id]: '' }));
    setVault((current) => current.map((item) =>
      item.id === entry.id ? { ...item, status: 'checking' } : item));
    let result;
    try {
      result = await verifyKey(entry.provider, entry.apiKey, entry.baseUrl, entry.selectedModel);
    } catch (error) {
      const nextVault = vault.map((item) =>
        item.id === entry.id ? { ...item, status: 'invalid' } : item);
      try {
        await persistConfig(buildConfig({ vault: nextVault }));
        setVault(nextVault);
        setKeyErrors((current) => ({ ...current, [entry.id]: error.message }));
      } catch (saveError) {
        setVault(vault);
        setKeyErrors((current) => ({ ...current, [entry.id]: `${error.message} Could not save status: ${saveError.message}` }));
      }
      setBusyKeyId('');
      return;
    }

    const verified = toVaultItem(
      entry.provider,
      entry.apiKey,
      entry.label,
      entry.baseUrl,
      result,
      entry.id,
    );
    const nextVault = vault.map((item) => item.id === entry.id ? verified : item);
    try {
      await persistConfig(buildConfig({ vault: nextVault }));
      setVault(nextVault);
    } catch (error) {
      setVault(vault);
      setKeyErrors((current) => ({ ...current, [entry.id]: error.message }));
    } finally {
      setBusyKeyId('');
    }
  };

  const handleRemoveKey = async (entry) => {
    const nextVault = vault.filter((item) => item.id !== entry.id);
    const nextManualSelection = manualSelection.startsWith(`${entry.id}::`) ? '' : manualSelection;
    setBusyKeyId(entry.id);
    setKeyErrors((current) => ({ ...current, [entry.id]: '' }));
    try {
      await persistConfig(buildConfig({
        vault: nextVault,
        manualSelection: nextManualSelection,
      }));
      setVault(nextVault);
      setManualSelection(nextManualSelection);
    } catch (error) {
      setKeyErrors((current) => ({ ...current, [entry.id]: error.message }));
    } finally {
      setBusyKeyId('');
    }
  };

  const handleWipeKeys = async () => {
    if (!user?.uid || !onWipeSavedKeys || keyVaultLoading || adding || busyKeyId) return;
    setWipingKeys(true);
    setFormError('');
    try {
      await onWipeSavedKeys();
      setVault([]);
      setManualSelection('');
      setAutoPick(true);
      setOfflineSimulator(false);
      setConfirmWipe(false);
      setKeyErrors({});
    } catch (error) {
      setFormError(error.message);
    } finally {
      setWipingKeys(false);
    }
  };

  const handleSave = async (event) => {
    event.preventDefault();
    try {
      await persistConfig(buildConfig());
      onClose();
    } catch (error) {
      setFormError(error.message);
    }
  };

  const handleSimulatorChange = (enabled) => {
    setOfflineSimulator(enabled);
    setAutoPick(!enabled);
  };

  const changeAppearance = (field, value) => {
    const next = { ...appearanceDraft, [field]: value };
    setAppearanceDraft(next);
    onAppearanceChange?.(next);
  };

  const statusText = (entry) => {
    if (entry.status === 'checking') return 'Verifying…';
    if (entry.status === 'invalid') return 'Invalid key';
    if (entry.status === 'ready') return 'Verified / Ready';
    if (entry.status === 'active') return 'Verified';
    return 'Not verified';
  };

  return (
    <div className="sv-modal-backdrop" onClick={onClose}>
      <section
        className="sv-modal sv-settings-modal sv-key-vault-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="sv-settings-title"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="sv-modal-head">
          <div className="sv-settings-title">
            <span className="sv-settings-mark"><Settings size={19} /></span>
            <div>
              <h2 id="sv-settings-title">Settings</h2>
              <p>Manage provider keys and let the router choose a model for each edit.</p>
            </div>
          </div>
          <button type="button" className="btn btn-ghost" onClick={onClose} aria-label="Close settings">
            <X size={18} />
          </button>
        </div>

        <div className="sv-settings-tabs" role="tablist" aria-label="Settings sections">
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'api'}
            className={tab === 'api' ? 'active' : ''}
            onClick={() => setTab('api')}
          >
            <KeyRound size={15} /> API Settings
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'privacy'}
            className={tab === 'privacy' ? 'active' : ''}
            onClick={() => setTab('privacy')}
          >
            <ShieldCheck size={15} /> Privacy &amp; General
          </button>
          {user?.uid && (
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'appearance'}
              className={tab === 'appearance' ? 'active' : ''}
              onClick={() => setTab('appearance')}
            >
              <Palette size={15} /> Appearance &amp; Theme
            </button>
          )}
        </div>

        <form onSubmit={handleSave}>
          {tab === 'api' ? (
            <div className="sv-vault-content">
              <div className="sv-routing-panel sv-vault-router">
                <div className="sv-vault-router-copy">
                  <span className="sv-vault-router-icon"><Settings size={16} /></span>
                  <div>
                    <strong>Auto-pick best model from all saved keys</strong>
                    <span>Rank each key for the task, then fail over if a provider is busy.</span>
                  </div>
                </div>
                <label className="sv-routing-toggle">
                  <input
                    type="checkbox"
                    checked={autoPick}
                    onChange={(event) => setAutoPick(event.target.checked)}
                    aria-label="Auto-pick best model from all saved keys"
                  />
                  <span className="sv-toggle-track" aria-hidden="true" />
                </label>
                {!autoPick && (
                  <label className="sv-settings-field sv-manual-key-choice">
                    <span>Manual model override</span>
                    <select
                      className="sv-select"
                      value={manualSelection}
                      onChange={(event) => setManualSelection(event.target.value)}
                      required
                    >
                      <option value="">Select a saved key and model</option>
                      {manualChoices.map((choice) => (
                        <option key={choice.value} value={choice.value}>{choice.label}</option>
                      ))}
                    </select>
                  </label>
                )}
              </div>

              <section className="sv-add-key-panel" aria-labelledby="sv-add-key-title">
                <div className="sv-vault-section-heading">
                  <div>
                    <h3 id="sv-add-key-title">Add a key</h3>
                    <p>Connect a provider key. If the provider is busy, it’s saved as ready and retried on your next edit.</p>
                  </div>
                  <span className="sv-local-badge"><LockKeyhole size={12} /> Encrypted in browser</span>
                </div>

                {keyVaultLoading && <p className="sv-vault-loading" role="status">Restoring your encrypted key vault…</p>}
                {keyVaultError && <p className="sv-provider-error" role="alert">{keyVaultError}</p>}
                <div className="sv-add-key-grid">
                  <div className="sv-provider-picker-wrap">
                    <span className="sv-field-label">Platform</span>
                    <button
                      ref={providerPickerRef}
                      type="button"
                      className={`sv-provider-picker ${providerPickerOpen ? 'open' : ''}`}
                      aria-haspopup="listbox"
                      aria-expanded={providerPickerOpen}
                      onClick={() => setProviderPickerOpen((value) => !value)}
                    >
                      <span>{selectedProvider?.name || 'Select a provider'}</span>
                      <ChevronDown size={16} />
                    </button>
                  </div>

                  {form.provider === 'custom' && (
                    <>
                      <label className="sv-settings-field sv-add-key-full">
                        <span>Public HTTPS base URL</span>
                        <input
                          className="sv-input"
                          type="url"
                          value={form.baseUrl}
                          onChange={(event) => updateForm('baseUrl', event.target.value)}
                          placeholder="https://api.example.com/v1"
                          maxLength={2048}
                          required
                        />
                      </label>
                      <label className="sv-settings-field sv-add-key-full">
                        <span>Fallback model ID <small>Used when this endpoint does not list models</small></span>
                        <input
                          className="sv-input"
                          type="text"
                          value={form.model}
                          onChange={(event) => updateForm('model', event.target.value)}
                          placeholder={selectedProvider?.defaultModel || 'gpt-4o-mini'}
                          maxLength={200}
                        />
                      </label>
                    </>
                  )}

                  <label className="sv-settings-field">
                    <span>API key</span>
                    <input
                      className="sv-input mono"
                      type="password"
                      autoComplete="new-password"
                      value={form.apiKey}
                      onChange={(event) => updateForm('apiKey', event.target.value)}
                      placeholder="Paste key here"
                      maxLength={512}
                      required
                    />
                  </label>
                  <label className="sv-settings-field">
                    <span>Label <small>Optional</small></span>
                    <input
                      className="sv-input"
                      type="text"
                      value={form.label}
                      onChange={(event) => updateForm('label', event.target.value)}
                      placeholder="e.g. Personal Groq #1"
                      maxLength={80}
                    />
                  </label>
                </div>

                {formError && <p className="sv-provider-error" role="alert">{formError}</p>}
                <button type="button" className="btn btn-primary sv-add-key-button" disabled={adding || busyKeyId !== '' || keyVaultLoading || Boolean(keyVaultError)} onClick={handleAddKey}>
                  <KeyRound size={15} /> {adding ? 'Verifying key and models…' : 'Add key'}
                </button>
              </section>

              <section className="sv-saved-keys" aria-labelledby="sv-saved-keys-title">
                <div className="sv-vault-section-heading">
                  <div>
                    <h3 id="sv-saved-keys-title">Saved keys</h3>
                    <p>Keys persist across refreshes &amp; tabs for your account (never stored on server).</p>
                  </div>
                  <span className="sv-vault-count">{vault.length} {vault.length === 1 ? 'key' : 'keys'}</span>
                </div>
                {vault.length ? (
                  <div className="sv-saved-key-list">
                    {vault.map((entry) => {
                      const provider = providerById.get(entry.provider);
                      return (
                        <article className="sv-saved-key" key={entry.id}>
                          <div className="sv-saved-key-main">
                            <span className="sv-provider-badge">{provider?.name || entry.provider}</span>
                            <div className="sv-saved-key-copy">
                              <strong>{entry.label || provider?.name || entry.provider}</strong>
                              <code>{maskedKey(entry.apiKey)}</code>
                            </div>
                          </div>
                          <div className="sv-saved-key-model">
                            <span className={`sv-key-status ${entry.status === 'active' || entry.status === 'ready' ? 'active' : entry.status === 'invalid' ? 'invalid' : 'pending'}`}>
                              {(entry.status === 'active' || entry.status === 'ready') && <Check size={12} />}
                              {statusText(entry)}
                            </span>
                            <strong title={entry.selectedModel}>{entry.selectedModel || 'No model discovered'}</strong>
                            {entry.fastModel && <small>Fast: {entry.fastModel}</small>}
                            {entry.complexModel && <small>Complex: {entry.complexModel}</small>}
                          </div>
                          <div className="sv-saved-key-actions">
                            <button
                              type="button"
                              className="btn btn-outline"
                              disabled={busyKeyId !== '' || adding || keyVaultLoading || Boolean(keyVaultError)}
                              onClick={() => handleReverify(entry)}
                            >
                              {busyKeyId === entry.id ? 'Checking…' : 'Re-verify'}
                            </button>
                            <button
                              type="button"
                              className="btn btn-ghost sv-remove-key"
                              aria-label={`Remove ${entry.label || provider?.name || entry.provider} key`}
                              disabled={busyKeyId !== '' || adding || keyVaultLoading || Boolean(keyVaultError)}
                              onClick={() => handleRemoveKey(entry)}
                            >
                              <Trash2 size={15} />
                            </button>
                          </div>
                          {keyErrors[entry.id] && <p className="sv-provider-error" role="alert">{keyErrors[entry.id]}</p>}
                        </article>
                      );
                    })}
                  </div>
                ) : (
                  <div className="sv-vault-empty">
                    <KeyRound size={20} />
                    <strong>No keys saved yet</strong>
                    <span>Add a provider key above to enable automatic model selection.</span>
                  </div>
                )}
              </section>
            </div>
          ) : tab === 'appearance' && user?.uid ? (
            <div className="sv-appearance-content">
              <section className="sv-appearance-section" aria-labelledby="sv-theme-title">
                <div className="sv-vault-section-heading">
                  <div>
                    <h3 id="sv-theme-title">Workspace theme</h3>
                    <p>Choose the surface treatment used across the marketplace, Studio, and settings.</p>
                  </div>
                </div>
                <div className="sv-theme-options" role="radiogroup" aria-labelledby="sv-theme-title">
                  {THEME_OPTIONS.map(({ id, label, description, icon: Icon }) => (
                    <button
                      type="button"
                      role="radio"
                      aria-checked={appearanceDraft.theme === id}
                      className={`sv-theme-option ${appearanceDraft.theme === id ? 'selected' : ''}`}
                      data-theme-preview={id}
                      key={id}
                      onClick={() => changeAppearance('theme', id)}
                    >
                      <Icon size={18} />
                      <span>
                        <strong>{label}</strong>
                        <small>{description}</small>
                      </span>
                    </button>
                  ))}
                </div>
              </section>

              <section className="sv-appearance-section" aria-labelledby="sv-accent-title">
                <div className="sv-vault-section-heading">
                  <div>
                    <h3 id="sv-accent-title">Accent color</h3>
                    <p>Applied to primary actions, focus indicators, and selection states.</p>
                  </div>
                </div>
                <div className="sv-accent-options" role="radiogroup" aria-labelledby="sv-accent-title">
                  {ACCENT_OPTIONS.map(({ id, label, color }) => (
                    <button
                      type="button"
                      role="radio"
                      aria-checked={appearanceDraft.accent === id}
                      className={`sv-accent-option ${appearanceDraft.accent === id ? 'selected' : ''}`}
                      key={id}
                      onClick={() => changeAppearance('accent', id)}
                    >
                      <span className="sv-accent-swatch" style={{ backgroundColor: color }} />
                      {label}
                    </button>
                  ))}
                </div>
                <p className="sv-appearance-note">Appearance is saved in this browser. API keys are encrypted and scoped to your account.</p>
              </section>
            </div>
          ) : (
            <div className="sv-general-content">
              <section className="sv-general-card sv-general-security">
                <span className="sv-privacy-icon"><ShieldCheck size={20} /></span>
                <div>
                  <h3>Encrypted in browser</h3>
                  <p>Keys persist across refreshes and tabs for your account. They are encrypted locally, sent only with AI requests, and never stored on the server or in project history.</p>
                  <p>Custom endpoints must use public HTTPS. The server blocks private and local IP destinations.</p>
                  {user?.uid && (
                    <div className="sv-wipe-keys">
                      {confirmWipe ? (
                        <>
                          <span>Wipe every saved API key for this account from this browser?</span>
                          <button type="button" className="btn btn-outline" onClick={() => setConfirmWipe(false)} disabled={wipingKeys || keyVaultLoading || adding || Boolean(busyKeyId)}>Cancel</button>
                          <button type="button" className="btn btn-danger" onClick={handleWipeKeys} disabled={wipingKeys || keyVaultLoading || adding || Boolean(busyKeyId)}>
                            {wipingKeys ? 'Wiping…' : 'Confirm wipe'}
                          </button>
                        </>
                      ) : (
                        <button type="button" className="btn btn-danger" onClick={() => setConfirmWipe(true)} disabled={keyVaultLoading || adding || Boolean(busyKeyId)}>
                          <Trash2 size={14} /> Wipe All Saved Keys
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </section>

              <section className="sv-general-card sv-simulator-card">
                <div>
                  <span className="sv-general-icon"><CircleHelp size={17} /></span>
                  <div>
                    <h3>Offline simulator</h3>
                    <p>Try simple visual and copy changes locally without sending a request to an AI provider.</p>
                  </div>
                </div>
                <button
                  type="button"
                  className={`sv-simulator-toggle ${offlineSimulator ? 'enabled' : ''}`}
                  role="switch"
                  aria-checked={offlineSimulator}
                  onClick={() => handleSimulatorChange(!offlineSimulator)}
                >
                  {offlineSimulator ? 'On' : 'Use simulator'}
                </button>
              </section>

              <section className="sv-general-card sv-account-card">
                <div>
                  <span className="sv-general-icon"><LockKeyhole size={17} /></span>
                  <div>
                    <h3>Account status</h3>
                    <p>{user?.email || 'You are browsing as a guest.'}</p>
                  </div>
                </div>
                <span className={`sv-account-status ${user?.emailVerified ? 'verified' : 'unverified'}`}>
                  {user ? (user.emailVerified ? 'Email verified' : 'Verification needed') : 'Guest'}
                </span>
              </section>
              {formError && <p className="sv-provider-error" role="alert">{formError}</p>}
            </div>
          )}

          <div className="sv-settings-footer">
            <span className="sv-settings-save-note">
              {tab === 'appearance' ? 'Appearance saves automatically in this browser.' : 'API key changes save automatically to your encrypted account vault.'}
            </span>
            <div className="sv-settings-footer-actions">
              <button type="button" className="btn btn-outline" onClick={onClose}>Cancel</button>
              <button type="submit" className="btn btn-primary" disabled={adding || Boolean(busyKeyId) || wipingKeys}>
                <Check size={15} /> Save settings
              </button>
            </div>
          </div>
        </form>
      </section>
      {providerPickerOpen && createPortal(
        <div
          ref={providerMenuRef}
          className="sv-provider-menu"
          style={{
            ...providerMenuPosition,
            visibility: providerMenuPosition ? 'visible' : 'hidden',
          }}
          onClick={(event) => event.stopPropagation()}
        >
          <label className="sv-provider-search">
            <Search size={15} />
            <input
              autoFocus
              type="search"
              value={filter}
              onChange={(event) => setFilter(event.target.value)}
              placeholder="Filter providers or keys"
              aria-label="Filter providers or keys"
            />
          </label>
          <label className="sv-hide-added">
            <input
              type="checkbox"
              checked={hideAdded}
              onChange={(event) => setHideAdded(event.target.checked)}
            />
            Hide added providers
          </label>
          <div className="sv-provider-options" role="listbox" aria-label="AI providers">
            {filteredProviders.map((provider) => {
              const alreadyAdded = addedProviders.has(provider.id);
              return (
                <button
                  type="button"
                  role="option"
                  aria-selected={form.provider === provider.id}
                  key={provider.id}
                  className="sv-provider-option"
                  onClick={() => {
                    setForm((current) => ({
                      ...current,
                      provider: provider.id,
                      baseUrl: provider.id === 'custom' ? current.baseUrl : '',
                    }));
                    setProviderPickerOpen(false);
                    setFilter('');
                    setFormError('');
                  }}
                >
                  <span>
                    <strong>{provider.name}</strong>
                    {provider.id === 'custom' && <small>Enter your own public HTTPS base URL</small>}
                  </span>
                  {alreadyAdded && <em>Added</em>}
                </button>
              );
            })}
            {!filteredProviders.length && (
              <p className="sv-provider-empty">No matching providers or saved key labels.</p>
            )}
          </div>
        </div>,
        document.body,
      )}
    </div>
  );
}
