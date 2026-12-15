// Fifteen generated designs complement one hand-authored design in each category.

const PALETTES = [
  { bg: '#0B1120', card: '#111827', ink: '#F8FAFC', muted: '#94A3B8', accent: '#3B82F6', border: '#1E293B', dark: true },
  { bg: '#F8FAFC', card: '#FFFFFF', ink: '#0F172A', muted: '#475569', accent: '#2563EB', border: '#CBD5E1', dark: false },
  { bg: '#FAF7F2', card: '#FFFFFF', ink: '#1C1917', muted: '#57534E', accent: '#B45309', border: '#E7E0D6', dark: false },
  { bg: '#F0FDF4', card: '#FFFFFF', ink: '#052E16', muted: '#3F6212', accent: '#15803D', border: '#BBF7D0', dark: false },
  { bg: '#18181B', card: '#27272A', ink: '#FAFAFA', muted: '#A1A1AA', accent: '#F43F5E', border: '#3F3F46', dark: true },
  { bg: '#FFFBEB', card: '#FFFFFF', ink: '#292524', muted: '#78716C', accent: '#D97706', border: '#FDE68A', dark: false },
  { bg: '#090D16', card: '#131A2A', ink: '#F1F5F9', muted: '#94A3B8', accent: '#06B6D4', border: '#1E293B', dark: true },
  { bg: '#F5F3FF', card: '#FFFFFF', ink: '#1E1B4B', muted: '#4C1D95', accent: '#7C3AED', border: '#DDD6FE', dark: false },
  { bg: '#101A2D', card: '#182844', ink: '#F2F6FF', muted: '#A8B9D6', accent: '#F0B44C', border: '#314462', dark: true },
  { bg: '#ECFEFF', card: '#FFFFFF', ink: '#083344', muted: '#155E75', accent: '#0891B2', border: '#A5F3FC', dark: false },
  { bg: '#24132F', card: '#321D40', ink: '#FFF7FF', muted: '#D5B8E3', accent: '#E879F9', border: '#563267', dark: true },
  { bg: '#FFF7ED', card: '#FFFFFF', ink: '#431407', muted: '#9A3412', accent: '#EA580C', border: '#FED7AA', dark: false },
  { bg: '#10221E', card: '#19352D', ink: '#F0FDF4', muted: '#A7C9B6', accent: '#A3E635', border: '#315746', dark: true },
  { bg: '#EFF6FF', card: '#FFFFFF', ink: '#172554', muted: '#475569', accent: '#1D4ED8', border: '#BFDBFE', dark: false },
  { bg: '#17202A', card: '#22313F', ink: '#F7FAFC', muted: '#B0C0CE', accent: '#F472B6', border: '#3B5365', dark: true },
  { bg: '#FDF2F8', card: '#FFFFFF', ink: '#500724', muted: '#9D174D', accent: '#DB2777', border: '#FBCFE8', dark: false },
];

export const MOTION_STYLES = [
  { id: 'globe-wireframe', label: 'Interactive 3D • Wireframe Globe', headline: 'A living global system at a glance' },
  { id: 'particle-wave', label: '3D Particle Mesh • Cursor Wave', headline: 'Turn every movement into signal' },
  { id: 'crystal-canvas', label: 'Floating Crystal • 3D Canvas', headline: 'Geometry that responds to you' },
  { id: 'shader-aurora', label: 'Ambient Shader • Frosted Glass', headline: 'A fluid 4K-style atmosphere' },
  { id: 'editorial-light', label: 'Light Editorial • Magazine Grid', headline: 'Warm clarity, shaped for discovery' },
  { id: 'bento-glass', label: 'Glass Bento • Live Dashboard', headline: 'A spatial view of every priority' },
  { id: 'neon-cyber', label: 'Neon Spatial UI • Cyber Grid', headline: 'Fast interfaces for frontier teams' },
  { id: 'orbital-sphere', label: 'Interactive Orbit • 3D Sphere', headline: 'Explore one system from every angle' },
  { id: 'canvas-sequence', label: 'Canvas Sequence • Scroll Scrub', headline: 'Scroll through each moment' },
  { id: 'timeline-sync', label: 'Timeline Sync • Editorial Motion', headline: 'Every milestone moves the work forward' },
  { id: 'editorial-split', label: 'Editorial Split • Architecture Layout', headline: 'Photography, type, and structure in balance' },
  { id: 'camera-track', label: 'Camera Track • 3D Flythrough', headline: 'Follow the route from here to there' },
  { id: 'liquid-morph', label: 'Liquid Shader • Morphing Forms', headline: 'A flexible approach with a clear shape' },
  { id: 'floating-shelf', label: 'Glass Shelf • Interactive Collection', headline: 'A collection designed to move with you' },
  { id: 'depth-stack', label: 'Z-Axis Stack • Spatial Parallax', headline: 'The full picture, layer by layer' },
  { id: 'tilt-cube', label: 'Cursor Tilt • 3D Cube Carousel', headline: 'Turn the experience in a new direction' },
];

const FONTS = [
  { display: 'Space Grotesk', body: 'Plus Jakarta Sans' },
  { display: 'Fraunces', body: 'Plus Jakarta Sans' },
  { display: 'Bricolage Grotesque', body: 'Plus Jakarta Sans' },
  { display: 'Cormorant Garamond', body: 'Plus Jakarta Sans' },
  { display: 'Syne', body: 'Plus Jakarta Sans' },
];

const ARCHITECTURES = [
  ({ name, tagline }) => `<div class="sv-motion-visual globe-wireframe-visual"><canvas class="globe-canvas" aria-label="${name} interactive wireframe globe"></canvas><div class="globe-copy"><strong>${name}</strong><p>${tagline}</p></div></div>`,
  ({ name, tagline }) => `<div class="sv-motion-visual particle-wave-visual"><canvas class="wave-canvas" aria-label="${name} interactive particle wave mesh"></canvas><div class="wave-copy"><strong>${name}</strong><p>${tagline}</p></div></div>`,
  ({ name, tagline }) => `<div class="sv-motion-visual crystal-visual"><canvas class="crystal-canvas" aria-label="${name} interactive 3D crystal"></canvas><div class="crystal-copy"><strong>${name}</strong><p>${tagline}</p></div></div>`,
  ({ name, tagline }) => `<div class="sv-motion-visual shader-visual"><canvas class="shader-canvas" aria-label="${name} ambient fluid shader"></canvas><div class="shader-glass"><span>LIVE AMBIENCE</span><strong>${name}</strong><p>${tagline}</p></div></div>`,
  ({ name, tagline, items }) => `<div class="sv-motion-visual editorial-visual"><article class="editorial-main"><span>Journal 01</span><strong>${name}</strong><p>${tagline}</p></article><article class="editorial-photo"><div></div><small>${items[0].title}</small></article><aside><b>Perspective</b><p>${items[1].desc}</p></aside></div>`,
  ({ name, items }) => `<div class="sv-motion-visual bento-visual"><article class="bento-primary"><span>LIVE</span><strong>${name}</strong><div class="bento-chart"><i></i><i></i><i></i><i></i><i></i></div></article><article><small>ADOPTION</small><strong>84%</strong><label>On track <input type="range" value="84" readOnly /></label></article><article><small>NEXT</small><strong>${items[0].title}</strong></article><article class="bento-toggle"><small>AUTOMATION</small><button type="button" data-motion-action="toggle" aria-pressed="true">ON</button></article></div>`,
  ({ name, items }) => `<div class="sv-motion-visual cyber-visual"><div class="cyber-grid"></div><article class="cyber-core"><span>SYSTEM // ACTIVE</span><strong>${name}</strong><div><i></i><i></i><i></i></div></article><div class="cyber-panels">${items.map((item, index) => `<button type="button"><b>0${index + 1}</b><span>${item.title}</span></button>`).join('')}</div></div>`,
  ({ name, tagline }) => `<div class="sv-motion-visual orbit-visual"><canvas class="orbit-canvas" aria-label="${name} interactive orbit sphere"></canvas><div class="orbit-copy"><strong>${name}</strong><p>${tagline}</p></div><button type="button" data-motion-action="rotate">Rotate 360°</button></div>`,
  ({ items }) => `<div class="sv-motion-visual sequence-visual"><div class="sequence-window">${items.map((item, index) => `<article class="sequence-frame" ${index ? 'hidden' : ''}><div class="sequence-art" aria-hidden="true"><span></span><i></i><b></b></div><div><span class="sequence-frame-count">FRAME ${index + 1} OF ${items.length}</span><strong>${item.title}</strong><p>${item.desc}</p></div></article>`).join('')}</div><div class="sequence-controls"><button type="button" data-motion-action="sequence-prev">Previous</button><button type="button" data-motion-action="sequence-next">Next</button></div></div>`,
  ({ name, items }) => `<div class="sv-motion-visual timeline-visual"><div class="timeline-line"></div>${items.map((item, index) => `<article class="timeline-stop"><span>0${index + 1}</span><strong>${item.title}</strong><small>${name}</small></article>`).join('')}</div>`,
  ({ name, tagline, items }) => `<div class="sv-motion-visual editorial-split-visual"><article><span>Architecture 02</span><strong>${name}</strong><p>${tagline}</p></article><div class="editorial-split-photo"><b>${items[0].title}</b></div><aside><span>${items[1].tag}</span><strong>${items[1].title}</strong></aside></div>`,
  ({ items }) => `<div class="sv-motion-visual camera-visual"><div class="camera-path"><span></span></div><div class="camera-stops">${items.map((item, index) => `<article><b>0${index + 1}</b><strong>${item.title}</strong><small>${item.desc}</small></article>`).join('')}</div></div>`,
  ({ name, tagline }) => `<div class="sv-motion-visual liquid-visual"><canvas class="liquid-canvas" aria-label="${name} liquid shader"></canvas><div><strong>${name}</strong><p>${tagline}</p></div><button type="button" data-motion-action="morph">Shift the form</button></div>`,
  ({ items }) => `<div class="sv-motion-visual shelf-visual"><div class="shelf-items">${items.map((item, index) => `<button type="button" class="shelf-item ${index === 0 ? 'active' : ''}" data-shelf-index="${index}"><span>0${index + 1}</span><strong>${item.title}</strong><small>${item.desc}</small></button>`).join('')}</div><div class="shelf-caption">Select a point to explore the collection.</div></div>`,
  ({ items }) => `<div class="sv-motion-visual depth-visual">${items.map((item, index) => `<article class="depth-card" data-depth="${index}"><span>0${index + 1}</span><strong>${item.title}</strong><p>${item.desc}</p></article>`).join('')}<button type="button" data-motion-action="next-depth">Bring the next layer forward</button></div>`,
  ({ name, items }) => `<div class="sv-motion-visual cube-visual"><div class="cube-track"><div class="cube-face face-front">${name}</div><div class="cube-face face-right">${items[0].title}</div><div class="cube-face face-back">${items[1].title}</div><div class="cube-face face-left">${items[2].title}</div></div><button type="button" data-motion-action="cube">Turn the collection</button></div>`,
];

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (char) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  })[char]);
}

function buildMotionCss(style, palette) {
  const stage = `.sv-motion-stage[data-motion="${style.id}"]`;
  const common = `
.sv-motion-stage { --motion-accent: ${palette.accent}; margin: 20px auto 44px; padding: 28px; border: 1px solid ${palette.border}; border-radius: 22px; background: ${palette.card}; color: ${palette.ink}; overflow: hidden; }
.sv-motion-stage .motion-copy { max-width: 720px; margin: 0 auto 22px; text-align: center; }
.sv-motion-stage .motion-copy span { color: ${palette.accent}; font-size: 11px; font-weight: 800; letter-spacing: .14em; text-transform: uppercase; }
.sv-motion-stage .motion-copy h2 { margin: 8px 0; font-size: clamp(24px, 4vw, 42px); }
.sv-motion-stage .motion-copy p { margin: 0; color: ${palette.muted}; }
.sv-motion-visual { position: relative; min-height: 250px; display: grid; align-items: center; justify-items: center; padding: 22px; border: 1px solid ${palette.border}; border-radius: 18px; background: ${palette.bg}; perspective: 1000px; }
.sv-motion-stage button { padding: 9px 13px; border: 1px solid ${palette.accent}; border-radius: 999px; background: ${palette.accent}; color: ${palette.dark ? '#08111f' : '#ffffff'}; font: inherit; font-size: 12px; font-weight: 750; cursor: pointer; }
.sv-motion-stage p,.sv-motion-stage small { color: ${palette.muted}; }
.sv-motion-stage button:focus-visible,.sv-motion-stage input:focus-visible { outline: 3px solid ${palette.accent}; outline-offset: 3px; }
`;
  const variants = {
    'globe-wireframe': `.globe-wireframe-visual,.particle-wave-visual,.crystal-visual,.shader-visual,.orbit-visual,.liquid-visual{overflow:hidden;}.globe-wireframe-visual canvas,.particle-wave-visual canvas,.crystal-visual canvas,.shader-visual canvas,.orbit-visual canvas,.liquid-visual canvas{position:absolute;inset:0;width:100%;height:100%;}.globe-copy,.wave-copy,.crystal-copy,.orbit-copy,.liquid-visual>div{z-index:2;width:min(70%,460px);padding:18px;border:1px solid ${palette.accent}66;border-radius:14px;background:${palette.card}dd;text-align:center;backdrop-filter:blur(12px);}`,
    'particle-wave': `.particle-wave-visual{overflow:hidden;}.particle-wave-visual canvas{position:absolute;inset:0;width:100%;height:100%;}.wave-copy{z-index:2;width:min(70%,460px);padding:18px;border:1px solid ${palette.accent}66;border-radius:14px;background:${palette.card}dd;text-align:center;backdrop-filter:blur(12px);}`,
    'crystal-canvas': `.crystal-visual{overflow:hidden;}.crystal-visual canvas{position:absolute;inset:0;width:100%;height:100%;}.crystal-copy{z-index:2;width:min(70%,460px);padding:18px;border:1px solid ${palette.accent}66;border-radius:14px;background:${palette.card}dd;text-align:center;backdrop-filter:blur(12px);}`,
    'shader-aurora': `.shader-visual{overflow:hidden;}.shader-visual canvas{position:absolute;inset:0;width:100%;height:100%;}.shader-glass{z-index:2;display:grid;gap:8px;width:min(72%,520px);padding:28px;border:1px solid #ffffff55;border-radius:18px;background:rgba(255,255,255,.12);box-shadow:0 24px 60px #0004;text-align:center;backdrop-filter:blur(18px) saturate(140%);color:#fff;}.shader-glass span{color:${palette.accent};font-size:10px;font-weight:900;letter-spacing:.16em;}.shader-glass strong{font-size:28px;}.shader-glass p{color:#eef2ff!important;}`,
    'editorial-light': `.editorial-visual{grid-template-columns:1.15fr .9fr .55fr;gap:14px;background:#f8f5ed!important;color:#201d19!important;border-radius:2px!important;}.editorial-visual article,.editorial-visual aside{color:#201d19!important;}.editorial-main{align-self:stretch;display:grid;align-content:center;min-height:220px;padding:20px;border-right:1px solid #d7d0c2;}.editorial-main span,.editorial-visual aside span{font-size:10px;text-transform:uppercase;letter-spacing:.12em;color:#8a5a32!important;}.editorial-main strong{font-family:Georgia,serif;font-size:clamp(25px,4vw,42px);line-height:.95;}.editorial-main p,.editorial-visual aside p{color:#6e665b!important;}.editorial-photo{min-height:220px;display:flex;flex-direction:column;justify-content:flex-end;padding:12px;border-radius:0!important;background:linear-gradient(150deg,#d8c3a2,#8d6d4b 52%,#3d3328)!important;color:#fff!important;box-shadow:inset 0 -80px 70px #0005;}.editorial-photo div{flex:1;}.editorial-photo small{color:#fff!important;}.editorial-visual aside{padding:14px;border:1px solid #d7d0c2;border-radius:0!important;background:#fffaf1!important;}`,
    'bento-glass': `.bento-visual{grid-template-columns:1.35fr .65fr;gap:10px;background:radial-gradient(circle at 20% 20%,${palette.accent}44,transparent 32%),${palette.bg}!important;}.bento-visual article{min-height:96px;padding:14px;border:1px solid #ffffff22;border-radius:12px;background:#ffffff12!important;backdrop-filter:blur(14px);color:${palette.ink};}.bento-primary{grid-row:span 2;}.bento-primary>span{color:#38bdf8;font-size:9px;font-weight:900;letter-spacing:.12em;}.bento-primary>strong{display:block;font-size:20px;margin:5px 0 12px;}.bento-chart{height:55px;display:flex;align-items:flex-end;gap:6px;border-bottom:1px solid ${palette.accent}44;}.bento-chart i{flex:1;border-radius:4px 4px 0 0;background:linear-gradient(180deg,${palette.accent},${palette.accent}33);}.bento-chart i:nth-child(1){height:28%}.bento-chart i:nth-child(2){height:48%}.bento-chart i:nth-child(3){height:42%}.bento-chart i:nth-child(4){height:76%}.bento-chart i:nth-child(5){height:92%}.bento-toggle button{margin-top:8px;border-radius:999px!important;}`,
    'neon-cyber': `.cyber-visual{overflow:hidden;grid-template-columns:1fr 1fr;gap:12px;background:#050816!important;}.cyber-grid{position:absolute;inset:-30%;background-image:linear-gradient(#00e5ff18 1px,transparent 1px),linear-gradient(90deg,#00e5ff18 1px,transparent 1px);background-size:24px 24px;transform:perspective(300px) rotateX(62deg);}.cyber-core,.cyber-panels{z-index:1}.cyber-core{display:grid;align-content:center;min-height:150px;padding:18px;border:1px solid #00e5ff55;border-radius:12px;background:#071421cc!important;color:#dffcff!important;box-shadow:0 0 36px #00e5ff22;}.cyber-core span{font-size:9px;color:#67e8f9!important;letter-spacing:.14em;}.cyber-core strong{font-size:22px;margin:8px 0;}.cyber-core i{display:inline-block;width:28%;height:5px;margin-right:5px;border-radius:10px;background:#22d3ee;box-shadow:0 0 12px #22d3ee;}.cyber-panels{display:grid;gap:8px}.cyber-panels button{display:flex!important;justify-content:flex-start;gap:8px;background:#0a1626!important;color:#dffcff!important;border-color:#22d3ee55!important;}`,
    'orbital-sphere': `.orbit-visual{overflow:hidden}.orbit-visual canvas{position:absolute;inset:0;width:100%;height:100%;}.orbit-copy{z-index:2;width:min(62%,430px);padding:18px;border:1px solid ${palette.accent}66;border-radius:14px;background:${palette.card}dd;text-align:center;backdrop-filter:blur(10px);}.orbit-visual button{z-index:3;position:absolute;bottom:14px;}`,
    'editorial-split': `.editorial-split-visual{grid-template-columns:.9fr 1.25fr .6fr;gap:10px;background:#f7f3ea!important;color:#242019!important;}.editorial-split-visual article,.editorial-split-visual aside{color:#242019!important}.editorial-split-visual article{display:grid;align-content:center;padding:18px}.editorial-split-visual article span,.editorial-split-visual aside span{color:#9a6a3c!important;font-size:9px;text-transform:uppercase;letter-spacing:.14em}.editorial-split-visual article strong{font-family:Georgia,serif;font-size:31px}.editorial-split-visual article p{color:#716958!important}.editorial-split-photo{min-height:220px;display:grid;place-items:end center;padding:14px;background:linear-gradient(150deg,#dbc9a8,#805f42 65%,#30251c)!important;color:#fff!important}.editorial-split-photo b{color:#fff!important}.editorial-split-visual aside{display:grid;align-content:end;padding:14px;border-left:1px solid #ddd4c4!important}`,
    'liquid-morph': `.liquid-visual{overflow:hidden}.liquid-visual canvas{position:absolute;inset:0;width:100%;height:100%;}.liquid-visual>div{z-index:2;width:min(64%,440px);padding:18px;border:1px solid ${palette.accent}66;border-radius:14px;background:${palette.card}dd;text-align:center;backdrop-filter:blur(10px)}.liquid-visual button{z-index:3;position:absolute;bottom:14px}`,
    'canvas-sequence': `.sequence-visual { grid-template-columns:1fr; gap:14px; background:radial-gradient(circle at 70% 20%,${palette.accent}55,transparent 38%),${palette.bg}; }.sequence-window { width:min(100%,680px); min-height:190px; padding:18px; border:1px solid ${palette.accent}88; border-radius:16px; background:linear-gradient(135deg,${palette.card}ee,${palette.bg}dd); transform:translateX(calc(var(--sv-progress,0) * 12px)); }.sequence-frame { display:grid; grid-template-columns:minmax(120px,.7fr) 1fr; align-items:center; gap:20px; min-height:150px; }.sequence-frame[hidden] { display:none!important; }.sequence-frame-count { display:block; margin-bottom:8px; color:${palette.accent}; font-size:11px; font-weight:850; letter-spacing:.12em; }.sequence-frame strong { display:block; font-size:clamp(19px,3vw,28px); }.sequence-frame p { margin:8px 0 0; }.sequence-art { position:relative; min-height:130px; overflow:hidden; border:1px solid ${palette.accent}66; border-radius:13px; background:radial-gradient(circle at 45% 45%,${palette.accent}99,transparent 28%),linear-gradient(135deg,${palette.accent}33,${palette.card}); }.sequence-art span,.sequence-art i,.sequence-art b { position:absolute; display:block; border:1px solid ${palette.accent}; border-radius:50%; }.sequence-art span { width:82px;height:82px;left:calc(50% - 41px);top:calc(50% - 41px);box-shadow:0 0 24px ${palette.accent}77; }.sequence-art i { width:118px;height:50px;left:calc(50% - 59px);top:calc(50% - 25px);transform:rotate(-25deg); }.sequence-art b { width:12px;height:12px;left:calc(50% + 24px);top:calc(50% - 31px);background:${palette.accent}; }.sequence-frame:nth-child(2) .sequence-art { filter:hue-rotate(35deg); }.sequence-frame:nth-child(3) .sequence-art { filter:hue-rotate(95deg); }.sequence-controls { display:flex;justify-content:center;gap:10px; }`,
    'timeline-sync': `.timeline-visual { grid-template-columns: repeat(3,1fr); gap:12px; }.timeline-line { position:absolute; left:12%; right:12%; top:50%; height:2px; background:${palette.accent}; transform:scaleX(var(--sv-progress, .35)); transform-origin:left; }.timeline-stop { z-index:1; display:grid; gap:8px; width:100%; min-height:120px; align-content:center; padding:14px; border:1px solid ${palette.border}; border-radius:14px; background:${palette.card}; }.timeline-stop span { color:${palette.accent}; font-weight:800; }`,
    'xray-layers': `.xray-visual { grid-template-columns:repeat(3,1fr); gap:14px; }.xray-core { grid-column:1/-1; font-size:24px; font-weight:900; text-align:center; }.xray-layer { width:100%; padding:16px; border:1px solid ${palette.accent}88; border-radius:12px; background:${palette.accent}22; transform:translateZ(calc(var(--layer-depth,1) * 18px)); }.xray-layer.layer-2 { --layer-depth:2; }.xray-layer.layer-3 { --layer-depth:3; }.xray-visual button { grid-column:1/-1; }.xray-visual.is-expanded .xray-layer { transform:translateY(calc(var(--layer-depth,1) * -10px)); }`,
    'product-orbit': `.orbit-visual { overflow:hidden; }.orbit-ring { position:absolute; width:190px;height:190px;border:1px solid ${palette.accent};border-radius:50%;transform:rotateX(68deg);box-shadow:0 0 42px ${palette.accent}44; }.orbit-object { display:grid;place-items:center;width:130px;height:130px;padding:12px;border-radius:26px;background:${palette.card};box-shadow:0 24px 60px ${palette.accent}44;transform:rotateY(var(--sv-angle,0deg)) rotateX(-8deg);font-weight:850;text-align:center; }.orbit-visual button { position:absolute;bottom:15px; }`,
    'wireframe-assembly': `.assembly-visual { grid-template-columns:repeat(3,1fr); gap:16px; }.assembly-part { width:100%;padding:18px;border:1px dashed ${palette.accent};border-radius:12px;transform:translateY(calc((1 - var(--sv-progress,.35)) * 30px)); }.assembly-part b { display:block;color:${palette.accent};font-size:22px; }.assembly-visual label { grid-column:1/-1;display:grid;gap:7px;color:${palette.muted}; }.assembly-visual input { accent-color:${palette.accent}; }`,
    'portal-zoom': `.portal-visual { overflow:hidden; }.portal-frame { width:62%;min-height:180px;padding:24px;display:grid;align-content:center;gap:12px;border:2px solid ${palette.accent};border-radius:16px;background:${palette.card};box-shadow:0 0 0 26px ${palette.accent}15;transition:transform .5s ease,box-shadow .5s ease; }.portal-frame small { max-width:44ch; }.portal-visual.is-open .portal-frame { transform:scale(1.18);box-shadow:0 0 0 240px ${palette.accent}18; }.portal-visual button { position:absolute;bottom:14px; }`,
    'particle-field': `.particle-visual { overflow:hidden;grid-template-columns:1fr; }.particle-canvas { position:absolute;inset:0;width:100%;height:100%;opacity:.8; }.particle-visual > div { z-index:1;width:min(78%,560px);padding:20px;border:1px solid ${palette.accent}66;border-radius:14px;background:${palette.card}dd;text-align:center;backdrop-filter:blur(8px); }.particle-visual p { margin-bottom:0; }`,
    'layered-alpha': `.alpha-visual { grid-template-columns:repeat(3,1fr);gap:10px; }.alpha-layer { min-height:150px;padding:16px;border:1px solid ${palette.accent}66;border-radius:14px;background:${palette.accent}20;backdrop-filter:blur(8px);transform:translateY(calc(var(--layer) * 4px)) translateZ(calc(var(--layer) * 10px)); }.alpha-layer span { display:block;color:${palette.accent};font-weight:800; }.alpha-layer small { display:block;margin-top:8px;line-height:1.45; }.alpha-visual button { grid-column:1/-1; }.alpha-visual.is-expanded .alpha-layer { opacity:.42; }.alpha-visual.is-expanded .alpha-layer.active { opacity:1; }`,
    'material-shift': `.material-visual { grid-template-columns:1fr auto;gap:18px; }.material-sample { min-height:170px;width:100%;display:grid;place-items:center;border-radius:16px;background:linear-gradient(135deg,${palette.accent},${palette.card});color:${palette.ink};font-size:22px;font-weight:850;box-shadow:inset 0 0 40px #0003,0 20px 50px ${palette.accent}33; }.material-sample[data-material="glass"] { background:linear-gradient(135deg,#dff8ff99,${palette.accent}55);backdrop-filter:blur(6px); }.material-sample[data-material="metal"] { background:linear-gradient(120deg,#596579,${palette.card},#aab4c4); }.material-controls { display:grid;gap:8px; }.material-visual p { grid-column:1/-1; }`,
    'camera-track': `.camera-visual { overflow:hidden; }.camera-path { position:absolute;left:8%;right:8%;top:50%;height:3px;background:${palette.border}; }.camera-path span { display:block;width:18px;height:18px;border-radius:50%;background:${palette.accent};transform:translate(calc(var(--sv-progress,.2) * 42vw),-7px);box-shadow:0 0 24px ${palette.accent}; }.camera-stops { width:100%;display:grid;grid-template-columns:repeat(3,1fr);gap:14px; }.camera-stops article { z-index:1;min-height:130px;padding:14px;border:1px solid ${palette.border};border-radius:12px;background:${palette.card}; }.camera-stops b { display:block;color:${palette.accent};font-size:20px; }.camera-stops small { display:block;margin-top:7px; }`,
    'type-object': `.type-visual { grid-template-columns:auto 1fr;gap:32px; }.type-object { color:${palette.accent};font-size:clamp(110px,22vw,230px);font-weight:1000;line-height:.8;letter-spacing:-.12em;text-shadow:18px 18px 0 ${palette.accent}33;transform:rotateY(var(--sv-angle,0deg)) rotateX(var(--sv-tilt,0deg)); }.type-visual p { max-width:42ch; }`,
    'liquid-morph': `.liquid-visual { grid-template-columns:200px 1fr auto;gap:20px; }.liquid-visual svg { width:100%;fill:${palette.accent};filter:drop-shadow(0 18px 28px ${palette.accent}44); }.liquid-visual path { transform-origin:center;animation:sv-liquid-morph 8s ease-in-out infinite alternate; }.liquid-visual.is-morphed path { d:path("M42 110 C75 25 139 47 171 43 C240 30 286 89 258 145 C228 196 178 165 139 184 C81 205 26 165 42 110Z"); }.liquid-visual p { max-width:38ch; }.liquid-visual button { grid-column:1/-1; }@keyframes sv-liquid-morph { 50% { transform:rotate(12deg) scale(.93); } }`,
    'floating-shelf': `.shelf-visual { padding-top:40px;padding-bottom:38px; }.shelf-items { width:100%;display:flex;align-items:flex-end;justify-content:center;gap:12px;perspective:800px; }.shelf-item { width:30%;min-height:145px;display:grid;align-content:end;gap:8px;border-radius:14px!important;background:${palette.card}!important;color:${palette.ink}!important;transform:translateY(calc(var(--shelf-index,0) * -3px)) rotateY(calc(var(--shelf-index,0) * 3deg));text-align:left; }.shelf-item span { color:${palette.accent}; }.shelf-item small { color:${palette.muted}; }.shelf-item.active { transform:translateY(-18px) scale(1.04); }.shelf-caption { margin-top:18px;color:${palette.muted}; }`,
    'physics-float': `.physics-visual { grid-template-columns:repeat(3,1fr);gap:16px; }.physics-card { min-height:150px;padding:18px;border:1px solid ${palette.border};border-radius:14px;background:${palette.card};transform:translateY(calc(var(--sv-progress,0) * (var(--float-index,1) * -14px))); }.physics-card:nth-child(2) { --float-index:2; }.physics-card:nth-child(3) { --float-index:3; }.physics-card span { color:${palette.accent};font-weight:800; }.physics-card p { margin-bottom:0; }`,
    'depth-stack': `.depth-visual { display:grid;place-items:center;min-height:310px; }.depth-card { position:absolute;width:min(70%,520px);min-height:170px;padding:20px;border:1px solid ${palette.accent}77;border-radius:16px;background:${palette.card};box-shadow:0 20px 42px #0003;transform:translateY(calc(var(--depth) * 15px)) translateZ(calc(var(--depth) * -45px)) scale(calc(1 - var(--depth) * .06));opacity:calc(1 - var(--depth) * .18); }.depth-card[data-depth="0"] { --depth:0; }.depth-card[data-depth="1"] { --depth:1; }.depth-card[data-depth="2"] { --depth:2; }.depth-visual button { position:absolute;bottom:12px; }`,
    'tilt-cube': `.cube-visual { overflow:hidden; }.cube-track { position:relative;width:160px;height:140px;transform-style:preserve-3d;transform:rotateX(-12deg) rotateY(var(--sv-angle,0deg));transition:transform .7s cubic-bezier(.2,.8,.2,1); }.cube-face { position:absolute;inset:0;display:grid;place-items:center;padding:12px;border:1px solid ${palette.accent};border-radius:14px;background:${palette.card}ee;color:${palette.ink};font-weight:850;text-align:center;backface-visibility:hidden; }.face-front { transform:translateZ(80px); }.face-right { transform:rotateY(90deg) translateZ(80px); }.face-back { transform:rotateY(180deg) translateZ(80px); }.face-left { transform:rotateY(-90deg) translateZ(80px); }.cube-visual button { position:absolute;bottom:12px; }`,
  };
  const responsive = `
@media (max-width: 640px) {
  .sv-motion-stage { padding: 16px; }
  .timeline-visual,.xray-visual,.assembly-visual,.alpha-visual,.camera-stops,.physics-visual { grid-template-columns: 1fr; }
  .timeline-line,.camera-path { display: none; }
  .material-visual,.type-visual,.liquid-visual { grid-template-columns: 1fr; }
  .material-controls { grid-template-columns: repeat(3, 1fr); }
  .portal-frame { width: 82%; }
  .depth-card { width: 82%; }
}
@media (prefers-reduced-motion: reduce) {
  .sv-motion-stage *, .sv-motion-stage *::before, .sv-motion-stage *::after { animation-duration: .01ms !important; transition-duration: .01ms !important; }
}`;
  return `${common}\n${stage}${variants[style.id]}\n${responsive}`;
}

function buildMotionMarkup(style, palette, template) {
  const context = {
    name: escapeHtml(template.name),
    category: escapeHtml(template.category),
    tagline: escapeHtml(template.tagline),
    items: (template.motionItems || []).map((item) => ({
      ...item,
      title: escapeHtml(item.title),
      tag: escapeHtml(item.tag),
      desc: escapeHtml(item.desc),
    })),
  };
  const architecture = ARCHITECTURES[MOTION_STYLES.indexOf(style)](context);
  return `<section class="sv-motion-stage" id="motion-study" data-motion="${style.id}" aria-label="${escapeHtml(style.label)}">
  <div class="motion-copy"><span>${context.category} · Motion study</span><h2>${context.name}: ${escapeHtml(style.headline)}</h2><p>${context.tagline}</p></div>
  ${architecture}
</section>`;
}

function buildMotionScript(style) {
  return `
(() => {
  const stage = document.querySelector('.sv-motion-stage[data-motion="${style.id}"]');
  if (!stage) return;
  const visual = stage.querySelector('.sv-motion-visual');
  const sequenceFrames = [...stage.querySelectorAll('.sequence-frame')];
  let sequenceIndex = 0;
  const showSequenceFrame = () => {
    sequenceFrames.forEach((frame, index) => { frame.hidden = index !== sequenceIndex; });
  };
  showSequenceFrame();
  const updateScrollProgress = () => {
    const rect = stage.getBoundingClientRect();
    const range = window.innerHeight + rect.height;
    const progress = Math.max(0, Math.min(1, (window.innerHeight - rect.top) / range));
    stage.style.setProperty('--sv-progress', progress.toFixed(3));
  };
  updateScrollProgress();
  window.addEventListener('scroll', updateScrollProgress, { passive: true });
  const pointer = { x: 0.5, y: 0.5 };
  stage.addEventListener('pointermove', (event) => {
    const rect = stage.getBoundingClientRect();
    pointer.x = (event.clientX - rect.left) / Math.max(rect.width, 1);
    pointer.y = (event.clientY - rect.top) / Math.max(rect.height, 1);
  });
  const sceneCanvases = [...stage.querySelectorAll('.globe-canvas,.wave-canvas,.crystal-canvas,.shader-canvas,.orbit-canvas,.liquid-canvas')];
  sceneCanvases.forEach((sceneCanvas) => {
    const ctx = sceneCanvas.getContext('2d');
    let width = 0;
    let height = 0;
    const resize = () => {
      const rect = sceneCanvas.getBoundingClientRect();
      const scale = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      sceneCanvas.width = Math.max(1, Math.round(width * scale));
      sceneCanvas.height = Math.max(1, Math.round(height * scale));
      ctx.setTransform(scale, 0, 0, scale, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize, { passive: true });
    const accent = getComputedStyle(stage).getPropertyValue('--motion-accent').trim() || '#3b82f6';
    const draw = (time) => {
      ctx.clearRect(0, 0, width, height);
      const t = time * 0.001;
      if (sceneCanvas.classList.contains('shader-canvas') || sceneCanvas.classList.contains('liquid-canvas')) {
        for (let y = -20; y < height + 40; y += 28) {
          ctx.beginPath();
          for (let x = -20; x < width + 40; x += 20) {
            const wave = Math.sin(x * 0.018 + t * 1.2 + y * 0.012) * 18 +
              Math.cos(y * 0.026 - t * 0.8) * 12;
            if (x === -20) ctx.moveTo(x, y + wave);
            else ctx.lineTo(x, y + wave);
          }
          ctx.strokeStyle = accent;
          ctx.globalAlpha = 0.12 + (y / Math.max(height, 1)) * 0.28;
          ctx.lineWidth = 2;
          ctx.stroke();
        }
        ctx.globalAlpha = 1;
      } else if (sceneCanvas.classList.contains('globe-canvas')) {
        const cx = width * (0.48 + (pointer.x - 0.5) * 0.08);
        const cy = height * 0.5;
        const radius = Math.min(width, height) * 0.34;
        ctx.strokeStyle = accent;
        ctx.globalAlpha = 0.72;
        for (let lat = -60; lat <= 60; lat += 20) {
          ctx.beginPath();
          for (let lon = 0; lon <= 360; lon += 6) {
            const a = lat * Math.PI / 180;
            const b = (lon * Math.PI / 180) + t * 0.18;
            const x = cx + radius * Math.cos(a) * Math.sin(b);
            const y = cy + radius * (Math.sin(a) * 0.82 + Math.cos(a) * Math.cos(b) * 0.28);
            lon === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
          }
          ctx.stroke();
        }
      } else if (sceneCanvas.classList.contains('crystal-canvas')) {
        const cx = width * (0.52 + (pointer.x - 0.5) * 0.12);
        const cy = height * 0.52;
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(t * 0.22);
        ctx.strokeStyle = accent;
        ctx.globalAlpha = 0.9;
        for (let ring = 0; ring < 3; ring += 1) {
          ctx.beginPath();
          for (let i = 0; i < 6; i += 1) {
            const angle = i / 6 * Math.PI * 2;
            const radius = 48 + ring * 18;
            const x = Math.cos(angle) * radius;
            const y = Math.sin(angle) * radius * (0.72 + ring * 0.08);
            i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
          }
          ctx.closePath();
          ctx.stroke();
        }
        ctx.restore();
      } else if (sceneCanvas.classList.contains('orbit-canvas')) {
        const cx = width * 0.5;
        const cy = height * 0.5;
        ctx.strokeStyle = accent;
        ctx.globalAlpha = 0.75;
        for (let ring = 0; ring < 3; ring += 1) {
          ctx.save();
          ctx.translate(cx, cy);
          ctx.rotate(t * (0.12 + ring * 0.05) + ring);
          ctx.beginPath();
          ctx.ellipse(0, 0, 42 + ring * 28, 16 + ring * 12, ring * 0.5, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }
      } else {
        const cols = 18;
        const rows = 12;
        ctx.strokeStyle = accent;
        ctx.globalAlpha = 0.55;
        for (let row = 0; row < rows; row += 1) {
          ctx.beginPath();
          for (let col = 0; col < cols; col += 1) {
            const x = col / (cols - 1) * width;
            const y = row / (rows - 1) * height +
              Math.sin(col * 0.55 + t * 1.4 + pointer.x * 2) * 12 +
              (pointer.y - 0.5) * row * 2;
            col === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
          }
          ctx.stroke();
        }
      }
      if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) requestAnimationFrame(draw);
    };
    draw(performance.now());
  });

  let angle = 0;
  stage.addEventListener('click', (event) => {
    const action = event.target.closest('[data-motion-action]');
    if (action) {
      const type = action.dataset.motionAction;
      if (type === 'sequence-next' || type === 'sequence-prev') {
        sequenceIndex = (sequenceIndex + (type === 'sequence-next' ? 1 : sequenceFrames.length - 1)) % sequenceFrames.length;
        showSequenceFrame();
      }
      if (type === 'layers') visual.classList.toggle('is-expanded');
      if (type === 'rotate' || type === 'cube') {
        angle += type === 'cube' ? 90 : 360;
        stage.style.setProperty('--sv-angle', angle + 'deg');
      }
      if (type === 'portal') visual.classList.toggle('is-open');
      if (type === 'morph') visual.classList.toggle('is-morphed');
      if (type === 'toggle') {
        const pressed = action.getAttribute('aria-pressed') === 'true';
        action.setAttribute('aria-pressed', String(!pressed));
        action.textContent = pressed ? 'OFF' : 'ON';
      }
      if (type === 'next-depth') {
        const cards = [...stage.querySelectorAll('.depth-card')];
        const first = cards.shift();
        if (first) stage.querySelector('.depth-visual').append(first);
      }
    }

    const material = event.target.closest('[data-material-choice]');
    if (material) stage.querySelector('.material-sample')?.setAttribute('data-material', material.dataset.materialChoice);

    const shelf = event.target.closest('[data-shelf-index]');
    if (shelf) {
      stage.querySelectorAll('.shelf-item').forEach((item) => item.classList.toggle('active', item === shelf));
      stage.querySelector('.shelf-caption').textContent = shelf.querySelector('strong').textContent + ' — selected for a closer look.';
    }
  });

  const assembly = stage.querySelector('[data-motion-action="assembly"]');
  assembly?.addEventListener('input', () => stage.style.setProperty('--sv-progress', String(Number(assembly.value) / 100)));

  const canvas = stage.querySelector('.particle-canvas');
  if (canvas) {
    const context = canvas.getContext('2d');
    const particles = [];
    let width = 0;
    let height = 0;
    const resizeCanvas = () => {
      const rect = canvas.getBoundingClientRect();
      const scale = window.devicePixelRatio || 1;
      width = rect.width;
      height = rect.height;
      canvas.width = Math.max(1, Math.round(width * scale));
      canvas.height = Math.max(1, Math.round(height * scale));
      context.setTransform(scale, 0, 0, scale, 0, 0);
    };
    resizeCanvas();
    for (let index = 0; index < 38; index += 1) {
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        radius: 1 + Math.random() * 4,
        dx: (Math.random() - 0.5) * 0.8,
        dy: (Math.random() - 0.5) * 0.8,
      });
    }
    const drawParticles = () => {
      context.clearRect(0, 0, width, height);
      context.fillStyle = getComputedStyle(stage).getPropertyValue('--motion-accent');
      for (const particle of particles) {
        particle.x = (particle.x + particle.dx + width) % width;
        particle.y = (particle.y + particle.dy + height) % height;
        context.globalAlpha = 0.22 + particle.radius * 0.12;
        context.beginPath();
        context.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
        context.fill();
      }
      if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        requestAnimationFrame(drawParticles);
      }
    };
    drawParticles();
    window.addEventListener('resize', resizeCanvas, { passive: true });
  }

  const tilt = stage.querySelector('.type-object');
  tilt?.addEventListener('pointermove', (event) => {
    const rect = tilt.getBoundingClientRect();
    stage.style.setProperty('--sv-angle', ((event.clientX - rect.left) / rect.width - 0.5) * 24 + 'deg');
    stage.style.setProperty('--sv-tilt', ((event.clientY - rect.top) / rect.height - 0.5) * -18 + 'deg');
  });
})();`;
}

export function applyMotionDesign(template, designIndex) {
  const style = MOTION_STYLES[designIndex];
  const palette = PALETTES[designIndex];
  const motionItems = template.features.slice(0, 3).map((feature, index) => ({
    title: feature,
    tag: ['Explore', 'Details', 'Service'][index],
    desc: index === 0 ? template.tagline : `${template.name} brings ${template.category.toLowerCase()} expertise into this part of the experience.`,
  }));
  const architectureTemplate = { ...template, motionItems };
  const section = buildMotionMarkup(style, palette, architectureTemplate);
  const htmlWithStyle = template.files['index.html'].replace('<body', `<body data-motion="${style.id}"`);
  const html = /<\/header>/i.test(htmlWithStyle)
    ? htmlWithStyle.replace(/<\/header>/i, (header) => `${header}\n${section}`)
    : htmlWithStyle.replace(/<body[^>]*>/i, (body) => `${body}\n${section}`);
  const themedBaseCss = template.files['styles.css'].replace(/\bcolor\s*:\s*var\(\s*--ink\s*\)/gi, 'color:var(--sv-ink)');
  const paletteCss = `:root{--bg:${palette.bg};--card:${palette.card};--ink:#0f172a;--sv-ink:${palette.ink};--muted:${palette.muted};--accent:${palette.accent};--line:${palette.border};--surface:${palette.card};}
body{background-color:${palette.bg};color:${palette.ink};}
section,article,button{color:${palette.ink};}
:is(.nav,.topbar,.header){background-color:${palette.card};color:${palette.ink};}
:is(.hero,.hero-inner,.hero-grid){background-color:${palette.bg};color:${palette.ink};}
:is(.card,.price-card,.plan,.menu-item,.class-row,.modal-card,.modal-box,.panel,.drawer-panel,.result-box,.roi-result,.tab-panel,.p-detail,.hours-box,.faq-item,.sp-card,.visit-card,.calc-card,.quote-box,.hero-box,.calc-panel,.est-box,.agenda-box,.doc,.case,.prop,.svc,.band,.section,.alt-bg){background-color:${palette.card};color:${palette.ink};}
:is(.filter-btn,.f-btn,.t-btn,.p-tab,.mod-btn,.day-btn,.slot,.slot-btn,.pill):not(.active){background-color:${palette.card};color:${palette.ink};}
.sv-motion-stage[data-motion="${style.id}"]{font-family:system-ui,-apple-system,sans-serif;line-height:1.5;}
`;

  return {
    motionStyle: style.label,
    designId: style.id,
    palette: [palette.bg, palette.accent, palette.ink],
    files: {
      ...template.files,
      'index.html': html,
      'styles.css': `${themedBaseCss}\n${paletteCss}${buildMotionCss(style, palette)}`,
      'app.js': `${template.files['app.js']}\n${buildMotionScript(style)}`,
    },
  };
}

function slugify(str) {
  return str.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
}

function buildInteractiveSite({ name, category, tagline, ctaLabel, secondaryLabel, items, widgetType, palette, font }) {
  const safeName = name;
  const cardsHtml = items
    .map(
      (it, idx) => `
      <article class="card" data-tag="${it.tag}">
        <div class="card-top">
          <span class="chip">${it.tag}</span>
          <strong>${it.metric}</strong>
        </div>
        <h3>${it.title}</h3>
        <p>${it.desc}</p>
        <button class="card-btn" data-item="${it.title}" data-idx="${idx}">${it.action}</button>
      </article>`
    )
    .join('\n');

  const widgetHtml =
    widgetType === 'calculator'
      ? `<section id="interactive" class="band">
          <div class="wrap split">
            <div>
              <h2>${safeName} Scope Estimator</h2>
              <p>Adjust the monthly service volume to explore a working estimate for ${tagline}</p>
              <label class="range-lbl">Monthly service volume: <strong id="calc-input-val">50</strong></label>
              <input type="range" id="calc-slider" min="10" max="500" step="10" value="50" />
            </div>
            <div class="result-box">
              <span>Indicative monthly value</span>
              <strong id="calc-output">$2,450</strong>
              <button class="btn-primary full" id="open-action-modal">${ctaLabel}</button>
            </div>
          </div>
        </section>`
      : `<section id="interactive" class="band">
          <div class="wrap split">
            <div>
              <h2>Plan with ${safeName}</h2>
              <p>Choose a service window and send a focused request about ${tagline}</p>
              <div class="slot-row">
                <button class="slot-btn active" data-slot="Priority Slot">Priority Slot</button>
                <button class="slot-btn" data-slot="Standard Slot">Standard Slot</button>
                <button class="slot-btn" data-slot="Weekend Slot">Weekend Slot</button>
              </div>
            </div>
            <form id="quick-form" class="result-box">
              <input type="text" id="q-name" placeholder="Your full name" required />
              <input type="email" id="q-email" placeholder="Email address" required />
              <button type="submit" class="btn-primary full">${ctaLabel}</button>
              <div id="q-status" class="status-ok" hidden></div>
            </form>
          </div>
        </section>`;

  const indexHtml = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${safeName} — ${category}</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link href="https://fonts.googleapis.com/css2?family=${encodeURIComponent(font.display)}:wght@600;700&family=${encodeURIComponent(font.body)}:wght@400;500;600;700&display=swap" rel="stylesheet" />
  <link rel="stylesheet" href="./styles.css" />
</head>
<body>
  <header class="nav">
    <div class="wrap nav-in">
      <a href="#" class="brand">${safeName}</a>
      <nav class="links">
        <a href="#offerings">Solutions</a>
        <a href="#interactive">Interactive</a>
      </nav>
      <button class="btn-primary cta-btn" id="nav-cta">${ctaLabel}</button>
    </div>
  </header>

  <section class="hero wrap">
    <span class="eyebrow">${category}</span>
    <h1>${safeName}: ${tagline}</h1>
    <p class="lead">${tagline} Explore ${safeName}'s ${category.toLowerCase()} services and choose a practical next step.</p>
    <div class="hero-actions">
      <button class="btn-primary cta-btn" id="hero-cta">${ctaLabel}</button>
      <button class="btn-outline" id="hero-sec">${secondaryLabel}</button>
    </div>
  </section>

  <section id="offerings" class="wrap section">
    <div class="sec-head">
      <h2>Featured Highlights</h2>
      <div class="filter-pills">
        <button class="f-pill active" data-filter="all">All</button>
        ${Array.from(new Set(items.map((i) => i.tag)))
          .map((tag) => `<button class="f-pill" data-filter="${tag}">${tag}</button>`)
          .join('')}
      </div>
    </div>
    <div class="grid">
      ${cardsHtml}
    </div>
  </section>

  ${widgetHtml}

  <footer class="footer">
    <div class="wrap foot-in">
      <span class="brand">${safeName}</span>
      <small>© 2026 ${safeName}. All rights reserved.</small>
    </div>
  </footer>

  <div class="modal" id="action-modal" hidden>
    <div class="modal-card">
      <button class="x-close" id="close-modal">&times;</button>
      <h3 id="modal-title">${ctaLabel}</h3>
      <p id="modal-sub">Complete your details below and ${safeName} will follow up immediately.</p>
      <form id="modal-form">
        <input type="text" id="m-name" placeholder="Full name" required />
        <input type="email" id="m-email" placeholder="Email address" required />
        <button type="submit" class="btn-primary full">Confirm</button>
      </form>
      <div id="modal-ok" class="status-ok" hidden>Confirmed! Check your inbox for confirmation from ${safeName}.</div>
    </div>
  </div>

  <script src="./app.js" defer></script>
</body>
</html>`;

  const stylesCss = `:root {
  --bg: ${palette.bg};
  --card: ${palette.card};
  --ink: ${palette.ink};
  --muted: ${palette.muted};
  --accent: ${palette.accent};
  --line: ${palette.border};
}
* { box-sizing: border-box; }
body { margin: 0; font-family: '${font.body}', system-ui, sans-serif; background: var(--bg); color: var(--ink); line-height: 1.6; }
h1, h2, h3 { font-family: '${font.display}', serif; margin: 0 0 10px; letter-spacing: -0.02em; }
.wrap { max-width: 1080px; margin: 0 auto; padding: 0 24px; }
.nav { border-bottom: 1px solid var(--line); background: var(--bg); position: sticky; top: 0; z-index: 40; }
.nav-in { display: flex; justify-content: space-between; align-items: center; height: 68px; }
.brand { font-family: '${font.display}', serif; font-weight: 700; font-size: 20px; color: var(--ink); text-decoration: none; }
.links { display: flex; gap: 22px; }
.links a { color: var(--muted); text-decoration: none; font-size: 14px; font-weight: 600; }
.btn-primary { background: var(--accent); color: #fff; border: none; padding: 11px 20px; border-radius: 9px; font-weight: 600; cursor: pointer; font-size: 14px; }
.btn-outline { background: transparent; color: var(--ink); border: 1px solid var(--line); padding: 11px 20px; border-radius: 9px; font-weight: 600; cursor: pointer; font-size: 14px; }
.full { width: 100%; }
.hero { padding: 68px 0 48px; }
.eyebrow { display: inline-block; color: var(--accent); font-weight: 700; font-size: 12.5px; margin-bottom: 12px; }
.hero h1 { font-size: clamp(32px, 4.5vw, 52px); line-height: 1.08; max-width: 19ch; }
.lead { color: var(--muted); font-size: 17px; max-width: 52ch; margin: 14px 0 24px; }
.hero-actions { display: flex; gap: 12px; flex-wrap: wrap; }
.section { padding: 48px 0 64px; }
.sec-head { display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 12px; margin-bottom: 24px; }
.filter-pills { display: flex; gap: 8px; flex-wrap: wrap; }
.f-pill { background: var(--card); color: var(--muted); border: 1px solid var(--line); padding: 7px 14px; border-radius: 999px; cursor: pointer; font-weight: 600; font-size: 13px; }
.f-pill.active { background: var(--accent); color: #fff; border-color: var(--accent); }
.grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 18px; }
.card { background: var(--card); border: 1px solid var(--line); border-radius: 14px; padding: 22px; display: flex; flex-direction: column; }
.card-top { display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px; font-size: 13px; }
.chip { background: var(--bg); border: 1px solid var(--line); padding: 3px 9px; border-radius: 999px; font-size: 11.5px; font-weight: 600; color: var(--muted); }
.card p { color: var(--muted); font-size: 14px; margin: 4px 0 18px; flex: 1; }
.card-btn { background: var(--bg); color: var(--ink); border: 1px solid var(--line); padding: 9px 14px; border-radius: 8px; font-weight: 600; cursor: pointer; }
.card-btn:hover { background: var(--accent); color: #fff; border-color: var(--accent); }
.band { background: var(--card); border-top: 1px solid var(--line); border-bottom: 1px solid var(--line); padding: 56px 0; }
.split { display: grid; grid-template-columns: 1.1fr 0.9fr; gap: 32px; align-items: center; }
.range-lbl { display: block; margin: 16px 0 8px; font-weight: 600; }
input[type="range"] { width: 100%; accent-color: var(--accent); }
.slot-row { display: flex; gap: 8px; flex-wrap: wrap; margin-top: 16px; }
.slot-btn { background: var(--bg); color: var(--ink); border: 1px solid var(--line); padding: 9px 14px; border-radius: 8px; cursor: pointer; font-weight: 600; }
.slot-btn.active { background: var(--accent); color: #fff; border-color: var(--accent); }
.result-box { background: var(--bg); border: 1px solid var(--line); padding: 24px; border-radius: 14px; display: grid; gap: 12px; }
.result-box strong { font-size: 32px; color: var(--accent); }
.result-box input { padding: 10px 12px; border: 1px solid var(--line); border-radius: 8px; background: var(--card); color: var(--ink); }
.footer { padding: 28px 0; }
.foot-in { display: flex; justify-content: space-between; align-items: center; color: var(--muted); }
.modal { position: fixed; inset: 0; background: rgba(0,0,0,0.62); display: flex; align-items: center; justify-content: center; padding: 20px; z-index: 90; }
.modal[hidden] { display: none; }
.modal-card { background: var(--card); color: var(--ink); border: 1px solid var(--line); border-radius: 14px; padding: 26px; max-width: 400px; width: 100%; position: relative; }
.x-close { position: absolute; right: 14px; top: 10px; border: none; background: none; color: var(--ink); font-size: 24px; cursor: pointer; }
#modal-form { display: grid; gap: 11px; margin-top: 14px; }
#modal-form input { padding: 10px 12px; border: 1px solid var(--line); border-radius: 8px; background: var(--bg); color: var(--ink); }
.status-ok { background: #ecfdf5; color: #065f46; padding: 10px 12px; border-radius: 8px; font-size: 13px; font-weight: 600; margin-top: 8px; }
@media (max-width: 780px) {
  .grid, .split { grid-template-columns: 1fr; }
  .links { display: none; }
}`;

  const appJs = `document.addEventListener('DOMContentLoaded', () => {
  let chosenSlot = 'Priority Slot';

  document.querySelectorAll('.f-pill').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.f-pill').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      const filter = btn.dataset.filter;
      document.querySelectorAll('.card').forEach((card) => {
        card.style.display = (filter === 'all' || card.dataset.tag === filter) ? 'flex' : 'none';
      });
    });
  });

  const slider = document.getElementById('calc-slider');
  if (slider) {
    slider.addEventListener('input', () => {
      const val = Number(slider.value);
      document.getElementById('calc-input-val').textContent = String(val);
      document.getElementById('calc-output').textContent = '$' + (val * 49).toLocaleString();
    });
  }

  document.querySelectorAll('.slot-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.slot-btn').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      chosenSlot = btn.dataset.slot;
    });
  });

  const qForm = document.getElementById('quick-form');
  if (qForm) {
    qForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('q-name').value;
      const st = document.getElementById('q-status');
      st.textContent = 'Request logged for ' + name + ' (' + chosenSlot + ').';
      st.hidden = false;
    });
  }

  const modal = document.getElementById('action-modal');
  const modalTitle = document.getElementById('modal-title');
  const modalOk = document.getElementById('modal-ok');

  ['nav-cta', 'hero-cta', 'open-action-modal'].forEach((id) => {
    document.getElementById(id)?.addEventListener('click', () => {
      modalTitle.textContent = '${ctaLabel}';
      modalOk.hidden = true;
      modal.hidden = false;
    });
  });

  document.getElementById('hero-sec')?.addEventListener('click', () => {
    document.getElementById('offerings')?.scrollIntoView({ behavior: 'smooth' });
  });

  document.querySelectorAll('.card-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      modalTitle.textContent = btn.dataset.item;
      modalOk.hidden = true;
      modal.hidden = false;
    });
  });

  document.getElementById('close-modal')?.addEventListener('click', () => { modal.hidden = true; });
  document.getElementById('modal-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    modalOk.hidden = false;
  });
});`;

  return { 'index.html': indexHtml, 'styles.css': stylesCss, 'app.js': appJs };
}

const CATEGORY_SEEDS = {
  'SaaS & Tech': {
    cta: 'Start Free Trial',
    sec: 'Explore Modules',
    widget: 'calculator',
    entries: [
      ['CloudPulse APM', 'Real-time distributed tracing and latency budgets for Kubernetes.', 3],
      ['VectorVault DB', 'Serverless vector search and hybrid RAG indexing in one API.', 4],
      ['ShieldGate Auth', 'Drop-in passkeys, SSO, and RBAC permission engine for B2B apps.', 5],
      ['BillingStack OS', 'Usage-based metering, invoicing, and automated dunning workflows.', 4],
      ['FlagFlow Dev', 'Progressive feature rollouts with instant edge rollback.', 2],
      ['DataMeld ETL', 'Zero-maintenance Postgres and warehouse CDC replication.', 4],
      ['PromptEval Lab', 'Automated regression suites and cost tracking for LLM pipelines.', 3],
      ['CronForge Cloud', 'Reliable distributed queues and scheduled background jobs.', 2],
      ['MailRelay API', 'High-deliverability transactional email with visual template tests.', 1],
      ['DocuSync AI', 'Interactive API reference generator synced to OpenAPI specs.', 3],
      ['EdgeCache CDN', 'Programmable edge workers and sub-20ms asset routing.', 4],
      ['HelpDesk Copilot', 'AI ticket triage and instant customer knowledge base.', 2],
      ['FormCraft SDK', 'Schema-driven multi-step forms with webhook validation.', 1],
      ['DevBoard Metrics', 'Engineering DORA metrics and sprint bottleneck diagnostics.', 3],
      ['Onboardly Flows', 'Interactive product tours and activation checklists for SaaS.', 5],
    ],
    tags: ['Platform', 'API', 'Enterprise'],
  },
  'Restaurant & Cafe': {
    cta: 'Reserve a Table',
    sec: 'Browse Menu',
    widget: 'booking',
    entries: [
      ['Saffron & Ember', 'Wood-fired Mediterranean kitchen with seasonal tasting menus.', 3],
      ['Nori & Steam', 'Hand-rolled omakase bar and artisanal sake pairing room.', 4],
      ['Trattoria Solare', 'Handmade regional pasta, sourdough focaccia, and natural wine.', 2],
      ['Matcha & Mochi Co', 'Ceremonial Uji matcha bar and house-made wagashi sweets.', 1],
      ['Brasserie Lune', 'Classic French bistro plates, morning pastries, and courtyard dining.', 4],
      ['Taco Barrio 84', 'Heirloom corn tortillas, wood-grilled meats, and mezcal flights.', 2],
      ['Oat & Honey Brunch', 'All-day sourdough tartines, cold-pressed juices, and specialty coffee.', 1],
      ['Harbor Oyster House', 'Coastal raw bar, chowders, and sunset champagne service.', 5],
      ['Kebab & Spice Lab', 'Modern Levantine grill, charcoal flatbreads, and craft dips.', 2],
      ['Velvet Gelateria', 'Small-batch Italian gelato churned fresh every morning.', 1],
      ['Ramen District', '18-hour tonkotsu broth, hand-cut noodles, and crispy gyoza.', 3],
      ['Copper Kettle Pub', 'Craft smokehouse burgers, local drafts, and live acoustic nights.', 2],
      ['Flora Plant Kitchen', 'Botanical fine-casual dining with zero-waste farm ingredients.', 3],
      ['Brioche & Butter', 'Neighborhood viennoiserie, tartlets, and weekend bread subscriptions.', 2],
      ['Seoul Street Grill', 'Korean BBQ platters, kimchi pancakes, and late-night cocktails.', 4],
    ],
    tags: ['Menu', 'Chef Special', 'Drinks'],
  },
  'Agency & Portfolio': {
    cta: 'Start a Project',
    sec: 'View Case Studies',
    widget: 'calculator',
    entries: [
      ['Monolith Creative', 'Brand architecture and motion systems for frontier tech.', 5],
      ['Kanso Digital', 'Minimalist product design and interactive WebGL experiences.', 4],
      ['Signal & Form', 'Conversion-focused SaaS websites and design systems.', 3],
      ['Onyx Motion Lab', '3D product launches, title sequences, and kinetic typography.', 5],
      ['Studio Mercer', 'Editorial art direction for fashion, print, and cultural houses.', 3],
      ['Brightline Growth', 'Paid acquisition creative and high-velocity landing page sprints.', 2],
      ['Frame & Type', 'Independent identity designer and bespoke packaging portfolio.', 1],
      ['Northbound Dev', 'Full-stack product engineering and headless commerce builds.', 4],
      ['Echo Soundworks', 'Spatial audio branding and sonic identity for global apps.', 3],
      ['Verve Social Studio', 'Short-form campaign production and creator partnerships.', 2],
      ['Draft & Grid', 'Swiss-style graphic design studio for museums and publishers.', 3],
      ['Apex Webcraft', 'High-speed marketing sites built for Series A startups.', 4],
      ['Luna Photo House', 'Commercial still-life photography and architectural shoots.', 2],
      ['Forma Industrial', 'Hardware prototyping, CAD visualization, and packaging design.', 5],
      ['Solo Founder Kit', 'Clean personal portfolio for senior product designers and engineers.', 1],
    ],
    tags: ['Branding', 'Product UI', 'Motion'],
  },
  'Healthcare & Clinic': {
    cta: 'Book Appointment',
    sec: 'Explore Services',
    widget: 'booking',
    entries: [
      ['Harbor Dental Studio', 'Gentle cosmetic dentistry, aligners, and digital 3D scans.', 3],
      ['ClearView Optics', 'Comprehensive eye exams and curated independent eyewear.', 2],
      ['Pulse Sports Physio', 'Orthopedic rehab, dry needling, and athletic recovery.', 3],
      ['Willow Pediatrics', 'Warm family-first pediatric care with same-day sick visits.', 2],
      ['Serene Mind Clinic', 'Evidence-based therapy, psychiatry, and telehealth sessions.', 4],
      ['Apex Dermatology', 'Medical and aesthetic skincare led by board-certified doctors.', 5],
      ['HeartFirst Cardio', 'Preventive cardiology, stress echo, and metabolic screening.', 4],
      ['Oakridge Chiro', 'Spine alignment, posture correction, and mobility coaching.', 1],
      ['Vitality Longevity', 'Comprehensive biomarker panels and personalized health plans.', 5],
      ['BrightSmile Ortho', 'Clear braces and teen orthodontic care with flexible plans.', 2],
      ['Metro Urgent Care', 'Walk-in diagnostics, X-rays, and rapid lab testing in 20 minutes.', 3],
      ['Bloom Fertility', 'Compassionate reproductive medicine and genetics counseling.', 4],
      ['SoundWave Hearing', 'Audiology testing and discreet custom hearing solutions.', 2],
      ['Horizon Sleep Lab', 'Home sleep apnea testing and insomnia therapy programs.', 3],
      ['PureCare Pharmacy', 'Compounding pharmacy with same-day local prescription delivery.', 1],
    ],
    tags: ['Primary', 'Diagnostics', 'Specialty'],
  },
  'Real Estate': {
    cta: 'Schedule Tour',
    sec: 'Browse Properties',
    widget: 'calculator',
    entries: [
      ['Skyline Lofts', 'Modern downtown penthouses with private rooftop terraces.', 5],
      ['Oak & Meadow Homes', 'Suburban family residences near top-rated school districts.', 3],
      ['Coastal Crest Realty', 'Oceanfront villas and vacation investment properties.', 5],
      ['UrbanSpace Rentals', 'Pet-friendly boutique apartments with coworking lounges.', 2],
      ['Apex Commercial', 'Class-A office suites, retail storefronts, and industrial parks.', 4],
      ['Timberline Cabins', 'Mountain A-frame retreats and turn-key short-term rentals.', 3],
      ['Heritage Townhomes', 'Restored brick rowhouses in historic walkable neighborhoods.', 4],
      ['Verdant Eco Homes', 'Net-zero solar residences built with sustainable mass timber.', 4],
      ['Metro Property Mgmt', 'Full-service landlord leasing, maintenance, and tenant portal.', 2],
      ['Harbor Marina Condos', 'Waterfront residences with private boat slips and concierge.', 5],
      ['FirstHome Advisors', 'First-time buyer guidance, down-payment grants, and pre-approval.', 1],
      ['Summit Land Group', 'Ranch acreage, vineyard estates, and custom build lots.', 3],
      ['Atelier Developments', 'Pre-construction boutique condos with architectural floorplans.', 4],
      ['Keystone Staging', 'Luxury home staging and 3D virtual property tours.', 2],
      ['Brokerage Pro Direct', 'Flat-fee MLS listing platform and closing coordination.', 1],
    ],
    tags: ['Residential', 'Waterfront', 'Commercial'],
  },
  'Fitness & Wellness': {
    cta: 'Start 7-Day Trial',
    sec: 'View Timetable',
    widget: 'booking',
    entries: [
      ['FlowState Yoga', 'Heated vinyasa, breathwork, and restorative sound baths.', 2],
      ['IronHouse Barbell', '24/7 powerlifting gym with competition racks and turf.', 3],
      ['Forme Pilates Studio', 'Reformer Pilates classes tailored for core strength and posture.', 4],
      ['Apex Boxing Club', 'Technical boxing conditioning, heavy bags, and sparring.', 3],
      ['Stride Run Collective', 'Guided marathon coaching, VO2 testing, and track nights.', 2],
      ['Zenith Cryo & Sauna', 'Contrast therapy, infrared saunas, and cold plunge suites.', 4],
      ['Velocity Spin Lab', 'Rhythm cycling studio with live power leaderboard metrics.', 3],
      ['Summit Climbing Gym', 'Bouldering walls, lead climbing, and youth adventure camps.', 3],
      ['PureNutrition Coach', 'Macro coaching, meal prep plans, and weekly body scans.', 1],
      ['HydroSwim Academy', 'Adult stroke mechanics and triathlon open-water clinics.', 2],
      ['CoreBalance Rehab', 'Mobility flow and low-impact strength for active longevity.', 2],
      ['Pulse HIIT Arena', '45-minute heart-rate interval classes with live coach feedback.', 3],
      ['Mat & Mindfulness', 'Corporate wellness workshops and guided meditation memberships.', 1],
      ['Peak Athletic Lab', 'Sports performance combine testing for youth and collegiate athletes.', 5],
      ['Solstice Retreat', 'Weekend nature fitness retreats and holistic recovery camps.', 4],
    ],
    tags: ['Strength', 'Recovery', 'Classes'],
  },
  'E-Commerce': {
    cta: 'Shop Collection',
    sec: 'Explore Bestsellers',
    widget: 'calculator',
    entries: [
      ['Knit & Loom Apparel', 'Organic merino knitwear and timeless capsule wardrobe essentials.', 4],
      ['Terra Ceramic Co', 'Wheel-thrown stoneware dinnerware and matte espresso cups.', 3],
      ['AudioCraft Gear', 'Studio headphones, DACs, and walnut turntable stands.', 5],
      ['Trailhead Packs', 'Weatherproof ripstop backpacks and ultralight camping gear.', 4],
      ['Botanica Skincare', 'Refillable vegan serums, cleansers, and mineral SPF.', 3],
      ['RoastBox Direct', 'Single-origin coffee bean subscriptions roasted to order.', 2],
      ['ChronoMinimal Watches', 'Sapphire-crystal automatic watches with Italian leather straps.', 5],
      ['PetHaven Goods', 'Orthopedic dog beds, braided leashes, and natural treats.', 2],
      ['DeskForge Keyboards', 'CNC-machined mechanical keyboards and custom PBT keycaps.', 4],
      ['Linen & Light Home', 'Belgian flax bedding and hand-poured beeswax candles.', 3],
      ['Veloce Cycling Kit', 'Aero jerseys, carbon bottles, and commuter bike lights.', 3],
      ['PureMatcha Pantry', 'Stone-ground matcha tins, bamboo whisks, and ceramic bowls.', 2],
      ['LittleWonder Toys', 'Montessori wooden blocks and screen-free craft kits.', 2],
      ['ShadeLab Eyewear', 'Polarized bio-acetate sunglasses with prescription options.', 4],
      ['DropOne Sneakers', 'Limited-edition sustainable knit runners and care kits.', 1],
    ],
    tags: ['Featured', 'New Arrivals', 'Bundles'],
  },
  'Legal & Consulting': {
    cta: 'Schedule Consultation',
    sec: 'Practice Areas',
    widget: 'booking',
    entries: [
      ['Vance IP Law', 'Software patents, trademark filings, and brand enforcement.', 4],
      ['Northbridge Strategy', 'Go-to-market advisory and pricing architecture for B2B SaaS.', 5],
      ['Harbor Family Law', 'Compassionate mediation, custody planning, and estate trusts.', 3],
      ['ClearTax Advisory', 'R&D tax credits, multi-state filings, and fractional CFO services.', 4],
      ['Summit Immigration', 'O-1, H-1B, and global talent visa counsel for startups.', 3],
      ['Beacon HR Counsel', 'Executive employment contracts, equity plans, and compliance.', 3],
      ['Atlas M&A Advisors', 'Sell-side representation and valuation modeling for founders.', 5],
      ['Civic Real Estate Law', 'Commercial lease negotiation, zoning, and title disputes.', 2],
      ['Shield Cyber Risk', 'SOC2, GDPR, and HIPAA compliance readiness audits.', 4],
      ['LedgerPoint CPA', 'Automated bookkeeping and monthly close for e-commerce brands.', 2],
      ['Bridge Mediation', 'Fast commercial arbitration and partnership dispute resolution.', 3],
      ['Veritas Injury Group', 'Client-focused litigation representation with zero upfront fees.', 2],
      ['FounderDocs Legal', 'Incorporation, SAFE agreements, and cap-table cleanups.', 1],
      ['Global Trade Counsel', 'Customs compliance, export controls, and cross-border contracts.', 4],
      ['Legacy Wealth Law', 'Wills, living trusts, and generational asset protection.', 3],
    ],
    tags: ['Advisory', 'Compliance', 'Litigation'],
  },
  'Home Services & Architecture': {
    cta: 'Request Free Quote',
    sec: 'View Projects',
    widget: 'calculator',
    entries: [
      ['Nordic Timber Homes', 'Custom architectural residences and modern ADU additions.', 5],
      ['VoltPro Solar & EV', 'Rooftop solar arrays, battery storage, and home EV chargers.', 3],
      ['GreenScape Design', 'Drought-tolerant landscaping, stone patios, and outdoor kitchens.', 2],
      ['AquaPure Plumbing', '24/7 emergency leak repair, tankless heaters, and repiping.', 1],
      ['Summit Roofing Co', 'Standing-seam metal roofs, skylights, and storm inspections.', 2],
      ['Atelier Interiors', 'Full-home interior architecture, millwork, and lighting design.', 4],
      ['CoolAir HVAC', 'High-efficiency heat pumps, smart zoning, and seasonal tune-ups.', 2],
      ['Precision Painting', 'Interior limewash, cabinet refinishing, and exterior coatings.', 1],
      ['SmartHome Integrators', 'Automated shades, acoustic panels, and whole-home mesh Wi-Fi.', 4],
      ['GlassHouse Sunrooms', 'Custom steel-framed windows, conservatories, and skylights.', 3],
      ['SparkClean Pros', 'Eco-friendly recurring home cleaning and move-out deep cleans.', 1],
      ['StoneCraft Masonry', 'Architectural concrete driveways, retaining walls, and hearths.', 3],
      ['UrbanLoft Architects', 'Historic loft conversions, permit expediting, and 3D BIM.', 5],
      ['TimberFloor Artisans', 'Wide-plank European oak installation and dustless sanding.', 2],
      ['SafeGuard Pest & Lawn', 'Pet-safe perimeter treatments and organic turf care.', 1],
    ],
    tags: ['Design', 'Remodel', 'Maintenance'],
  },
  'Events & Conferences': {
    cta: 'Reserve Tickets',
    sec: 'View Schedule',
    widget: 'booking',
    entries: [
      ['DesignForward Conf', 'Three days of product craft, typography, and design systems.', 4],
      ['Founders & Funds', 'Curated LP/GP summit and startup pitch stage in New York.', 5],
      ['DevTools Live 26', 'Hands-on workshops for CLI, cloud-native, and edge engineers.', 3],
      ['Echo Music Festival', 'Outdoor electronic and indie weekend with 3 stages and art.', 3],
      ['Culinary Harvest Gala', 'Chef tasting tables, natural wine auction, and charity dinner.', 2],
      ['ClimateTech Forum', 'Grid innovation, carbon removal, and industrial policy panels.', 4],
      ['IndieGame Expo', 'Playable floor demos, publisher speed-dating, and dev talks.', 2],
      ['Aurora Wedding Atelier', 'Bespoke destination wedding planning and floral production.', 4],
      ['Local Makers Market', 'Weekend artisan fair featuring 90 ceramicists and roasters.', 1],
      ['HealthTech Summit', 'Digital diagnostics, hospital AI adoption, and payer roundtables.', 5],
      ['Podcast Live Tour', 'Live stage recordings, VIP Q&A, and community meetups.', 2],
      ['RunForGood 10K', 'City charity race registration, pace groups, and sponsor expo.', 1],
      ['AI Builders Hackathon', '48-hour weekend sprint with $50k in prizes and API credits.', 2],
      ['Global Retail Week', 'Omnichannel commerce keynotes and supply-chain showcases.', 3],
      ['PhotoBiennale Show', 'Gallery exhibitions, portfolio reviews, and artist monographs.', 3],
    ],
    tags: ['Keynotes', 'Workshops', 'Passes'],
  },
  'Beauty & Salon': {
    cta: 'Book Appointment',
    sec: 'Explore Treatments',
    widget: 'booking',
    entries: [
      ['Velvet Hair Atelier', 'Precision dry cuts, lived-in balayage, and gloss treatments.', 3],
      ['Aura Laser & Skin', 'Medical-grade microneedling, IPL, and barrier facials.', 4],
      ['Studio Brow & Lash', 'Natural brow lamination, tinting, and keratin lash lifts.', 2],
      ['Crown Barber Lounge', 'Classic scissor cuts, hot-towel shaves, and scalp care.', 2],
      ['Nude Nail Bar', 'Non-toxic builder gel manicures and minimalist nail art.', 1],
      ['Sora Head Spa', 'Japanese scalp detox, steam therapy, and neck massage.', 4],
      ['Glow Bridal Beauty', 'On-location bridal hair, soft-glam makeup, and trial kits.', 3],
      ['Cedar Men Grooming', 'Executive grooming memberships, beard sculpting, and facials.', 2],
      ['Bloom Wax & Sugaring', 'Gentle organic sugar hair removal for sensitive skin.', 1],
      ['Kintsugi MedSpa', 'Subtle injectables, skin boosters, and dermatologist consults.', 5],
      ['CurlCraft Studio', 'Deva-inspired curly hair shaping and hydration rituals.', 2],
      ['Zenith Sauna & Facial', 'Lymphatic drainage, cryo globes, and LED light rooms.', 4],
      ['ColorLab Salon', 'Ammonia-free vivid color transformations and bond repair.', 3],
      ['PureGlow Spray Tan', 'Custom airbrush organic bronzing for events and travel.', 1],
      ['Opal Beauty Academy', 'Hands-on esthetician masterclasses and kit certifications.', 5],
    ],
    tags: ['Hair', 'Skin', 'Packages'],
  },
  'Education & Courses': {
    cta: 'Enroll Now',
    sec: 'Browse Curriculum',
    widget: 'calculator',
    entries: [
      ['CodeCraft Bootcamp', '12-week full-stack TypeScript and cloud deployment track.', 4],
      ['DataLens Academy', 'SQL, Python analytics, and executive dashboard storytelling.', 3],
      ['Figma Mastery Lab', 'Auto-layout, variables, and scalable design systems course.', 2],
      ['FluentSpeak Studio', 'Live small-group Spanish and Japanese conversation cohorts.', 2],
      ['QuantPrep Prep', 'Interactive math, probability, and technical interview drills.', 5],
      ['MusicTheory & DAW', 'Beat production, mixing, and sound design in Ableton Live.', 3],
      ['CreatorVideo School', 'Storytelling, lighting, and retention editing for YouTube.', 2],
      ['AI Engineering Guild', 'Build evaluation harnesses, RAG pipelines, and tool agents.', 5],
      ['Finance101 Cohort', 'Personal investing, tax strategy, and financial modeling.', 1],
      ['KidsRobotics Club', 'After-school STEM workshops, Scratch coding, and Arduino kits.', 2],
      ['PhotoStory Workshop', 'Documentary lighting, Lightroom color grading, and critiques.', 3],
      ['WriteWell Press', 'Technical writing, essays, and newsletter growth bootcamp.', 1],
      ['PM Launchpad', 'Product discovery, roadmapping, and metrics for aspiring PMs.', 4],
      ['Culinary Knife Skills', '6-week home chef fundamentals with live video feedback.', 2],
      ['CertifyCloud Hub', 'AWS & Kubernetes exam simulator with lab walkthroughs.', 4],
    ],
    tags: ['Cohort', 'Self-Paced', 'Certification'],
  },
};

export const EXPANDED_TEMPLATES = Object.entries(CATEGORY_SEEDS).flatMap(([category, cfg]) =>
  cfg.entries.map(([name, tagline, price], index) => {
    const palette = PALETTES[(index + category.length) % PALETTES.length];
    const font = FONTS[(index + category.length) % FONTS.length];
    const nicheSummary = tagline.replace(/[.!?]$/, '');
    const items = [
      {
        tag: cfg.tags[0],
        title: `${name} Overview`,
        metric: `Overview`,
        desc: tagline,
        action: cfg.cta,
      },
      {
        tag: cfg.tags[1],
        title: `${name} ${cfg.tags[1]}`,
        metric: `Explore`,
        desc: `Explore how ${name} delivers ${nicheSummary.toLowerCase()}.`,
        action: `Explore ${cfg.tags[1]}`,
      },
      {
        tag: cfg.tags[2],
        title: `${cfg.tags[2]} with ${name}`,
        metric: `Plan`,
        desc: `Choose a clear next step for ${nicheSummary.toLowerCase()}.`,
        action: `Request ${cfg.tags[2]}`,
      },
    ];

    return {
      id: `${slugify(category)}-${slugify(name)}`,
      slug: slugify(name),
      name,
      category,
      price: index % 2 === 0 ? 2 : 1,
      tagline,
      features: [
        `${cfg.tags[0]} for ${name}`,
        `${cfg.tags[1]} tailored to this service`,
        `${cfg.tags[2]} planning`,
      ],
      palette: [palette.bg, palette.accent, palette.ink],
      files: buildInteractiveSite({
        name,
        category,
        tagline,
        ctaLabel: cfg.cta,
        secondaryLabel: cfg.sec,
        items,
        widgetType: cfg.widget,
        palette,
        font,
      }),
    };
  })
);
