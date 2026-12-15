import React, { useState, useMemo, useEffect } from 'react';
import { downloadProjectZip } from '../authenticatedDownload.js';
import { apiUrl } from '../api.js';
import {
  Search,
  Sparkles,
  Settings,
  Eye,
  Wand2,
  KeyRound,
  Lock,
  FileArchive,
  X,
  FolderOpen,
  Download,
  UserCheck,
  LogIn,
  Pencil,
  Trash2,
  Check,
} from 'lucide-react';

const PAGE_SIZE = 24;

function NavIcon({ kind }) {
  const paths = {
    marketplace: <><path d="M4 7h16v10H4z" /><path d="M7 7V4h10v3M8 12h8M8 15h5" /></>,
    create: <><path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3z" /><path d="M18.5 15l.7 2 2 .7-2 .7-.7 2-.7-2-2-.7 2-.7.7-2z" /></>,
    zynthrion: <><circle cx="12" cy="12" r="3" /><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M18.4 5.6l-2.1 2.1M7.7 16.3l-2.1 2.1" /></>,
    learn: <><path d="M4 5.5c3-1 5.7-.6 8 1.2v12c-2.3-1.8-5-2.2-8-1.2zM12 6.7c2.3-1.8 5-2.2 8-1.2v12c-3-1-5.7-.6-8 1.2z" /></>,
    projects: <><path d="M3.5 7h17v11h-17zM6 7V5h5l2 2" /></>,
    settings: <><circle cx="12" cy="12" r="3" /><path d="M19 12l2-1-2-3-2 1a7 7 0 0 0-2-1V5h-6v3a7 7 0 0 0-2 1l-2-1-2 3 2 1v2l-2 1 2 3 2-1a7 7 0 0 0 2 1v3h6v-3a7 7 0 0 0 2-1l2 1 2-3-2-1z" /></>,
    admin: <><path d="M12 3l8 3v5c0 5-3.3 8.4-8 10-4.7-1.6-8-5-8-10V6z" /><path d="M9 12l2 2 4-4" /></>,
  };
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[kind]}</svg>;
}

export default function Marketplace({
  templates,
  onSelectTemplate,
  savedSessions,
  onResumeSession,
  onOpenApiKeyModal,
  aiConfig,
  authUser,
  zynthrionSubscription,
  onOpenAuthModal,
  onRenameSession,
  onDeleteSession,
  projectError,
  onOpenLearn,
  onOpenZynthrion,
  onCreateWithAI,
  onOpenAdmin,
  onGenerateWebsite,
  initialPrompt = '',
  onPromptChange,
}) {
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [query, setQuery] = useState('');
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [previewTemplate, setPreviewTemplate] = useState(null);
  const [showLibrary, setShowLibrary] = useState(false);
  const [downloadError, setDownloadError] = useState(null);
  const [renamingId, setRenamingId] = useState(null);
  const [renameValue, setRenameValue] = useState('');
  const [projectActionError, setProjectActionError] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleteError, setDeleteError] = useState('');
  const [createPrompt, setCreatePrompt] = useState(initialPrompt);
  const [selectedStyle, setSelectedStyle] = useState('Modern SaaS');
  const [generating, setGenerating] = useState(false);
  const [generationError, setGenerationError] = useState('');

  const categoryCounts = useMemo(() => {
    const counts = { All: templates.length };
    for (const t of templates) {
      counts[t.category] = (counts[t.category] || 0) + 1;
    }
    return counts;
  }, [templates]);

  const categories = useMemo(() => Object.keys(categoryCounts), [categoryCounts]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return templates.filter((t) => {
      const matchesCat = selectedCategory === 'All' || t.category === selectedCategory;
      const matchesQuery =
        !q ||
        t.name.toLowerCase().includes(q) ||
        t.category.toLowerCase().includes(q) ||
        t.tagline.toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });
  }, [templates, selectedCategory, query]);

  const displayed = filtered.slice(0, visibleCount);
  const hasMore = displayed.length < filtered.length;
  const hasKey = (aiConfig?.vault || []).some((entry) => Boolean(entry.apiKey?.trim()));
  const isSiteVaultAdmin = authUser?.emailVerified === true &&
    authUser.email?.toLowerCase() === 'arinbappu@gmail.com';
  const styleChoices = ['Modern SaaS', 'Luxury Dark', 'Minimalist Portfolio', 'Local Cafe'];

  useEffect(() => {
    setCreatePrompt(initialPrompt || '');
  }, [initialPrompt]);

  const handleGenerate = async (event) => {
    event.preventDefault();
    if (!createPrompt.trim()) {
      setGenerationError('Describe the website you want to make.');
      return;
    }
    setGenerating(true);
    setGenerationError('');
    try {
      await onGenerateWebsite({ prompt: createPrompt.trim(), style: selectedStyle });
      setCreatePrompt('');
      onPromptChange?.('');
    } catch (error) {
      setGenerationError(error.message);
    } finally {
      setGenerating(false);
    }
  };

  const handleCategoryPick = (cat) => {
    setSelectedCategory(cat);
    setVisibleCount(PAGE_SIZE);
  };

  const handleDownload = async (session) => {
    if (!authUser?.emailVerified) {
      onOpenAuthModal();
      return;
    }
    setDownloadError(null);
    try {
      const version = session.history?.[session.currentIndex]?.version || 1;
      await downloadProjectZip(session.id, `${session.templateSlug}-v${version}.zip`);
    } catch (err) {
      setDownloadError(err.message);
    }
  };

  const handleRename = async (session) => {
    try {
      await onRenameSession(session.id, renameValue);
      setRenamingId(null);
      setProjectActionError('');
    } catch (error) {
      setProjectActionError(error.message);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await onDeleteSession(deleteTarget.id);
      setDeleteTarget(null);
      setDeleteError('');
      setProjectActionError('');
    } catch (error) {
      setDeleteError(error.message);
    }
  };

  return (
    <div>
      <header className="sv-nav">
        <div className="sv-container sv-nav-inner">
          <div className="sv-nav-brand-group">
            <button className="sv-brand" onClick={() => handleCategoryPick('All')}>
              <span className="sv-brand-mark"><NavIcon kind="marketplace" /></span>
              <span>SiteVault</span>
            </button>
            <button className="btn btn-outline sv-nav-tab" onClick={onOpenZynthrion}><NavIcon kind="zynthrion" /> Zynthrion AI</button>
            <button className="btn btn-outline sv-nav-learn sv-nav-tab" onClick={onOpenLearn}><NavIcon kind="learn" /> Learn</button>
          </div>

          <div className="sv-nav-actions">
            <button className="btn btn-outline" onClick={() => setShowLibrary(true)}>
              <NavIcon kind="projects" /> My Projects{authUser ? ` (${savedSessions.length})` : ''}
            </button>
            {authUser && (
              <button className="btn btn-outline" onClick={onOpenApiKeyModal}>
                <NavIcon kind="settings" />
                Settings
              </button>
            )}
            {isSiteVaultAdmin && (
              <button className="btn btn-outline" onClick={onOpenAdmin}><NavIcon kind="admin" /> Admin</button>
            )}
            <button className="btn btn-dark" onClick={onOpenAuthModal}>
              {authUser ? <UserCheck size={15} /> : <LogIn size={15} />}
              {authUser ? authUser.email.split('@')[0] : 'Sign In'}
            </button>
          </div>
        </div>
      </header>

      <section className="sv-hero">
        <div className="sv-container">
          <div className="sv-hero-card">
            <div>
              <span className="sv-hero-badge">
                <KeyRound size={13} /> {templates.length} Interactive Websites · $4 to $5 Each
              </span>
              <h1>Customize any industry website with AI, then unlock the clean ZIP.</h1>
              <p>
                Browse {templates.length} websites across 12 business industries—$4 or $5 each. Connect your own free Gemini, Groq, or OpenRouter key to edit design & button behavior live. Source code stays locked until purchase.
              </p>
              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                <button className="btn btn-primary" onClick={() => document.getElementById('catalog-section')?.scrollIntoView({ behavior: 'smooth' })}>
                  Browse {templates.length} Websites
                </button>
                <button className="btn btn-outline" onClick={onOpenApiKeyModal}>
                  <KeyRound size={15} /> {hasKey ? 'Manage API Keys' : 'Setup Free AI Key'}
                </button>
                {zynthrionSubscription?.active || authUser?.email?.toLowerCase() === 'arinbappu@gmail.com' ? (
                  <button type="button" className="btn btn-primary sv-zynthrion-active" onClick={onOpenZynthrion}>
                    <NavIcon kind="zynthrion" /> Zynthrion Pro Active ✓
                  </button>
                ) : (
                  <button type="button" className="btn btn-primary sv-zynthrion-subscribe" onClick={onOpenZynthrion}>
                    <NavIcon kind="zynthrion" /> Subscribe to Zynthrion Pro
                  </button>
                )}
              </div>
            </div>

            <div className="sv-hero-steps">
              <div className="sv-step-item">
                <div className="sv-step-icon"><Wand2 size={16} /></div>
                <div>
                  <strong>1. Pick & Prompt with Your API Key</strong>
                  <span>Tell the AI what to change visually and what clicking any button should do.</span>
                </div>
              </div>
              <div className="sv-step-item">
                <div className="sv-step-icon"><Lock size={16} /></div>
                <div>
                  <strong>2. Protected Live Preview + Unlimited Undo</strong>
                  <span>Test buttons and undo any step anytime. Source code stays locked on the server.</span>
                </div>
              </div>
              <div className="sv-step-item">
                <div className="sv-step-icon"><FileArchive size={16} /></div>
                <div>
                  <strong>3. Unlock Clean ZIP ($4–$5)</strong>
                  <span>Checkout unlocks the clean HTML/CSS/JS ZIP, synced with every future edit or undo.</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <main id="catalog-section" className="sv-container">
        <div className="sv-filter-bar">
          <div className="sv-cat-scroll">
            {categories.map((cat) => (
              <button
                key={cat}
                className={`sv-cat-pill ${selectedCategory === cat ? 'active' : ''}`}
                onClick={() => handleCategoryPick(cat)}
              >
                {cat} ({categoryCounts[cat]})
              </button>
            ))}
          </div>

          <div className="sv-search">
            <Search size={15} color="#5b6478" />
            <input
              type="text"
              placeholder={`Search ${templates.length} websites...`}
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setVisibleCount(PAGE_SIZE);
              }}
            />
          </div>
        </div>

        <div className="sv-grid">
          {displayed.map((tpl) => {
            const motionStyle = tpl.motionStyle || 'Interactive preview';
            return (
              <article key={tpl.id} className="sv-card">
                <div className="sv-thumb-wrap">
                  <iframe
                    className="sv-thumb-frame"
                    title={`${tpl.name} visual preview`}
                    src={apiUrl(`/api/templates/${tpl.id}/preview`)}
                    loading="lazy"
                    sandbox="allow-scripts allow-forms allow-modals"
                    tabIndex={-1}
                    aria-hidden="true"
                  />
                  <div className="sv-thumb-overlay" aria-hidden="true">
                    <span className="sv-cat-tag">{tpl.category}</span>
                    <span className="sv-price-tag">${tpl.price}</span>
                  </div>
                </div>

                <div className="sv-card-body">
                  <div className="sv-card-title-row">
                    <h3>{tpl.name}</h3>
                    <span className="sv-price-inline">${tpl.price}</span>
                  </div>
                  <div className="sv-template-tags">
                    <span className="sv-template-category">{tpl.category}</span>
                    <span className="sv-motion-tag">{motionStyle}</span>
                  </div>
                  <p>{tpl.tagline}</p>

                  <div className="sv-feat-list">
                    {tpl.features.slice(0, 3).map((f) => (
                      <span key={f} className="sv-feat-chip">{f}</span>
                    ))}
                  </div>

                  <div className="sv-card-actions">
                    <button className="btn btn-outline" onClick={() => setPreviewTemplate(tpl)}>
                      <Eye size={15} /> Live Preview
                    </button>
                    <button className="btn btn-dark" onClick={() => onSelectTemplate(tpl)}>
                      <Wand2 size={15} /> Customize
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        {hasMore && (
          <div style={{ display: 'flex', justifyContent: 'center', paddingBottom: 56 }}>
            <button className="btn btn-outline" onClick={() => setVisibleCount((c) => c + PAGE_SIZE)}>
              Load More Templates ({filtered.length - displayed.length} remaining)
            </button>
          </div>
        )}
      </main>


      {previewTemplate && (
        <div className="sv-modal-backdrop" onClick={() => setPreviewTemplate(null)}>
          <div className="sv-modal sv-modal-wide" style={{ padding: 18 }} onClick={(e) => e.stopPropagation()}>
            <div className="sv-modal-head" style={{ marginBottom: 12 }}>
              <div>
                <h2>{previewTemplate.name} — Live Protected Preview</h2>
                <span style={{ fontSize: 12.5, color: '#5b6478' }}>
                  {previewTemplate.category} · ${previewTemplate.price} · Source code locked until purchase
                </span>
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <button
                  className="btn btn-primary"
                  onClick={() => {
                    const tpl = previewTemplate;
                    setPreviewTemplate(null);
                    onSelectTemplate(tpl);
                  }}
                >
                  <Wand2 size={15} /> Customize This Website (${previewTemplate.price})
                </button>
                <button className="btn btn-ghost" onClick={() => setPreviewTemplate(null)}>
                  <X size={18} />
                </button>
              </div>
            </div>
            <iframe
              title={`${previewTemplate.name} Full Preview`}
              src={apiUrl(`/api/templates/${previewTemplate.id}/preview`)}
              style={{ width: '100%', height: '70vh', border: '1px solid #e2e7f0', borderRadius: 10 }}
              sandbox="allow-scripts allow-forms allow-modals"
            />
          </div>
        </div>
      )}

      {showLibrary && (
        <div className="sv-modal-backdrop" onClick={() => setShowLibrary(false)}>
          <div className="sv-modal" onClick={(e) => e.stopPropagation()}>
            <div className="sv-modal-head">
              <h2>My Customized Projects & Purchases</h2>
              <button className="btn btn-ghost" onClick={() => setShowLibrary(false)}>
                <X size={18} />
              </button>
            </div>
            <div style={{ display: 'grid', gap: 10 }}>
              {!authUser ? (
                <div className="sv-alert info">
                  Sign in to save and manage your customized projects.
                  <button
                    type="button"
                    className="btn btn-outline"
                    style={{ display: 'flex', marginTop: 10 }}
                    onClick={() => {
                      setShowLibrary(false);
                      onOpenAuthModal();
                    }}
                  >
                    <LogIn size={14} /> Sign in
                  </button>
                </div>
              ) : (
                <>
              {(projectError || projectActionError) && (
                <div className="sv-alert error">{projectActionError || projectError}</div>
              )}
              {downloadError && <div className="sv-alert error">{downloadError}</div>}
              {savedSessions.map((s) => {
                const activeVer = s.history?.[s.currentIndex];
                return (
                  <div key={s.id} className="sv-panel-box" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
                    <div>
                      {renamingId === s.id ? (
                        <form
                          onSubmit={(event) => {
                            event.preventDefault();
                            handleRename(s);
                          }}
                          style={{ display: 'flex', gap: 6 }}
                        >
                          <input
                            autoFocus
                            aria-label="Project name"
                            value={renameValue}
                            maxLength={80}
                            onChange={(event) => setRenameValue(event.target.value)}
                          />
                          <button className="btn btn-outline" type="submit" disabled={!renameValue.trim()}>
                            <Check size={14} /> Save
                          </button>
                        </form>
                      ) : (
                        <strong>{s.projectName || s.templateName}</strong>
                      )}
                      <div style={{ fontSize: 12, color: '#5b6478' }}>
                        v{activeVer?.version || 1} · {s.paid ? `Purchased (${s.receiptId})` : 'Preview Mode (Unpaid)'}
                      </div>
                    </div>
                    <div style={{ display: 'flex', gap: 8 }}>
                      {renamingId !== s.id && (
                        <>
                          <button
                            type="button"
                            className="btn btn-outline"
                            title="Rename project"
                            aria-label={`Rename ${s.projectName || s.templateName}`}
                            onClick={() => {
                              setRenameValue(s.projectName || s.templateName);
                              setRenamingId(s.id);
                              setProjectActionError('');
                            }}
                          >
                            <Pencil size={14} />
                          </button>
                          <button
                            type="button"
                            className="btn btn-outline"
                            title="Delete project"
                            aria-label={`Delete ${s.projectName || s.templateName}`}
                            onClick={() => {
                              setDeleteTarget(s);
                              setDeleteError('');
                            }}
                          >
                            <Trash2 size={14} />
                          </button>
                        </>
                      )}
                      {s.paid && (
                        <button
                          type="button"
                          onClick={() => handleDownload(s)}
                          className="btn btn-emerald"
                        >
                          <Download size={14} /> ZIP
                        </button>
                      )}
                      <button
                        className="btn btn-dark"
                        onClick={() => {
                          setShowLibrary(false);
                          onResumeSession(s);
                        }}
                      >
                        Open Studio
                      </button>
                    </div>
                  </div>
                );
              })}
              {savedSessions.length === 0 && !projectError && (
                <div style={{ color: '#5b6478', fontSize: 13 }}>
                  No customized projects yet. Choose a template and open it in Studio to get started.
                </div>
              )}
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {deleteTarget && (
        <div
          className="sv-delete-backdrop"
          onClick={() => setDeleteTarget(null)}
          onKeyDown={(event) => {
            if (event.key === 'Escape') setDeleteTarget(null);
          }}
        >
          <section
            className="sv-delete-dialog"
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="sv-delete-title"
            aria-describedby="sv-delete-description"
            onClick={(event) => event.stopPropagation()}
          >
            <h2 id="sv-delete-title">
              Are you sure you want to delete {deleteTarget.projectName || deleteTarget.templateName}?
            </h2>
            <p id="sv-delete-description">
              This project and its AI version history will be permanently removed.
            </p>
            {deleteError && <div className="sv-alert error">{deleteError}</div>}
            <div className="sv-delete-actions">
              <button
                type="button"
                className="sv-delete-cancel"
                autoFocus
                onClick={() => setDeleteTarget(null)}
              >
                Cancel
              </button>
              <button type="button" className="sv-delete-confirm" onClick={handleDelete}>
                Yes, Delete Project
              </button>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
