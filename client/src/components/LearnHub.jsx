import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  FlaskConical,
  Heart,
  Play,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { apiUrl } from '../api.js';

function LearnLogo() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 5.5c3-1 5.7-.6 8 1.2v12c-2.3-1.8-5-2.2-8-1.2zM12 6.7c2.3-1.8 5-2.2 8-1.2v12c-3-1-5.7-.6-8 1.2z" />
    </svg>
  );
}

const COURSE_CATALOG = [
  {
    title: 'Prompt Engineering',
    slug: 'prompt-engineering',
    description: 'Shaping single or chained AI responses',
    topics: 'Instructions, examples, formatting rules',
    technical: true,
  },
  {
    title: 'Context Engineering',
    slug: 'context-engineering',
    description: 'Feeding the right data at the right time',
    topics: 'RAG pipelines, memory, APIs, state',
    technical: true,
  },
  {
    title: 'Reverse Engineering',
    slug: 'reverse-engineering',
    description: 'Working backward from a finished artifact',
    topics: 'Binaries, network traffic, UI, hardware',
    technical: true,
  },
  {
    title: 'Chaos Engineering',
    slug: 'chaos-engineering',
    description: 'Testing system resilience under stress',
    topics: 'Production servers, network delays, faults',
    technical: true,
  },
  {
    title: 'Social Engineering',
    slug: 'social-engineering',
    description: 'Exploiting human trust and habits',
    topics: 'Communication, pretexting, psychology',
    technical: false,
  },
];

function getYouTubeVideoId(value) {
  try {
    const url = new URL(value);
    if (url.protocol !== 'https:' || url.username || url.password) return null;
    if (['youtube.com', 'www.youtube.com'].includes(url.hostname) && url.pathname === '/watch') {
      const id = url.searchParams.get('v');
      return id && /^[A-Za-z0-9_-]{11}$/.test(id) ? id : null;
    }
    if (url.hostname === 'youtu.be') {
      const match = url.pathname.match(/^\/([A-Za-z0-9_-]{11})\/?$/);
      return match?.[1] || null;
    }
  } catch {
    return null;
  }
  return null;
}

const PROMPT_EXAMPLES = [
  'Build a neighborhood bakery website with a warm cream palette, a seasonal menu, opening hours, and an order-ahead button.',
  'Create a quiet portfolio for an architectural photographer, with a charcoal canvas, full-bleed project stories, and a contact form.',
  'Design a small-business bookkeeping SaaS landing page with a clear pricing comparison, customer proof, and a working FAQ accordion.',
];

const ARTICLES = [
  {
    title: 'Give the model a clear brief',
    copy: 'Name the audience, intended action, essential content, and visual direction. A concrete acceptance test makes the result easier to review.',
  },
  {
    title: 'Treat outputs as drafts',
    copy: 'Models predict likely text from the context they receive. Verify details, try the interaction, and refine one small part at a time.',
  },
  {
    title: 'Keep keys in Settings',
    copy: 'Save API keys in SiteVault Settings. The learning labs only send a key with a request when you choose to run an AI exercise.',
  },
];

const HOSTING_DESTINATIONS = [
  ['Netlify Drop', 'https://app.netlify.com/drop'],
  ['Cloudflare Pages', 'https://pages.cloudflare.com/'],
  ['Vercel', 'https://vercel.com/'],
  ['GitHub Pages', 'https://pages.github.com/'],
];

const CONTEXT_SAMPLES = [
  {
    title: 'Product catalog',
    context: JSON.stringify({
      product: 'Field Notes Backpack',
      material: 'recycled canvas',
      capacity: '18 L',
      warranty: '2 years',
    }, null, 2),
    question: 'What is the warranty period and what material is used?',
  },
  {
    title: 'Support policy',
    context: JSON.stringify({
      returns: 'Accepted within 30 days of delivery',
      condition: 'Unused items in original packaging',
      refund_time: '5 business days after inspection',
    }, null, 2),
    question: 'How long do customers have to return an item?',
  },
];

const REVERSE_LEVELS = [
  {
    title: 'HTTP headers',
    prompt: 'Read the x-access-code header.',
    artifact: 'HTTP/1.1 200 OK\ncontent-type: application/json\nx-route: /api/dispatch\nx-access-code: amber-7',
    answer: 'amber-7',
  },
  {
    title: 'Base64 and JSON',
    prompt: 'Decode the payload and report its region.',
    artifact: 'eyJzdGF0dXMiOiJwZW5kaW5nIiwicmVnaW9uIjoiY29iYWx0LTIifQ==',
    answer: 'cobalt-2',
  },
  {
    title: 'DOM and CSS',
    prompt: 'The hidden label is supplied by the CSS content rule. What value does it reveal?',
    artifact: '<span class="inspection-label"></span>\n.inspection-label::after { content: "maple-4"; display: none; }',
    answer: 'maple-4',
  },
];

const AWARENESS_CHECKLIST = [
  'Verify unexpected requests through a known, separate contact channel.',
  'Never share passwords, recovery codes, or one-time sign-in codes.',
  'Check the full sender address and destination domain before responding.',
  'Pause when a message creates urgency, secrecy, or pressure to bypass policy.',
  'Report suspicious messages using your organization’s approved process.',
];

let fallbackSessionId = '';

function createSessionId() {
  const bytes = new Uint8Array(16);
  if (globalThis.crypto?.getRandomValues) globalThis.crypto.getRandomValues(bytes);
  else for (let index = 0; index < bytes.length; index += 1) bytes[index] = Math.floor(Math.random() * 256);
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = [...bytes].map((byte) => byte.toString(16).padStart(2, '0')).join('');
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

function getCourseSessionId() {
  try {
    const stored = window.sessionStorage.getItem('sitevault-course-session');
    if (stored) return stored;
    const created = createSessionId();
    window.sessionStorage.setItem('sitevault-course-session', created);
    return created;
  } catch {
    fallbackSessionId ||= createSessionId();
    return fallbackSessionId;
  }
}

export default function LearnHub({
  onBack,
  onTryPrompt,
  aiConfig,
  authUser,
  onOpenApiKeyModal,
}) {
  const [section, setSection] = useState('courses');
  const [selectedSlug, setSelectedSlug] = useState('');
  const [courses, setCourses] = useState([]);
  const [coursesLoading, setCoursesLoading] = useState(true);
  const [courseError, setCourseError] = useState('');
  const [lessonIndex, setLessonIndex] = useState(0);
  const [likedLessons, setLikedLessons] = useState({});
  const [liking, setLiking] = useState(false);
  const [likeError, setLikeError] = useState('');
  const [coachPrompt, setCoachPrompt] = useState('');
  const [coachResult, setCoachResult] = useState(null);
  const [coachError, setCoachError] = useState('');
  const [coaching, setCoaching] = useState(false);
  const [context, setContext] = useState(CONTEXT_SAMPLES[0].context);
  const [question, setQuestion] = useState(CONTEXT_SAMPLES[0].question);
  const [contextResult, setContextResult] = useState('');
  const [contextError, setContextError] = useState('');
  const [contextLoading, setContextLoading] = useState(false);
  const [reverseLevel, setReverseLevel] = useState(0);
  const [reverseAnswer, setReverseAnswer] = useState('');
  const [reverseResult, setReverseResult] = useState('');
  const [latency, setLatency] = useState(80);
  const [failureRate, setFailureRate] = useState(2);
  const [circuitBreaker, setCircuitBreaker] = useState(false);
  const [retryFallback, setRetryFallback] = useState(false);
  const [checklist, setChecklist] = useState({});

  const vault = useMemo(
    () => (aiConfig?.vault || []).filter((entry) =>
      typeof entry.apiKey === 'string' && entry.apiKey.trim() && entry.status !== 'invalid'),
    [aiConfig?.vault],
  );
  const metadata = COURSE_CATALOG.find((course) => course.slug === selectedSlug);
  const selectedCourse = courses.find((course) => course.slug === selectedSlug);
  const lessons = selectedCourse?.lessons || [];
  const currentLesson = lessons[lessonIndex];

  useEffect(() => {
    let active = true;
    fetch(apiUrl('/api/courses'))
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || 'Courses could not be loaded.');
        return data.courses || [];
      })
      .then((items) => {
        if (active) setCourses(items);
      })
      .catch((error) => {
        if (active) setCourseError(error.message);
      })
      .finally(() => {
        if (active) setCoursesLoading(false);
      });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    setLessonIndex(0);
    setLikeError('');
  }, [selectedSlug]);

  const courseCards = COURSE_CATALOG.map((catalog) => ({
    ...catalog,
    ...(courses.find((course) => course.slug === catalog.slug) || {}),
  }));
  const lessonIdentity = currentLesson ? `${selectedCourse?.id}:${currentLesson.id}` : '';
  const likeCount = currentLesson?.likes || 0;
  const failProbability = failureRate / 100;
  const remainingFailures = retryFallback ? failProbability ** 3 : failProbability;
  const containedFailures = circuitBreaker ? remainingFailures * 0.4 : remainingFailures;
  const latencyPenalty = latency > 1200 ? 0.015 : 0;
  const simulatedUptime = Math.max(0, (1 - containedFailures) * (1 - latencyPenalty) * 100);
  const belowTarget = simulatedUptime < 99;

  const getVaultPayload = () => vault.map((entry) => ({
    id: entry.id,
    provider: entry.provider,
    apiKey: entry.apiKey,
    label: entry.label,
    baseUrl: entry.baseUrl,
    selectedModel: entry.selectedModel,
    fastModel: entry.fastModel,
    complexModel: entry.complexModel,
    discoveredModels: (entry.discoveredModels || []).slice(0, 20),
  }));

  const handleCoach = async (event) => {
    event.preventDefault();
    if (!coachPrompt.trim()) {
      setCoachError('Write a prompt to get a review.');
      return;
    }
    if (!vault.length) {
      setCoachError('Add a saved API key in Settings to use the prompt coach.');
      onOpenApiKeyModal?.();
      return;
    }
    setCoaching(true);
    setCoachError('');
    setCoachResult(null);
    try {
      const response = await fetch(apiUrl('/api/ai/prompt-coach'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: coachPrompt.trim(), vault: getVaultPayload() }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Prompt review could not be completed.');
      setCoachResult(data.result);
    } catch (error) {
      setCoachError(error.message);
    } finally {
      setCoaching(false);
    }
  };

  const handleContextRun = async (event) => {
    event.preventDefault();
    if (!context.trim() || !question.trim()) {
      setContextError('Add reference context and a question before running the test.');
      return;
    }
    if (!vault.length) {
      setContextError('Add a saved API key in Settings to test context with AI.');
      onOpenApiKeyModal?.();
      return;
    }
    setContextLoading(true);
    setContextError('');
    setContextResult('');
    try {
      const response = await fetch(apiUrl('/api/ai/context-sandbox'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ context: context.trim(), question: question.trim(), vault: getVaultPayload() }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'The context test could not be completed.');
      setContextResult(data.result.answer);
    } catch (error) {
      setContextError(error.message);
    } finally {
      setContextLoading(false);
    }
  };

  const likeCurrentLesson = async () => {
    if (!currentLesson || !lessonIdentity || liking) return;
    setLiking(true);
    setLikeError('');
    try {
      const headers = { 'Content-Type': 'application/json' };
      if (authUser?.uid && window.siteVaultAuth?.getIdToken) {
        headers.Authorization = `Bearer ${await window.siteVaultAuth.getIdToken()}`;
      }
      const response = await fetch(apiUrl(`/api/courses/lessons/${currentLesson.id}/like`), {
        method: 'POST',
        headers,
        body: JSON.stringify({ sessionId: getCourseSessionId() }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'This lesson could not be liked.');
      setCourses((items) => items.map((course) => course.id === selectedCourse.id
        ? {
          ...course,
          lessons: course.lessons.map((lesson) => lesson.id === currentLesson.id
            ? { ...lesson, likes: data.likes }
            : lesson),
        }
        : course));
      setLikedLessons((current) => ({ ...current, [lessonIdentity]: true }));
    } catch (error) {
      setLikeError(error.message);
    } finally {
      setLiking(false);
    }
  };

  const selectCourse = (slug) => {
    setSection('courses');
    setSelectedSlug(slug);
    setReverseLevel(0);
    setReverseAnswer('');
    setReverseResult('');
    setCoachResult(null);
    setContextResult('');
  };

  return (
    <main className="sv-page-shell sv-learn-shell">
      <header className="sv-nav">
        <div className="sv-container sv-nav-inner">
          <button type="button" className="sv-brand" onClick={onBack}>
            <span className="sv-brand-mark"><LearnLogo /></span>
            <span>SiteVault Learn</span>
          </button>
          <button type="button" className="btn btn-outline" onClick={onBack}>
            <ArrowLeft size={15} /> Marketplace
          </button>
        </div>
      </header>

      <div className="sv-container sv-learn-content">
        {section === 'courses' && !selectedSlug && (
          <>
            <div className="sv-page-heading">
              <div>
                <span className="sv-page-kicker">Learn by building</span>
                <h1>SiteVault Courses</h1>
                <p>Five engineering courses. Pick a subject to open lessons and a hands-on lab.</p>
              </div>
              <BookOpen size={28} aria-hidden="true" />
            </div>

            {courseError && <div className="sv-alert error" role="alert">{courseError}</div>}
            <section className="sv-course-directory" aria-label="Engineering courses">
              {courseCards.map((course, index) => (
                <button
                  type="button"
                  className="sv-course-card"
                  key={course.slug}
                  onClick={() => selectCourse(course.slug)}
                >
                  <span className="sv-course-card-index">{String(index + 1).padStart(2, '0')}</span>
                  <span className="sv-course-card-main">
                    <strong>{course.title}</strong>
                    <span>{course.description}</span>
                    <small>{course.topics}</small>
                  </span>
                  <span className="sv-course-card-meta">
                    {course.lessons?.length || 0} video parts
                    <ChevronRight size={17} aria-hidden="true" />
                  </span>
                </button>
              ))}
            </section>
            {coursesLoading && <p className="sv-course-loading" role="status">Loading published lesson details…</p>}
            <div className="sv-learn-resource-links">
              <button type="button" className="btn btn-outline" onClick={() => setSection('overview')}>Learning resources</button>
              <button type="button" className="btn btn-outline" onClick={() => setSection('hosting')}>Build and publish guide</button>
            </div>
          </>
        )}

        {section === 'courses' && selectedSlug && metadata && (
          <section className="sv-learn-course-detail">
            <button type="button" className="btn btn-outline sv-course-back" onClick={() => setSelectedSlug('')}>
              <ArrowLeft size={15} /> Back to All Courses
            </button>
            <div className="sv-page-heading">
              <div>
                <span className="sv-page-kicker">{metadata.technical ? 'Engineering course' : 'Awareness course'}</span>
                <h1>{metadata.title}</h1>
                <p>{metadata.description}. {metadata.topics}.</p>
              </div>
              <BookOpen size={28} aria-hidden="true" />
            </div>

            {courseError && <div className="sv-alert error" role="alert">{courseError}</div>}
            <section className="sv-course-video-panel" aria-label={`${metadata.title} video lessons`}>
              {currentLesson ? (
                <>
                  <div className="sv-learn-video">
                    {getYouTubeVideoId(currentLesson.videoUrl) ? (
                      <iframe
                        src={`https://www.youtube.com/embed/${getYouTubeVideoId(currentLesson.videoUrl)}`}
                        title={`${currentLesson.title} video`}
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                        referrerPolicy="strict-origin-when-cross-origin"
                        allowFullScreen
                      />
                    ) : (
                      <video controls preload="metadata" src={apiUrl(currentLesson.videoUrl)}>
                        Your browser does not support video playback.
                      </video>
                    )}
                  </div>
                  <div className="sv-learn-lesson-heading">
                    <span className="sv-learn-part">Part {currentLesson.partNumber}</span>
                    <h2>{currentLesson.title}</h2>
                    <button
                      type="button"
                      className={`sv-course-like${likedLessons[lessonIdentity] ? ' liked' : ''}`}
                      onClick={likeCurrentLesson}
                      disabled={liking || likedLessons[lessonIdentity]}
                      aria-label={likedLessons[lessonIdentity] ? `Liked, ${likeCount} likes` : `Like lesson, ${likeCount} likes`}
                    >
                      <Heart size={15} fill={likedLessons[lessonIdentity] ? 'currentColor' : 'none'} />
                      {liking ? 'Liking…' : likedLessons[lessonIdentity] ? 'Liked' : 'Like'} <span>{likeCount}</span>
                    </button>
                  </div>
                  <p className="sv-learn-lesson-notes">{currentLesson.notes || 'No lesson notes have been added yet.'}</p>
                  <div className="sv-learn-lesson-nav">
                    <button type="button" className="btn btn-outline" disabled={lessonIndex <= 0} onClick={() => setLessonIndex((index) => Math.max(0, index - 1))}>
                      <ChevronLeft size={15} /> Previous part
                    </button>
                    <span>{lessonIndex + 1} of {lessons.length}</span>
                    <button type="button" className="btn btn-outline" disabled={lessonIndex >= lessons.length - 1} onClick={() => setLessonIndex((index) => Math.min(lessons.length - 1, index + 1))}>
                      Next part <ChevronRight size={15} />
                    </button>
                  </div>
                  {likeError && <div className="sv-alert error" role="alert">{likeError}</div>}
                </>
              ) : (
                <div className="sv-learn-empty-lessons">
                  <Play size={22} />
                  <h2>{metadata.title} lessons</h2>
                  <p>{coursesLoading ? 'Checking for published video parts…' : 'No video parts have been published for this course yet.'}</p>
                </div>
              )}
            </section>

            {metadata.slug === 'prompt-engineering' && (
              <section className="sv-course-lab" aria-labelledby="sv-prompt-lab-title">
                <div className="sv-course-lab-heading">
                  <FlaskConical size={20} />
                  <div><h2 id="sv-prompt-lab-title">Prompt tester and scorer</h2><p>Run a prompt with your saved key, then inspect its score and a clearer revision.</p></div>
                </div>
                {!vault.length && (
                  <div className="sv-alert info">No saved API key is ready for this lab.
                    <button type="button" className="btn btn-outline" onClick={onOpenApiKeyModal}>Add an API key in Settings</button>
                  </div>
                )}
                <form className="sv-course-lab-form" onSubmit={handleCoach}>
                  <label htmlFor="sv-course-prompt">Your prompt</label>
                  <textarea id="sv-course-prompt" value={coachPrompt} maxLength={4000} rows={5} onChange={(event) => setCoachPrompt(event.target.value)} placeholder="Describe the task, audience, context, and response format…" />
                  <button type="submit" className="btn btn-primary" disabled={coaching || !vault.length}>
                    <Sparkles size={15} /> {coaching ? 'Scoring prompt…' : 'Test and score prompt'}
                  </button>
                </form>
                {coachError && <div className="sv-alert error" role="alert">{coachError}</div>}
                {coachResult && (
                  <div className="sv-course-lab-result" aria-live="polite">
                    <h3>Prompt score</h3>
                    <div className="sv-coach-scores">{Object.entries(coachResult.scores).map(([label, score]) => <div key={label}><span>{label}</span><strong>{score}/100</strong></div>)}</div>
                    {coachResult.feedback.length > 0 && <ul>{coachResult.feedback.map((item, index) => <li key={`${item}-${index}`}>{item}</li>)}</ul>}
                    <h3>Improved prompt</h3><p>{coachResult.improvedPrompt}</p>
                    <button type="button" className="btn btn-outline" onClick={() => setCoachPrompt(coachResult.improvedPrompt)}>Use improved prompt</button>
                  </div>
                )}
              </section>
            )}

            {metadata.slug === 'context-engineering' && (
              <section className="sv-course-lab" aria-labelledby="sv-context-lab-title">
                <div className="sv-course-lab-heading">
                  <FlaskConical size={20} />
                  <div><h2 id="sv-context-lab-title">Context injection sandbox</h2><p>Compare a grounded answer with reference data you provide. The model is asked not to guess beyond it.</p></div>
                </div>
                <div className="sv-context-samples">{CONTEXT_SAMPLES.map((sample) => (
                  <button type="button" className="btn btn-outline" key={sample.title} onClick={() => { setContext(sample.context); setQuestion(sample.question); setContextResult(''); }}>
                    Load {sample.title} sample
                  </button>
                ))}</div>
                {!vault.length && <div className="sv-alert info">Add a saved API key to run this sandbox with AI.
                  <button type="button" className="btn btn-outline" onClick={onOpenApiKeyModal}>Add an API key in Settings</button>
                </div>}
                <form className="sv-course-lab-form" onSubmit={handleContextRun}>
                  <label htmlFor="sv-context-data">Reference context or JSON</label>
                  <textarea id="sv-context-data" value={context} maxLength={6000} rows={7} onChange={(event) => setContext(event.target.value)} />
                  <label htmlFor="sv-context-question">Question</label>
                  <textarea id="sv-context-question" value={question} maxLength={1200} rows={2} onChange={(event) => setQuestion(event.target.value)} />
                  <button type="submit" className="btn btn-primary" disabled={contextLoading || !vault.length}>
                    <Sparkles size={15} /> {contextLoading ? 'Testing context…' : 'Ask using this context'}
                  </button>
                </form>
                {contextError && <div className="sv-alert error" role="alert">{contextError}</div>}
                {contextResult && <div className="sv-course-lab-result" aria-live="polite"><h3>Grounded response</h3><p>{contextResult}</p></div>}
              </section>
            )}

            {metadata.slug === 'reverse-engineering' && (
              <section className="sv-course-lab" aria-labelledby="sv-reverse-lab-title">
                <div className="sv-course-lab-heading">
                  <FlaskConical size={20} />
                  <div><h2 id="sv-reverse-lab-title">Digital artifact inspector</h2><p>Three local-only exercises using mock artifacts; nothing is sent to a server.</p></div>
                </div>
                <div className="sv-reverse-levels" role="group" aria-label="Inspector exercise level">
                  {REVERSE_LEVELS.map((level, index) => <button type="button" key={level.title} className={`btn ${reverseLevel === index ? 'btn-primary' : 'btn-outline'}`} onClick={() => { setReverseLevel(index); setReverseAnswer(''); setReverseResult(''); }}>Level {index + 1}: {level.title}</button>)}
                </div>
                <p className="sv-reverse-prompt">{REVERSE_LEVELS[reverseLevel].prompt}</p>
                <pre className="sv-reverse-artifact">{REVERSE_LEVELS[reverseLevel].artifact}</pre>
                <form className="sv-course-lab-form" onSubmit={(event) => {
                  event.preventDefault();
                  setReverseResult(reverseAnswer.trim().toLowerCase() === REVERSE_LEVELS[reverseLevel].answer.toLowerCase() ? 'Correct — you decoded the mock artifact.' : 'Not quite. Inspect the artifact again and check your answer locally.');
                }}>
                  <label htmlFor="sv-reverse-answer">Decoded value</label>
                  <input id="sv-reverse-answer" value={reverseAnswer} onChange={(event) => setReverseAnswer(event.target.value)} />
                  <button type="submit" className="btn btn-primary">Check answer</button>
                </form>
                {reverseResult && <p className="sv-reverse-result" role="status">{reverseResult}</p>}
              </section>
            )}

            {metadata.slug === 'chaos-engineering' && (
              <section className="sv-course-lab" aria-labelledby="sv-chaos-lab-title">
                <div className="sv-course-lab-heading">
                  <FlaskConical size={20} />
                  <div><h2 id="sv-chaos-lab-title">System resilience simulator</h2><p>Adjust simulated conditions and compare estimated successful-request availability.</p></div>
                </div>
                <div className="sv-chaos-controls">
                  <label>Network latency <strong>{latency} ms</strong><input type="range" min="0" max="2000" step="20" value={latency} onChange={(event) => setLatency(Number(event.target.value))} /></label>
                  <label>503 failure rate <strong>{failureRate}%</strong><input type="range" min="0" max="50" step="1" value={failureRate} onChange={(event) => setFailureRate(Number(event.target.value))} /></label>
                  <label className="sv-chaos-toggle"><input type="checkbox" checked={circuitBreaker} onChange={(event) => setCircuitBreaker(event.target.checked)} /> Circuit breaker containment</label>
                  <label className="sv-chaos-toggle"><input type="checkbox" checked={retryFallback} onChange={(event) => setRetryFallback(event.target.checked)} /> Retry fallback (up to 3 attempts)</label>
                </div>
                <div className={`sv-chaos-uptime${belowTarget ? ' below-target' : ''}`} aria-live="polite">
                  <span>Estimated uptime</span><strong>{simulatedUptime.toFixed(3)}%</strong>
                  <p>{belowTarget ? 'Below the 99% target. Try a resilience control or reduce the fault rate.' : 'Above the 99% target for these simulated conditions.'}</p>
                </div>
                <small className="sv-chaos-note">Teaching model: retries treat attempts as independent; a breaker contains 60% of remaining 503 failures. Latency above 1,200 ms adds a 1.5% timeout penalty. This is a simulation, not a production measurement.</small>
              </section>
            )}

            {metadata.slug === 'social-engineering' && (
              <section className="sv-course-lab" aria-labelledby="sv-social-checklist-title">
                <div className="sv-course-lab-heading">
                  <ShieldCheck size={20} />
                  <div><h2 id="sv-social-checklist-title">Defensive awareness checklist</h2><p>Practice safe verification habits. This course includes no pretexting or offensive testing sandbox.</p></div>
                </div>
                <div className="sv-awareness-checklist">
                  {AWARENESS_CHECKLIST.map((item, index) => (
                    <label key={item}><input type="checkbox" checked={Boolean(checklist[index])} onChange={(event) => setChecklist((current) => ({ ...current, [index]: event.target.checked }))} /> <span>{item}</span></label>
                  ))}
                </div>
              </section>
            )}
          </section>
        )}

        {section === 'overview' && (
          <>
            <button type="button" className="btn btn-outline sv-course-back" onClick={() => setSection('courses')}><ArrowLeft size={15} /> Back to All Courses</button>
            <div className="sv-page-heading"><div><span className="sv-page-kicker">Learning resources</span><h1>Make a brief easier to build</h1><p>Practical notes to use alongside the engineering courses.</p></div></div>
            <section className="sv-learn-article-list" aria-label="Learning resources">
              {ARTICLES.map((article) => <article className="sv-learn-article" key={article.title}><h2>{article.title}</h2><p>{article.copy}</p></article>)}
            </section>
            <section className="sv-prompt-grid sv-learn-extra-prompts" aria-label="Prompt examples">
              {PROMPT_EXAMPLES.map((prompt, index) => <article className="sv-prompt-example" key={prompt}><span>Website brief {index + 1}</span><p>{prompt}</p><button type="button" className="btn btn-outline" onClick={() => onTryPrompt(prompt)}>Try this prompt in Create With AI</button></article>)}
            </section>
          </>
        )}

        {section === 'hosting' && (
          <>
            <button type="button" className="btn btn-outline sv-course-back" onClick={() => setSection('courses')}><ArrowLeft size={15} /> Back to All Courses</button>
            <div className="sv-page-heading"><div><span className="sv-page-kicker">Build and publish</span><h1>Publish a website for free</h1><p>Review each provider’s current free-plan terms before deploying.</p></div></div>
            <section className="sv-hosting-destinations">
              {HOSTING_DESTINATIONS.map(([title, url]) => <article key={title}><h3>{title}</h3><p>Publish exported static files using this hosting provider.</p><a href={url} target="_blank" rel="noreferrer">Open {title} <ExternalLink size={13} /></a></article>)}
            </section>
          </>
        )}
      </div>
    </main>
  );
}
