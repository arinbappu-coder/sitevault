export const CATALOG_PART_1 = [
  {
    id: 'saas-pulsemetrics',
    slug: 'pulsemetrics-saas',
    name: 'PulseMetrics AI',
    category: 'SaaS & Tech',
    price: 1,
    tagline: 'B2B analytics platform with interactive ROI calculator, billing toggle & demo modal.',
    features: ['Monthly/Annual pricing toggle', 'Live ROI calculator slider', 'Interactive demo modal', 'Product tab switcher'],
    palette: ['#0F172A', '#3B82F6', '#F8FAFC'],
    files: {
      'index.html': `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>PulseMetrics — Revenue Intelligence Platform</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet" />
  <link rel="stylesheet" href="./styles.css" />
</head>
<body>
  <header class="nav">
    <div class="container nav-inner">
      <a href="#" class="brand">PulseMetrics</a>
      <nav class="nav-links">
        <a href="#features">Platform</a>
        <a href="#roi">ROI Calculator</a>
        <a href="#pricing">Pricing</a>
      </nav>
      <div class="nav-actions">
        <button class="btn-ghost" data-open-modal="demo">Sign in</button>
        <button class="btn-primary cta-btn" data-open-modal="demo">Book a Demo</button>
      </div>
    </div>
  </header>

  <section class="hero">
    <div class="container hero-grid">
      <div>
        <span class="pill">Live Cohort Forecasting 2.4</span>
        <h1>Turn product telemetry into predictable revenue.</h1>
        <p class="lead">PulseMetrics connects Stripe, Postgres, and product events in under four minutes so finance and growth teams act on the same truth.</p>
        <div class="hero-cta">
          <button class="btn-primary cta-btn" data-open-modal="demo">Start 14-day free trial</button>
          <button class="btn-outline" id="scroll-roi">Estimate your ROI</button>
        </div>
        <div class="trust-row">
          <span>Trusted by 1,400+ SaaS teams</span>
          <span>SOC2 Type II</span>
          <span>99.99% Uptime</span>
        </div>
      </div>
      <div class="hero-card">
        <div class="card-header">
          <span>Net Revenue Retention</span>
          <span class="badge-up">+18.4% QoQ</span>
        </div>
        <div class="metric-big">128.6%</div>
        <div class="bars">
          <div style="height:38%"></div>
          <div style="height:52%"></div>
          <div style="height:61%"></div>
          <div style="height:74%"></div>
          <div style="height:88%"></div>
          <div class="active" style="height:100%"></div>
        </div>
        <div class="mini-stats">
          <div><small>MRR Forecast</small><strong>$412,900</strong></div>
          <div><small>Churn Risk</small><strong>1.4%</strong></div>
          <div><small>Payback</small><strong>4.2 mo</strong></div>
        </div>
      </div>
    </div>
  </section>

  <section id="features" class="section">
    <div class="container">
      <div class="section-head">
        <h2>One workspace for product and revenue leaders</h2>
        <p>Switch views below to inspect how PulseMetrics handles your pipeline.</p>
      </div>
      <div class="tabs" role="tablist">
        <button class="tab-btn active" data-tab="forecast">Forecasting</button>
        <button class="tab-btn" data-tab="alerts">Churn Alerts</button>
        <button class="tab-btn" data-tab="boards">Board Decks</button>
      </div>
      <div class="tab-panel" id="tab-display">
        <h3 id="tab-title">Cohort-aware ARR modeling</h3>
        <p id="tab-desc">Simulate expansion, contraction, and seat upgrades with real-time sensitivity sliders before locking next quarter targets.</p>
        <button class="btn-outline" data-open-modal="demo">Explore live sandbox</button>
      </div>
    </div>
  </section>

  <section id="roi" class="section alt-bg">
    <div class="container roi-box">
      <div>
        <h2>Calculate recovered expansion revenue</h2>
        <p>Adjust your current monthly recurring revenue to estimate annual uplift from automated churn intervention.</p>
        <label class="slider-label">Current MRR: <strong id="mrr-val">$80,000</strong></label>
        <input type="range" id="mrr-slider" min="10000" max="500000" step="5000" value="80000" />
      </div>
      <div class="roi-result">
        <span>Estimated Annual Uplift</span>
        <strong id="roi-output">$115,200 / yr</strong>
        <small>Based on median 12% net retention improvement</small>
      </div>
    </div>
  </section>

  <section id="pricing" class="section">
    <div class="container">
      <div class="section-head">
        <h2>Transparent pricing for growing teams</h2>
        <div class="billing-toggle">
          <span>Monthly</span>
          <button id="billing-switch" class="switch" aria-pressed="false"></button>
          <span>Annual <em class="save-tag">Save 20%</em></span>
        </div>
      </div>
      <div class="pricing-grid">
        <article class="price-card">
          <h3>Starter</h3>
          <div class="price"><span class="amount" data-monthly="49" data-annual="39">$49</span>/mo</div>
          <p>For seed-stage teams tracking core subscriptions.</p>
          <ul>
            <li>Up to $50k MRR tracked</li>
            <li>Stripe & Paddle sync</li>
            <li>Weekly Slack digest</li>
          </ul>
          <button class="btn-outline full" data-select-plan="Starter">Choose Starter</button>
        </article>
        <article class="price-card featured">
          <span class="popular">Most Popular</span>
          <h3>Growth</h3>
          <div class="price"><span class="amount" data-monthly="149" data-annual="119">$149</span>/mo</div>
          <p>For scaling teams automating churn & expansion alerts.</p>
          <ul>
            <li>Up to $500k MRR tracked</li>
            <li>Custom cohort SQL builder</li>
            <li>Unlimited team seats</li>
          </ul>
          <button class="btn-primary full cta-btn" data-select-plan="Growth">Choose Growth</button>
        </article>
        <article class="price-card">
          <h3>Enterprise</h3>
          <div class="price"><span class="amount" data-monthly="399" data-annual="319">$399</span>/mo</div>
          <p>Dedicated warehouse sync and custom SLA.</p>
          <ul>
            <li>Unlimited MRR volume</li>
            <li>Snowflake & BigQuery sync</li>
            <li>Dedicated solutions engineer</li>
          </ul>
          <button class="btn-outline full" data-select-plan="Enterprise">Contact Sales</button>
        </article>
      </div>
    </div>
  </section>

  <footer class="footer">
    <div class="container footer-inner">
      <span class="brand">PulseMetrics</span>
      <p>© 2026 PulseMetrics Inc. Built for modern SaaS finance.</p>
    </div>
  </footer>

  <div class="modal-backdrop" id="demo-modal" hidden>
    <div class="modal-card">
      <button class="modal-close" id="close-modal">&times;</button>
      <h3 id="modal-heading">Book your live walkthrough</h3>
      <p>Tell us where to send your interactive sandbox credentials.</p>
      <form id="demo-form">
        <input type="text" id="lead-name" placeholder="Full name" required />
        <input type="email" id="lead-email" placeholder="Work email" required />
        <button type="submit" class="btn-primary full">Request Access</button>
      </form>
      <div id="form-success" class="success-msg" hidden>Access link dispatched! Check your inbox in 30 seconds.</div>
    </div>
  </div>

  <script src="./app.js" defer></script>
</body>
</html>`,
      'styles.css': `:root {
  --bg: #ffffff;
  --surface: #f8fafc;
  --ink: #0f172a;
  --muted: #475569;
  --accent: #2563eb;
  --border: #e2e8f0;
}
* { box-sizing: border-box; }
body { margin: 0; font-family: 'Plus Jakarta Sans', system-ui, sans-serif; color: var(--ink); background: var(--bg); line-height: 1.6; }
.container { max-width: 1120px; margin: 0 auto; padding: 0 24px; }
.nav { position: sticky; top: 0; background: rgba(255,255,255,0.92); backdrop-filter: blur(10px); border-bottom: 1px solid var(--border); z-index: 50; }
.nav-inner { display: flex; align-items: center; justify-content: space-between; height: 70px; }
.brand { font-weight: 800; font-size: 20px; text-decoration: none; color: var(--ink); letter-spacing: -0.02em; }
.nav-links { display: flex; gap: 28px; }
.nav-links a { text-decoration: none; color: var(--muted); font-weight: 500; font-size: 14px; }
.nav-actions { display: flex; gap: 12px; align-items: center; }
.btn-primary { background: var(--accent); color: #fff; border: none; padding: 11px 20px; border-radius: 10px; font-weight: 600; cursor: pointer; font-size: 14px; }
.btn-outline { background: transparent; color: var(--ink); border: 1px solid var(--border); padding: 11px 20px; border-radius: 10px; font-weight: 600; cursor: pointer; font-size: 14px; }
.btn-ghost { background: transparent; color: var(--muted); border: none; padding: 10px 14px; font-weight: 600; cursor: pointer; }
.full { width: 100%; }
.hero { padding: 72px 0; }
.hero-grid { display: grid; grid-template-columns: 1.1fr 0.9fr; gap: 48px; align-items: center; }
.pill { display: inline-block; background: #eff6ff; color: var(--accent); padding: 6px 12px; border-radius: 999px; font-size: 12px; font-weight: 700; margin-bottom: 16px; }
h1 { font-size: clamp(34px, 4.5vw, 52px); line-height: 1.08; letter-spacing: -0.03em; margin: 0 0 18px; }
.lead { color: var(--muted); font-size: 18px; margin-bottom: 28px; max-width: 52ch; }
.hero-cta { display: flex; gap: 14px; flex-wrap: wrap; }
.trust-row { display: flex; gap: 20px; margin-top: 28px; font-size: 13px; color: var(--muted); font-weight: 600; }
.hero-card { background: #0f172a; color: #fff; padding: 28px; border-radius: 20px; box-shadow: 0 24px 48px rgba(15,23,42,0.16); }
.card-header { display: flex; justify-content: space-between; font-size: 13px; color: #94a3b8; }
.badge-up { color: #34d399; font-weight: 700; }
.metric-big { font-size: 42px; font-weight: 800; margin: 10px 0 22px; letter-spacing: -0.02em; }
.bars { display: grid; grid-template-columns: repeat(6, 1fr); gap: 10px; height: 110px; align-items: end; margin-bottom: 24px; }
.bars div { background: rgba(255,255,255,0.16); border-radius: 6px; }
.bars div.active { background: var(--accent); }
.mini-stats { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; border-top: 1px solid rgba(255,255,255,0.12); padding-top: 16px; }
.mini-stats small { display: block; color: #94a3b8; font-size: 11px; }
.section { padding: 72px 0; }
.alt-bg { background: var(--surface); border-top: 1px solid var(--border); border-bottom: 1px solid var(--border); }
.section-head { text-align: center; max-width: 600px; margin: 0 auto 36px; }
.section-head h2 { font-size: 32px; letter-spacing: -0.02em; margin: 0 0 10px; }
.tabs { display: flex; justify-content: center; gap: 10px; margin-bottom: 24px; }
.tab-btn { background: var(--surface); border: 1px solid var(--border); padding: 10px 18px; border-radius: 999px; font-weight: 600; cursor: pointer; }
.tab-btn.active { background: var(--ink); color: #fff; border-color: var(--ink); }
.tab-panel { max-width: 720px; margin: 0 auto; background: var(--surface); border: 1px solid var(--border); border-radius: 16px; padding: 32px; text-align: center; }
.roi-box { display: grid; grid-template-columns: 1.2fr 0.8fr; gap: 36px; align-items: center; }
.slider-label { display: block; margin: 20px 0 10px; font-weight: 600; }
input[type="range"] { width: 100%; accent-color: var(--accent); }
.roi-result { background: #fff; border: 1px solid var(--border); padding: 28px; border-radius: 16px; text-align: center; }
.roi-result strong { display: block; font-size: 36px; color: var(--accent); margin: 8px 0; }
.billing-toggle { display: inline-flex; align-items: center; gap: 12px; margin-top: 14px; font-weight: 600; font-size: 14px; }
.switch { width: 46px; height: 26px; border-radius: 999px; border: none; background: #cbd5e1; position: relative; cursor: pointer; }
.switch::after { content: ''; position: absolute; top: 3px; left: 3px; width: 20px; height: 20px; border-radius: 50%; background: #fff; transition: transform 0.2s; }
.switch.on { background: var(--accent); }
.switch.on::after { transform: translateX(20px); }
.save-tag { font-style: normal; color: #059669; font-size: 12px; }
.pricing-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 24px; }
.price-card { border: 1px solid var(--border); border-radius: 18px; padding: 28px; position: relative; background: #fff; }
.price-card.featured { border: 2px solid var(--accent); box-shadow: 0 16px 36px rgba(37,99,235,0.1); }
.popular { position: absolute; top: -12px; right: 20px; background: var(--accent); color: #fff; font-size: 11px; font-weight: 700; padding: 4px 10px; border-radius: 999px; }
.price { font-size: 36px; font-weight: 800; margin: 12px 0; }
.price-card ul { list-style: none; padding: 0; margin: 20px 0 24px; }
.price-card li { padding: 6px 0; color: var(--muted); font-size: 14px; }
.footer { border-top: 1px solid var(--border); padding: 32px 0; }
.footer-inner { display: flex; justify-content: space-between; align-items: center; color: var(--muted); font-size: 14px; }
.modal-backdrop { position: fixed; inset: 0; background: rgba(15,23,42,0.6); display: flex; align-items: center; justify-content: center; padding: 20px; z-index: 100; }
.modal-backdrop[hidden] { display: none; }
.modal-card { background: #fff; border-radius: 16px; padding: 28px; max-width: 420px; width: 100%; position: relative; }
.modal-close { position: absolute; top: 14px; right: 16px; border: none; background: transparent; font-size: 24px; cursor: pointer; }
#demo-form { display: grid; gap: 12px; margin-top: 16px; }
#demo-form input { padding: 12px; border: 1px solid var(--border); border-radius: 8px; font-family: inherit; }
.success-msg { margin-top: 14px; padding: 12px; border-radius: 8px; background: #ecfdf5; color: #065f46; font-weight: 600; font-size: 14px; }
@media (max-width: 820px) {
  .hero-grid, .roi-box, .pricing-grid { grid-template-columns: 1fr; }
  .nav-links { display: none; }
}`,
      'app.js': `document.addEventListener('DOMContentLoaded', () => {
  const tabContent = {
    forecast: {
      title: 'Cohort-aware ARR modeling',
      desc: 'Simulate expansion, contraction, and seat upgrades with real-time sensitivity sliders before locking next quarter targets.'
    },
    alerts: {
      title: 'Early warning signals in Slack',
      desc: 'Detect dropping seat utilization and failed card renewals 21 days before subscription cancellation.'
    },
    boards: {
      title: 'One-click board reporting',
      desc: 'Export verified SaaS metrics including LTV:CAC, Rule of 40, and net dollar retention straight to PDF or Notion.'
    }
  };

  document.querySelectorAll('.tab-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.tab-btn').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      const data = tabContent[btn.dataset.tab];
      if (data) {
        document.getElementById('tab-title').textContent = data.title;
        document.getElementById('tab-desc').textContent = data.desc;
      }
    });
  });

  const slider = document.getElementById('mrr-slider');
  const mrrVal = document.getElementById('mrr-val');
  const roiOutput = document.getElementById('roi-output');
  if (slider) {
    slider.addEventListener('input', () => {
      const mrr = Number(slider.value);
      const annualUplift = Math.round(mrr * 12 * 0.12);
      mrrVal.textContent = '$' + mrr.toLocaleString();
      roiOutput.textContent = '$' + annualUplift.toLocaleString() + ' / yr';
    });
  }

  const billingSwitch = document.getElementById('billing-switch');
  if (billingSwitch) {
    billingSwitch.addEventListener('click', () => {
      const isAnnual = billingSwitch.classList.toggle('on');
      billingSwitch.setAttribute('aria-pressed', String(isAnnual));
      document.querySelectorAll('.amount').forEach((el) => {
        el.textContent = '$' + (isAnnual ? el.dataset.annual : el.dataset.monthly);
      });
    });
  }

  const scrollRoi = document.getElementById('scroll-roi');
  if (scrollRoi) {
    scrollRoi.addEventListener('click', () => {
      document.getElementById('roi').scrollIntoView({ behavior: 'smooth' });
    });
  }

  const modal = document.getElementById('demo-modal');
  const modalHeading = document.getElementById('modal-heading');
  const form = document.getElementById('demo-form');
  const success = document.getElementById('form-success');

  document.querySelectorAll('[data-open-modal], [data-select-plan]').forEach((trigger) => {
    trigger.addEventListener('click', () => {
      const plan = trigger.dataset.selectPlan;
      modalHeading.textContent = plan ? 'Start with ' + plan + ' Plan' : 'Book your live walkthrough';
      success.hidden = true;
      form.hidden = false;
      modal.hidden = false;
    });
  });

  document.getElementById('close-modal')?.addEventListener('click', () => {
    modal.hidden = true;
  });

  modal?.addEventListener('click', (e) => {
    if (e.target === modal) modal.hidden = true;
  });

  form?.addEventListener('submit', (e) => {
    e.preventDefault();
    form.hidden = true;
    success.hidden = false;
  });
});`
    }
  },

  {
    id: 'cafe-kuro',
    slug: 'kuro-coffee-house',
    name: 'Kuro Coffee & Bakery',
    category: 'Restaurant & Cafe',
    price: 2,
    tagline: 'Editorial artisan cafe with filterable menu, slide-out order bag & table booking.',
    features: ['Menu category filters', 'Interactive order bag drawer', 'Live subtotal calculation', 'Table reservation modal'],
    palette: ['#1C1917', '#B45309', '#FAF7F2'],
    files: {
      'index.html': `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Kuro Coffee House — Specialty Roastery & Bakehouse</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link href="https://fonts.googleapis.com/css2?family=Fraunces:wght@600;700&family=Plus+Jakarta+Sans:wght@400;500;600&display=swap" rel="stylesheet" />
  <link rel="stylesheet" href="./styles.css" />
</head>
<body>
  <header class="topbar">
    <div class="wrap nav-row">
      <a href="#" class="brand">Kuro Roastery</a>
      <nav class="links">
        <a href="#menu">Menu</a>
        <a href="#story">Roasting</a>
        <a href="#visit">Visit Us</a>
      </nav>
      <div class="actions">
        <button class="btn-outline" id="open-reserve">Reserve Table</button>
        <button class="btn-primary cta-btn" id="open-bag">Order Bag (<span id="bag-count">0</span>)</button>
      </div>
    </div>
  </header>

  <section class="hero">
    <div class="wrap hero-inner">
      <div class="hero-copy">
        <p class="eyebrow">Small-batch Tokyo & Kyoto inspired roastery</p>
        <h1>Single-origin pours and warm laminated pastry.</h1>
        <p class="sub">Roasted daily at 7:00 AM. Order ahead for counter pickup or reserve a window booth for slow mornings.</p>
        <div class="btn-group">
          <button class="btn-primary cta-btn" onclick="document.getElementById('menu').scrollIntoView({behavior:'smooth'})">Order Ahead</button>
          <button class="btn-outline" id="hero-reserve">Book a Booth</button>
        </div>
      </div>
      <div class="hero-visual">
        <div class="roast-card">
          <span class="tag">Today's Feature</span>
          <h3>Ethiopia Guji Natural</h3>
          <p>Notes of bergamot, white peach, and dark cacao.</p>
          <div class="roast-meta">
            <span>V60 Pour Over</span>
            <strong>$6.50</strong>
          </div>
        </div>
      </div>
    </div>
  </section>

  <section id="menu" class="wrap section">
    <div class="menu-head">
      <h2>Daily Menu</h2>
      <div class="filter-row">
        <button class="filter-btn active" data-cat="all">All</button>
        <button class="filter-btn" data-cat="coffee">Coffee</button>
        <button class="filter-btn" data-cat="pastry">Pastry</button>
      </div>
    </div>
    <div class="menu-grid" id="menu-grid">
      <article class="menu-item" data-cat="coffee">
        <div>
          <h3>Hojicha Oat Latte</h3>
          <p>Roasted green tea whisked with velvety oat milk.</p>
        </div>
        <div class="item-foot">
          <strong>$6.00</strong>
          <button class="add-btn" data-name="Hojicha Oat Latte" data-price="6.00">+ Add</button>
        </div>
      </article>
      <article class="menu-item" data-cat="coffee">
        <div>
          <h3>Kyoto Cold Brew</h3>
          <p>14-hour slow drip served over hand-carved ice.</p>
        </div>
        <div class="item-foot">
          <strong>$5.50</strong>
          <button class="add-btn" data-name="Kyoto Cold Brew" data-price="5.50">+ Add</button>
        </div>
      </article>
      <article class="menu-item" data-cat="pastry">
        <div>
          <h3>Black Sesame Croissant</h3>
          <p>27 layers of cultured butter laminated with toasted sesame.</p>
        </div>
        <div class="item-foot">
          <strong>$5.25</strong>
          <button class="add-btn" data-name="Black Sesame Croissant" data-price="5.25">+ Add</button>
        </div>
      </article>
      <article class="menu-item" data-cat="pastry">
        <div>
          <h3>Yuzu Almond Bostock</h3>
          <p>Toasted brioche soaked in citrus syrup and frangipane.</p>
        </div>
        <div class="item-foot">
          <strong>$5.75</strong>
          <button class="add-btn" data-name="Yuzu Almond Bostock" data-price="5.75">+ Add</button>
        </div>
      </article>
    </div>
  </section>

  <section id="story" class="band">
    <div class="wrap split-story">
      <div>
        <h2>Roasted in 12kg cast-iron drums</h2>
        <p>Every harvest is cupped weekly with partner farms in Colombia, Ethiopia, and Kenya for sweet, clean clarity.</p>
      </div>
      <div class="hours-box" id="visit">
        <h3>Hours & Location</h3>
        <p>418 Mercer St, Portland OR</p>
        <p>Mon–Fri: 7:00 AM – 5:00 PM</p>
        <p>Sat–Sun: 8:00 AM – 6:00 PM</p>
      </div>
    </div>
  </section>

  <aside class="drawer" id="bag-drawer" hidden>
    <div class="drawer-panel">
      <div class="drawer-head">
        <h3>Your Pickup Order</h3>
        <button id="close-bag" class="icon-close">&times;</button>
      </div>
      <div id="bag-items" class="bag-items"></div>
      <div class="drawer-foot">
        <div class="total-row"><span>Total</span><strong id="bag-total">$0.00</strong></div>
        <button class="btn-primary full" id="place-order">Place Pickup Order</button>
        <p id="order-toast" class="toast" hidden>Order received! Ready at the espresso bar in 10 minutes.</p>
      </div>
    </div>
  </aside>

  <div class="modal" id="reserve-modal" hidden>
    <div class="modal-box">
      <button id="close-reserve" class="icon-close">&times;</button>
      <h3>Reserve a Table</h3>
      <form id="reserve-form">
        <input type="text" placeholder="Your name" required />
        <input type="number" min="1" max="8" value="2" required />
        <input type="time" value="09:30" required />
        <button type="submit" class="btn-primary full">Confirm Booth</button>
      </form>
      <p id="reserve-msg" class="toast" hidden>Booth reserved! We look forward to hosting you.</p>
    </div>
  </div>

  <script src="./app.js" defer></script>
</body>
</html>`,
      'styles.css': `:root {
  --bg: #faf7f2;
  --card: #ffffff;
  --ink: #1c1917;
  --muted: #675e56;
  --accent: #b45309;
  --line: #e7e0d6;
}
* { box-sizing: border-box; }
body { margin: 0; font-family: 'Plus Jakarta Sans', sans-serif; background: var(--bg); color: var(--ink); line-height: 1.6; }
h1, h2, h3 { font-family: 'Fraunces', serif; margin: 0 0 10px; }
.wrap { max-width: 1080px; margin: 0 auto; padding: 0 24px; }
.topbar { border-bottom: 1px solid var(--line); background: rgba(250,247,242,0.94); position: sticky; top: 0; z-index: 40; }
.nav-row { display: flex; justify-content: space-between; align-items: center; height: 70px; }
.brand { font-family: 'Fraunces', serif; font-size: 22px; font-weight: 700; color: var(--ink); text-decoration: none; }
.links { display: flex; gap: 24px; }
.links a { color: var(--muted); text-decoration: none; font-size: 14px; font-weight: 600; }
.actions { display: flex; gap: 10px; }
.btn-primary { background: var(--accent); color: #fff; border: none; padding: 10px 18px; border-radius: 8px; font-weight: 600; cursor: pointer; }
.btn-outline { background: transparent; border: 1px solid var(--line); color: var(--ink); padding: 10px 18px; border-radius: 8px; font-weight: 600; cursor: pointer; }
.full { width: 100%; }
.hero { padding: 68px 0; }
.hero-inner { display: grid; grid-template-columns: 1.15fr 0.85fr; gap: 40px; align-items: center; }
.eyebrow { color: var(--accent); font-weight: 600; font-size: 13px; margin-bottom: 12px; }
h1 { font-size: clamp(36px, 4.5vw, 54px); line-height: 1.06; }
.sub { color: var(--muted); font-size: 17px; margin: 16px 0 26px; max-width: 48ch; }
.btn-group { display: flex; gap: 12px; }
.roast-card { background: #1c1917; color: #faf7f2; padding: 30px; border-radius: 18px; }
.tag { display: inline-block; background: rgba(255,255,255,0.12); padding: 4px 10px; border-radius: 999px; font-size: 12px; margin-bottom: 14px; }
.roast-meta { display: flex; justify-content: space-between; border-top: 1px solid rgba(255,255,255,0.16); padding-top: 16px; margin-top: 24px; }
.section { padding: 56px 0; }
.menu-head { display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px; }
.filter-row { display: flex; gap: 8px; }
.filter-btn { background: #fff; border: 1px solid var(--line); padding: 8px 16px; border-radius: 999px; cursor: pointer; font-weight: 600; }
.filter-btn.active { background: var(--ink); color: #fff; border-color: var(--ink); }
.menu-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 18px; }
.menu-item { background: var(--card); border: 1px solid var(--line); border-radius: 14px; padding: 22px; display: flex; flex-direction: column; justify-content: space-between; }
.menu-item p { color: var(--muted); font-size: 14px; margin: 6px 0 18px; }
.item-foot { display: flex; justify-content: space-between; align-items: center; }
.add-btn { background: var(--bg); border: 1px solid var(--line); padding: 7px 14px; border-radius: 8px; font-weight: 600; cursor: pointer; }
.add-btn:hover { background: var(--accent); color: #fff; border-color: var(--accent); }
.band { background: #f2ece2; padding: 56px 0; border-top: 1px solid var(--line); }
.split-story { display: grid; grid-template-columns: 1.2fr 0.8fr; gap: 36px; align-items: center; }
.hours-box { background: #fff; border: 1px solid var(--line); border-radius: 14px; padding: 24px; }
.drawer, .modal { position: fixed; inset: 0; background: rgba(28,25,23,0.55); z-index: 90; display: flex; justify-content: flex-end; }
.modal { justify-content: center; align-items: center; padding: 20px; }
.drawer[hidden], .modal[hidden] { display: none; }
.drawer-panel { width: 360px; max-width: 100%; background: #fff; height: 100%; padding: 24px; display: flex; flex-direction: column; justify-content: space-between; }
.drawer-head { display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid var(--line); padding-bottom: 14px; }
.icon-close { border: none; background: transparent; font-size: 24px; cursor: pointer; }
.bag-items { flex: 1; overflow-y: auto; padding: 16px 0; display: grid; gap: 12px; align-content: start; }
.bag-row { display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid var(--line); padding-bottom: 10px; font-size: 14px; }
.total-row { display: flex; justify-content: space-between; margin-bottom: 14px; font-size: 18px; }
.modal-box { background: #fff; border-radius: 16px; padding: 28px; width: 100%; max-width: 380px; position: relative; }
.modal-box .icon-close { position: absolute; right: 16px; top: 14px; }
#reserve-form { display: grid; gap: 12px; margin-top: 16px; }
#reserve-form input { padding: 11px; border: 1px solid var(--line); border-radius: 8px; }
.toast { margin-top: 12px; background: #ecfdf5; color: #065f46; padding: 10px 12px; border-radius: 8px; font-size: 13px; font-weight: 600; }
@media (max-width: 780px) {
  .hero-inner, .menu-grid, .split-story { grid-template-columns: 1fr; }
  .links { display: none; }
}`,
      'app.js': `document.addEventListener('DOMContentLoaded', () => {
  const bag = [];
  const bagCount = document.getElementById('bag-count');
  const bagItems = document.getElementById('bag-items');
  const bagTotal = document.getElementById('bag-total');
  const drawer = document.getElementById('bag-drawer');
  const orderToast = document.getElementById('order-toast');

  function renderBag() {
    bagCount.textContent = String(bag.reduce((sum, i) => sum + i.qty, 0));
    if (bag.length === 0) {
      bagItems.innerHTML = '<p style="color:#675e56;font-size:14px;">Your pickup bag is empty. Add drinks or pastries from the menu.</p>';
      bagTotal.textContent = '$0.00';
      return;
    }
    let total = 0;
    bagItems.innerHTML = bag.map((item, idx) => {
      total += item.price * item.qty;
      return '<div class="bag-row"><div><strong>' + item.name + '</strong><br><small>Qty: ' + item.qty + '</small></div><div>$' + (item.price * item.qty).toFixed(2) + ' <button data-rm="' + idx + '" style="margin-left:8px;border:none;background:none;cursor:pointer;color:#b45309;">Remove</button></div></div>';
    }).join('');
    bagTotal.textContent = '$' + total.toFixed(2);

    bagItems.querySelectorAll('[data-rm]').forEach((btn) => {
      btn.addEventListener('click', () => {
        bag.splice(Number(btn.dataset.rm), 1);
        renderBag();
      });
    });
  }

  document.querySelectorAll('.add-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const name = btn.dataset.name;
      const price = Number(btn.dataset.price);
      const existing = bag.find((i) => i.name === name);
      if (existing) existing.qty += 1;
      else bag.push({ name, price, qty: 1 });
      orderToast.hidden = true;
      renderBag();
      drawer.hidden = false;
    });
  });

  document.getElementById('open-bag')?.addEventListener('click', () => {
    renderBag();
    drawer.hidden = false;
  });
  document.getElementById('close-bag')?.addEventListener('click', () => { drawer.hidden = true; });

  document.getElementById('place-order')?.addEventListener('click', () => {
    if (bag.length === 0) return;
    bag.length = 0;
    renderBag();
    orderToast.hidden = false;
  });

  document.querySelectorAll('.filter-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.filter-btn').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      const cat = btn.dataset.cat;
      document.querySelectorAll('.menu-item').forEach((item) => {
        item.style.display = (cat === 'all' || item.dataset.cat === cat) ? 'flex' : 'none';
      });
    });
  });

  const reserveModal = document.getElementById('reserve-modal');
  const reserveMsg = document.getElementById('reserve-msg');
  ['open-reserve', 'hero-reserve'].forEach((id) => {
    document.getElementById(id)?.addEventListener('click', () => {
      reserveMsg.hidden = true;
      reserveModal.hidden = false;
    });
  });
  document.getElementById('close-reserve')?.addEventListener('click', () => { reserveModal.hidden = true; });
  document.getElementById('reserve-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    reserveMsg.hidden = false;
  });
});`
    }
  },

  {
    id: 'agency-atelier-nord',
    slug: 'atelier-nord-agency',
    name: 'Atelier Nord Studio',
    category: 'Agency & Portfolio',
    price: 1,
    tagline: 'Swiss-inspired creative studio with filterable case studies & project budget estimator.',
    features: ['Discipline case study filter', 'Interactive project scope estimator', 'Client inquiry drawer', 'Clean grid typography'],
    palette: ['#111111', '#E11D48', '#F4F4F5'],
    files: {
      'index.html': `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Atelier Nord — Brand & Digital Product Studio</title>
  <link href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;600;700&display=swap" rel="stylesheet" />
  <link rel="stylesheet" href="./styles.css" />
</head>
<body>
  <header class="header">
    <div class="wrap bar">
      <a href="#" class="brand">Atelier Nord</a>
      <nav class="nav">
        <a href="#work">Selected Work</a>
        <a href="#estimator">Scope Estimator</a>
      </nav>
      <button class="btn-primary cta-btn" id="open-brief">Start a Project</button>
    </div>
  </header>

  <section class="hero wrap">
    <div class="hero-top">
      <h1>Digital products & brand systems built with Swiss precision.</h1>
      <p>We partner with ambitious founders from Seed to Series C to design interfaces people remember.</p>
    </div>
    <div class="stat-strip">
      <div><strong>48</strong><span>Launches since 2021</span></div>
      <div><strong>$620M</strong><span>Client capital raised</span></div>
      <div><strong>14</strong><span>Design awards</span></div>
    </div>
  </section>

  <section id="work" class="wrap section">
    <div class="sec-bar">
      <h2>Selected Work</h2>
      <div class="pills">
        <button class="pill active" data-filter="all">All</button>
        <button class="pill" data-filter="brand">Identity</button>
        <button class="pill" data-filter="product">Product UI</button>
      </div>
    </div>
    <div class="work-grid">
      <article class="case" data-type="brand">
        <div class="thumb t1"><span>Veloce EV</span></div>
        <div class="meta"><h3>Veloce Mobility</h3><span>Identity & Design System</span></div>
      </article>
      <article class="case" data-type="product">
        <div class="thumb t2"><span>LedgerOS</span></div>
        <div class="meta"><h3>LedgerOS Treasury</h3><span>Product UI & Web App</span></div>
      </article>
      <article class="case" data-type="brand">
        <div class="thumb t3"><span>Solstice</span></div>
        <div class="meta"><h3>Solstice Botanicals</h3><span>Packaging & Flagship Store</span></div>
      </article>
      <article class="case" data-type="product">
        <div class="thumb t4"><span>Helix Bio</span></div>
        <div class="meta"><span>Helix Genomics</span><span>Data Visualization Suite</span></div>
      </article>
    </div>
  </section>

  <section id="estimator" class="estimator-band">
    <div class="wrap est-grid">
      <div>
        <h2>Interactive Scope Estimator</h2>
        <p>Select deliverables to calculate an instant studio timeline and investment range.</p>
        <div class="checks">
          <label><input type="checkbox" class="scope-opt" value="12000" checked /> Brand Identity & Guidelines (+$12k)</label>
          <label><input type="checkbox" class="scope-opt" value="16000" /> Marketing Website Build (+$16k)</label>
          <label><input type="checkbox" class="scope-opt" value="22000" /> SaaS Product Design System (+$22k)</label>
          <label><input type="checkbox" class="scope-opt" value="8000" /> Motion & 3D Art Direction (+$8k)</label>
        </div>
      </div>
      <div class="quote-box">
        <span>Estimated Investment</span>
        <strong id="est-total">$12,000</strong>
        <p id="est-weeks">Timeline: 4–6 weeks</p>
        <button class="btn-primary full" id="lock-estimate">Request This Scope</button>
      </div>
    </div>
  </section>

  <div class="modal" id="brief-modal" hidden>
    <div class="modal-card">
      <button id="close-brief" class="close">&times;</button>
      <h3>Tell us about your launch</h3>
      <form id="brief-form">
        <input type="text" placeholder="Company name" required />
        <input type="email" placeholder="Work email" required />
        <textarea rows="3" id="brief-notes" placeholder="Goals, timeline, or links..."></textarea>
        <button type="submit" class="btn-primary full">Send Project Brief</button>
      </form>
      <p id="brief-sent" class="ok" hidden>Brief received! Our managing partner replies within 24 hours.</p>
    </div>
  </div>

  <script src="./app.js" defer></script>
</body>
</html>`,
      'styles.css': `:root {
  --bg: #f4f4f5;
  --ink: #111111;
  --muted: #52525b;
  --accent: #e11d48;
  --line: #d4d4d8;
}
* { box-sizing: border-box; }
body { margin: 0; font-family: 'Space Grotesk', sans-serif; background: var(--bg); color: var(--ink); line-height: 1.5; }
.wrap { max-width: 1120px; margin: 0 auto; padding: 0 24px; }
.header { border-bottom: 1px solid var(--line); background: var(--bg); position: sticky; top: 0; z-index: 40; }
.bar { display: flex; justify-content: space-between; align-items: center; height: 72px; }
.brand { font-weight: 700; font-size: 20px; text-decoration: none; color: var(--ink); }
.nav { display: flex; gap: 28px; }
.nav a { color: var(--muted); text-decoration: none; font-weight: 500; font-size: 14px; }
.btn-primary { background: var(--accent); color: #fff; border: none; padding: 11px 20px; border-radius: 6px; font-weight: 600; cursor: pointer; font-family: inherit; }
.full { width: 100%; }
.hero { padding: 72px 0 48px; border-bottom: 1px solid var(--line); }
.hero-top h1 { font-size: clamp(38px, 5vw, 62px); line-height: 1.02; letter-spacing: -0.03em; max-width: 16ch; margin: 0 0 18px; }
.hero-top p { font-size: 19px; color: var(--muted); max-width: 50ch; }
.stat-strip { display: grid; grid-template-columns: repeat(3, 1fr); gap: 24px; margin-top: 48px; padding-top: 28px; border-top: 1px solid var(--line); }
.stat-strip strong { display: block; font-size: 32px; }
.stat-strip span { color: var(--muted); font-size: 13px; }
.section { padding: 64px 0; }
.sec-bar { display: flex; justify-content: space-between; align-items: center; margin-bottom: 28px; }
.pills { display: flex; gap: 8px; }
.pill { border: 1px solid var(--line); background: #fff; padding: 8px 16px; border-radius: 999px; cursor: pointer; font-family: inherit; font-weight: 600; }
.pill.active { background: var(--ink); color: #fff; border-color: var(--ink); }
.work-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 24px; }
.case { background: #fff; border: 1px solid var(--line); border-radius: 10px; overflow: hidden; }
.thumb { height: 220px; display: flex; align-items: center; justify-content: center; font-size: 28px; font-weight: 700; color: #fff; }
.t1 { background: linear-gradient(135deg, #18181b, #e11d48); }
.t2 { background: linear-gradient(135deg, #0f172a, #2563eb); }
.t3 { background: linear-gradient(135deg, #14532d, #10b981); }
.t4 { background: linear-gradient(135deg, #3b0764, #7c3aed); }
.meta { padding: 18px 20px; display: flex; justify-content: space-between; align-items: center; }
.meta h3 { margin: 0; font-size: 18px; }
.meta span { font-size: 13px; color: var(--muted); }
.estimator-band { background: #111111; color: #fff; padding: 68px 0; }
.est-grid { display: grid; grid-template-columns: 1.2fr 0.8fr; gap: 40px; align-items: center; }
.checks { display: grid; gap: 12px; margin-top: 22px; }
.checks label { display: flex; gap: 10px; align-items: center; background: rgba(255,255,255,0.06); padding: 14px 16px; border-radius: 8px; cursor: pointer; }
.quote-box { background: #1f1f23; border: 1px solid #3f3f46; padding: 28px; border-radius: 12px; }
.quote-box strong { display: block; font-size: 42px; margin: 10px 0 4px; color: #fff; }
.modal { position: fixed; inset: 0; background: rgba(0,0,0,0.65); display: flex; align-items: center; justify-content: center; z-index: 90; padding: 20px; }
.modal[hidden] { display: none; }
.modal-card { background: #fff; padding: 28px; border-radius: 12px; max-width: 420px; width: 100%; position: relative; }
.close { position: absolute; right: 16px; top: 12px; border: none; background: transparent; font-size: 24px; cursor: pointer; }
#brief-form { display: grid; gap: 12px; margin-top: 16px; }
#brief-form input, #brief-form textarea { padding: 11px; border: 1px solid var(--line); border-radius: 6px; font-family: inherit; }
.ok { margin-top: 12px; background: #ecfdf5; color: #065f46; padding: 10px; border-radius: 6px; font-weight: 600; font-size: 13px; }
@media (max-width: 780px) {
  .work-grid, .est-grid, .stat-strip { grid-template-columns: 1fr; }
  .nav { display: none; }
}`,
      'app.js': `document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('.pill').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.pill').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      const filter = btn.dataset.filter;
      document.querySelectorAll('.case').forEach((card) => {
        card.style.display = (filter === 'all' || card.dataset.type === filter) ? 'block' : 'none';
      });
    });
  });

  const opts = document.querySelectorAll('.scope-opt');
  const totalEl = document.getElementById('est-total');
  const weeksEl = document.getElementById('est-weeks');
  function updateEstimate() {
    let total = 0;
    let count = 0;
    opts.forEach((o) => { if (o.checked) { total += Number(o.value); count++; } });
    totalEl.textContent = '$' + total.toLocaleString();
    const minW = Math.max(2, count * 3);
    weeksEl.textContent = 'Timeline: ' + minW + '–' + (minW + 2) + ' weeks';
  }
  opts.forEach((o) => o.addEventListener('change', updateEstimate));

  const modal = document.getElementById('brief-modal');
  const notes = document.getElementById('brief-notes');
  const sent = document.getElementById('brief-sent');
  document.getElementById('open-brief')?.addEventListener('click', () => {
    sent.hidden = true;
    modal.hidden = false;
  });
  document.getElementById('lock-estimate')?.addEventListener('click', () => {
    notes.value = 'Estimated Scope Total: ' + totalEl.textContent + ' (' + weeksEl.textContent + ')';
    sent.hidden = true;
    modal.hidden = false;
  });
  document.getElementById('close-brief')?.addEventListener('click', () => { modal.hidden = true; });
  document.getElementById('brief-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    sent.hidden = false;
  });
});`
    }
  },

  {
    id: 'medical-careline',
    slug: 'careline-medical-clinic',
    name: 'CareLine Medical & Dental',
    category: 'Healthcare & Clinic',
    price: 1,
    tagline: 'Calm healthcare portal with specialist directory, time-slot booking & FAQ accordion.',
    features: ['Interactive appointment slot picker', 'Department filter', 'Expandable patient FAQ', 'Instant booking confirmation'],
    palette: ['#0F766E', '#042F2E', '#F0FDFA'],
    files: {
      'index.html': `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>CareLine Clinic — Family Medicine & Preventive Care</title>
  <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap" rel="stylesheet" />
  <link rel="stylesheet" href="./styles.css" />
</head>
<body>
  <header class="nav">
    <div class="wrap nav-in">
      <a href="#" class="brand">CareLine Health</a>
      <div class="links">
        <a href="#specialists">Specialists</a>
        <a href="#booking">Book Visit</a>
        <a href="#faq">Patient FAQ</a>
      </div>
      <button class="btn-primary cta-btn" onclick="document.getElementById('booking').scrollIntoView({behavior:'smooth'})">Book Appointment</button>
    </div>
  </header>

  <section class="hero wrap">
    <div class="hero-box">
      <span class="badge">Same-week appointments available</span>
      <h1>Thoughtful primary care and diagnostics under one roof.</h1>
      <p>Board-certified physicians, transparent lab pricing, and calm modern clinics open six days a week.</p>
      <div class="hero-btns">
        <button class="btn-primary cta-btn" onclick="document.getElementById('booking').scrollIntoView({behavior:'smooth'})">Schedule a Visit</button>
        <button class="btn-soft" id="insurance-btn">Accepted Insurance</button>
      </div>
    </div>
  </section>

  <section id="specialists" class="wrap section">
    <div class="head-row">
      <h2>Meet Our Care Team</h2>
      <div class="filters">
        <button class="f-btn active" data-dept="all">All</button>
        <button class="f-btn" data-dept="primary">Primary Care</button>
        <button class="f-btn" data-dept="dental">Dental</button>
      </div>
    </div>
    <div class="doc-grid">
      <article class="doc" data-dept="primary">
        <div class="avatar">DR</div>
        <h3>Dr. Maya Lin, MD</h3>
        <p>Internal & Preventive Medicine</p>
        <button class="btn-soft book-doc" data-doc="Dr. Maya Lin">Select Doctor</button>
      </article>
      <article class="doc" data-dept="dental">
        <div class="avatar">DD</div>
        <h3>Dr. Julian Brooks, DDS</h3>
        <p>Restorative & Cosmetic Dentistry</p>
        <button class="btn-soft book-doc" data-doc="Dr. Julian Brooks">Select Doctor</button>
      </article>
      <article class="doc" data-dept="primary">
        <div class="avatar">NP</div>
        <h3>Claire Vance, FNP</h3>
        <p>Family Care & Pediatrics</p>
        <button class="btn-soft book-doc" data-doc="Claire Vance">Select Doctor</button>
      </article>
    </div>
  </section>

  <section id="booking" class="booking-band">
    <div class="wrap book-grid">
      <div>
        <h2>Select an open time slot</h2>
        <p>Booking with: <strong id="chosen-doc">Any Available Specialist</strong></p>
        <div class="slots" id="slot-list">
          <button class="slot active" data-time="Tomorrow, 9:30 AM">Tomorrow · 9:30 AM</button>
          <button class="slot" data-time="Tomorrow, 11:15 AM">Tomorrow · 11:15 AM</button>
          <button class="slot" data-time="Thu, 2:00 PM">Thu · 2:00 PM</button>
          <button class="slot" data-time="Fri, 4:30 PM">Fri · 4:30 PM</button>
        </div>
      </div>
      <form id="visit-form" class="visit-card">
        <h3>Confirm Patient Details</h3>
        <input type="text" id="pat-name" placeholder="Patient full name" required />
        <input type="tel" placeholder="Phone number" required />
        <button type="submit" class="btn-primary full">Confirm Visit</button>
        <div id="visit-ok" class="ok" hidden></div>
      </form>
    </div>
  </section>

  <section id="faq" class="wrap section">
    <h2>Frequently Asked Questions</h2>
    <div class="faq-list">
      <div class="faq-item">
        <button class="faq-q">Do you accept major PPO and HSA/FSA plans? <span>+</span></button>
        <div class="faq-a" hidden>Yes — we accept Aetna, BlueCross, Cigna, UnitedHealthcare, and all HSA/FSA cards.</div>
      </div>
      <div class="faq-item">
        <button class="faq-q">How fast do lab results return? <span>+</span></button>
        <div class="faq-a" hidden>Routine blood panels post to your CareLine patient portal within 24–36 hours with physician notes.</div>
      </div>
    </div>
  </section>

  <script src="./app.js" defer></script>
</body>
</html>`,
      'styles.css': `:root {
  --bg: #f8fafc;
  --surface: #ffffff;
  --ink: #042f2e;
  --muted: #475569;
  --accent: #0f766e;
  --line: #dbe7e5;
}
* { box-sizing: border-box; }
body { margin: 0; font-family: 'Plus Jakarta Sans', sans-serif; background: var(--bg); color: var(--ink); line-height: 1.6; }
.wrap { max-width: 1080px; margin: 0 auto; padding: 0 24px; }
.nav { background: #fff; border-bottom: 1px solid var(--line); position: sticky; top: 0; z-index: 40; }
.nav-in { display: flex; justify-content: space-between; align-items: center; height: 70px; }
.brand { font-weight: 700; font-size: 20px; text-decoration: none; color: var(--ink); }
.links { display: flex; gap: 24px; }
.links a { text-decoration: none; color: var(--muted); font-weight: 500; font-size: 14px; }
.btn-primary { background: var(--accent); color: #fff; border: none; padding: 11px 20px; border-radius: 10px; font-weight: 600; cursor: pointer; }
.btn-soft { background: #f0fdfa; color: var(--accent); border: 1px solid #ccfbf1; padding: 10px 16px; border-radius: 10px; font-weight: 600; cursor: pointer; }
.full { width: 100%; }
.hero { padding: 56px 0; }
.hero-box { background: #f0fdfa; border: 1px solid #ccfbf1; border-radius: 24px; padding: 56px 42px; }
.badge { display: inline-block; background: #fff; color: var(--accent); padding: 6px 12px; border-radius: 999px; font-size: 12px; font-weight: 700; margin-bottom: 14px; }
h1 { font-size: clamp(32px, 4vw, 48px); line-height: 1.1; max-width: 18ch; margin: 0 0 14px; }
.hero-box p { color: var(--muted); max-width: 52ch; font-size: 17px; margin-bottom: 24px; }
.hero-btns { display: flex; gap: 12px; flex-wrap: wrap; }
.section { padding: 56px 0; }
.head-row { display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px; }
.filters { display: flex; gap: 8px; }
.f-btn { background: #fff; border: 1px solid var(--line); padding: 8px 16px; border-radius: 999px; cursor: pointer; font-weight: 600; }
.f-btn.active { background: var(--accent); color: #fff; border-color: var(--accent); }
.doc-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 20px; }
.doc { background: #fff; border: 1px solid var(--line); border-radius: 16px; padding: 24px; }
.avatar { width: 48px; height: 48px; border-radius: 12px; background: #ccfbf1; color: var(--accent); display: flex; align-items: center; justify-content: center; font-weight: 700; margin-bottom: 14px; }
.doc p { color: var(--muted); font-size: 14px; margin: 4px 0 16px; }
.booking-band { background: #042f2e; color: #fff; padding: 64px 0; }
.book-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 36px; align-items: center; }
.slots { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-top: 20px; }
.slot { background: rgba(255,255,255,0.08); color: #fff; border: 1px solid rgba(255,255,255,0.2); padding: 12px; border-radius: 10px; cursor: pointer; font-weight: 600; }
.slot.active { background: #14b8a6; color: #042f2e; border-color: #14b8a6; }
.visit-card { background: #fff; color: var(--ink); padding: 28px; border-radius: 16px; display: grid; gap: 12px; }
.visit-card input { padding: 11px; border: 1px solid var(--line); border-radius: 8px; }
.ok { background: #ecfdf5; color: #065f46; padding: 10px; border-radius: 8px; font-size: 13px; font-weight: 600; }
.faq-list { display: grid; gap: 12px; margin-top: 20px; }
.faq-item { background: #fff; border: 1px solid var(--line); border-radius: 12px; overflow: hidden; }
.faq-q { width: 100%; background: none; border: none; padding: 18px 20px; display: flex; justify-content: space-between; font-weight: 600; font-size: 15px; cursor: pointer; text-align: left; }
.faq-a { padding: 0 20px 18px; color: var(--muted); font-size: 14px; }
@media (max-width: 780px) {
  .doc-grid, .book-grid, .slots { grid-template-columns: 1fr; }
  .links { display: none; }
}`,
      'app.js': `document.addEventListener('DOMContentLoaded', () => {
  let selectedSlot = 'Tomorrow, 9:30 AM';

  document.querySelectorAll('.f-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.f-btn').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      const dept = btn.dataset.dept;
      document.querySelectorAll('.doc').forEach((doc) => {
        doc.style.display = (dept === 'all' || doc.dataset.dept === dept) ? 'block' : 'none';
      });
    });
  });

  document.querySelectorAll('.book-doc').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.getElementById('chosen-doc').textContent = btn.dataset.doc;
      document.getElementById('booking').scrollIntoView({ behavior: 'smooth' });
    });
  });

  document.querySelectorAll('.slot').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.slot').forEach((s) => s.classList.remove('active'));
      btn.classList.add('active');
      selectedSlot = btn.dataset.time;
    });
  });

  document.getElementById('visit-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('pat-name').value;
    const doc = document.getElementById('chosen-doc').textContent;
    const ok = document.getElementById('visit-ok');
    ok.textContent = 'Confirmed for ' + name + ' with ' + doc + ' (' + selectedSlot + ').';
    ok.hidden = false;
  });

  document.querySelectorAll('.faq-q').forEach((q) => {
    q.addEventListener('click', () => {
      const ans = q.nextElementSibling;
      ans.hidden = !ans.hidden;
    });
  });

  document.getElementById('insurance-btn')?.addEventListener('click', () => {
    document.getElementById('faq').scrollIntoView({ behavior: 'smooth' });
  });
});`
    }
  },

  {
    id: 'realestate-vanguard',
    slug: 'vanguard-estates',
    name: 'Vanguard Estates',
    category: 'Real Estate',
    price: 1,
    tagline: 'Architectural luxury listings with property filter, mortgage calculator & private tour form.',
    features: ['Listing neighborhood filter', 'Live monthly mortgage calculator', 'Private viewing scheduler', 'Architectural aesthetic'],
    palette: ['#18181B', '#A16207', '#FAF9F6'],
    files: {
      'index.html': `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Vanguard Estates — Architectural Homes</title>
  <link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@600;700&family=Plus+Jakarta+Sans:wght@400;500;600&display=swap" rel="stylesheet" />
  <link rel="stylesheet" href="./styles.css" />
</head>
<body>
  <header class="nav">
    <div class="wrap nav-in">
      <a href="#" class="brand">Vanguard Estates</a>
      <nav class="links">
        <a href="#listings">Residences</a>
        <a href="#mortgage">Mortgage Estimator</a>
      </nav>
      <button class="btn-primary cta-btn" id="open-tour">Request Private Tour</button>
    </div>
  </header>

  <section class="hero wrap">
    <h1>Curated architectural homes in timeless neighborhoods.</h1>
    <p>Representing glass pavilions, mid-century icons, and waterfront estates across the Pacific Northwest.</p>
  </section>

  <section id="listings" class="wrap section">
    <div class="top-bar">
      <h2>Featured Residences</h2>
      <div class="tabs">
        <button class="t-btn active" data-loc="all">All Locations</button>
        <button class="t-btn" data-loc="waterfront">Waterfront</button>
        <button class="t-btn" data-loc="hills">Hillside</button>
      </div>
    </div>
    <div class="grid">
      <article class="prop" data-loc="waterfront">
        <div class="photo p1"><span>$2,450,000</span></div>
        <div class="info">
          <h3>Cedar Cove Glass House</h3>
          <p>4 Bed · 3.5 Bath · 3,840 sq ft · Mercer Island</p>
          <button class="btn-outline tour-btn" data-home="Cedar Cove Glass House">Schedule Viewing</button>
        </div>
      </article>
      <article class="prop" data-loc="hills">
        <div class="photo p2"><span>$1,890,000</span></div>
        <div class="info">
          <h3>Skyline Concrete Pavilion</h3>
          <p>3 Bed · 3 Bath · 2,950 sq ft · West Hills</p>
          <button class="btn-outline tour-btn" data-home="Skyline Concrete Pavilion">Schedule Viewing</button>
        </div>
      </article>
      <article class="prop" data-loc="waterfront">
        <div class="photo p3"><span>$3,120,000</span></div>
        <div class="info">
          <h3>Harbor Point Timber Loft</h3>
          <p>5 Bed · 4 Bath · 4,400 sq ft · Bainbridge</p>
          <button class="btn-outline tour-btn" data-home="Harbor Point Timber Loft">Schedule Viewing</button>
        </div>
      </article>
    </div>
  </section>

  <section id="mortgage" class="calc-band">
    <div class="wrap calc-grid">
      <div>
        <h2>Monthly Payment Estimator</h2>
        <p>Explore financing estimates across purchase prices and down payments.</p>
        <label>Home Price: <strong id="hp-label">$1,800,000</strong></label>
        <input type="range" id="hp-range" min="500000" max="5000000" step="50000" value="1800000" />
        <label>Down Payment: <strong id="dp-label">20%</strong></label>
        <input type="range" id="dp-range" min="10" max="50" step="5" value="20" />
      </div>
      <div class="calc-card">
        <span>Estimated Principal & Interest</span>
        <strong id="monthly-est">$9,120 / mo</strong>
        <small>30-year fixed assumption at 6.25% APR</small>
      </div>
    </div>
  </section>

  <div class="modal" id="tour-modal" hidden>
    <div class="modal-card">
      <button id="close-tour" class="close">&times;</button>
      <h3 id="tour-title">Request Private Viewing</h3>
      <form id="tour-form">
        <input type="text" placeholder="Full name" required />
        <input type="email" placeholder="Email address" required />
        <input type="date" required />
        <button type="submit" class="btn-primary full">Confirm Request</button>
      </form>
      <p id="tour-ok" class="ok" hidden>Private tour request received. Your senior advisor will send gate instructions shortly.</p>
    </div>
  </div>

  <script src="./app.js" defer></script>
</body>
</html>`,
      'styles.css': `:root {
  --bg: #faf9f6;
  --ink: #18181b;
  --muted: #52525b;
  --accent: #a16207;
  --line: #e4e4e7;
}
* { box-sizing: border-box; }
body { margin: 0; font-family: 'Plus Jakarta Sans', sans-serif; background: var(--bg); color: var(--ink); line-height: 1.6; }
h1, h2, h3 { font-family: 'Cormorant Garamond', serif; margin: 0 0 8px; }
.wrap { max-width: 1120px; margin: 0 auto; padding: 0 24px; }
.nav { border-bottom: 1px solid var(--line); background: var(--bg); position: sticky; top: 0; z-index: 40; }
.nav-in { display: flex; justify-content: space-between; align-items: center; height: 72px; }
.brand { font-family: 'Cormorant Garamond', serif; font-size: 26px; font-weight: 700; text-decoration: none; color: var(--ink); }
.links { display: flex; gap: 24px; }
.links a { color: var(--muted); text-decoration: none; font-size: 14px; font-weight: 500; }
.btn-primary { background: var(--ink); color: #fff; border: none; padding: 11px 20px; border-radius: 6px; font-weight: 600; cursor: pointer; }
.btn-outline { background: transparent; border: 1px solid var(--ink); color: var(--ink); padding: 9px 16px; border-radius: 6px; font-weight: 600; cursor: pointer; }
.full { width: 100%; }
.hero { padding: 72px 0 40px; }
.hero h1 { font-size: clamp(40px, 5vw, 62px); line-height: 1.04; max-width: 17ch; }
.hero p { color: var(--muted); font-size: 18px; max-width: 52ch; }
.section { padding: 48px 0 72px; }
.top-bar { display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px; }
.tabs { display: flex; gap: 8px; }
.t-btn { background: #fff; border: 1px solid var(--line); padding: 8px 16px; border-radius: 999px; cursor: pointer; font-weight: 600; }
.t-btn.active { background: var(--accent); color: #fff; border-color: var(--accent); }
.grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 22px; }
.prop { background: #fff; border: 1px solid var(--line); border-radius: 12px; overflow: hidden; }
.photo { height: 200px; position: relative; display: flex; align-items: flex-end; padding: 14px; color: #fff; font-weight: 700; }
.p1 { background: linear-gradient(155deg, #27272a, #713f12); }
.p2 { background: linear-gradient(155deg, #18181b, #3f3f46); }
.p3 { background: linear-gradient(155deg, #1e293b, #854d0e); }
.photo span { background: rgba(0,0,0,0.6); padding: 4px 10px; border-radius: 6px; font-size: 13px; }
.info { padding: 20px; }
.info p { color: var(--muted); font-size: 13px; margin: 4px 0 16px; }
.calc-band { background: #18181b; color: #fff; padding: 64px 0; }
.calc-grid { display: grid; grid-template-columns: 1.1fr 0.9fr; gap: 40px; align-items: center; }
.calc-grid label { display: block; margin: 18px 0 6px; font-size: 14px; }
.calc-grid input[type="range"] { width: 100%; accent-color: #eab308; }
.calc-card { background: #27272a; padding: 30px; border-radius: 14px; text-align: center; }
.calc-card strong { display: block; font-size: 38px; margin: 10px 0; color: #fde047; }
.modal { position: fixed; inset: 0; background: rgba(0,0,0,0.65); display: flex; align-items: center; justify-content: center; padding: 20px; z-index: 90; }
.modal[hidden] { display: none; }
.modal-card { background: #fff; border-radius: 12px; padding: 28px; max-width: 400px; width: 100%; position: relative; }
.close { position: absolute; right: 14px; top: 12px; border: none; background: none; font-size: 24px; cursor: pointer; }
#tour-form { display: grid; gap: 12px; margin-top: 16px; }
#tour-form input { padding: 11px; border: 1px solid var(--line); border-radius: 6px; }
.ok { margin-top: 12px; background: #ecfdf5; color: #065f46; padding: 10px; border-radius: 6px; font-size: 13px; font-weight: 600; }
@media (max-width: 820px) {
  .grid, .calc-grid { grid-template-columns: 1fr; }
  .links { display: none; }
}`,
      'app.js': `document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('.t-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.t-btn').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      const loc = btn.dataset.loc;
      document.querySelectorAll('.prop').forEach((p) => {
        p.style.display = (loc === 'all' || p.dataset.loc === loc) ? 'block' : 'none';
      });
    });
  });

  const hp = document.getElementById('hp-range');
  const dp = document.getElementById('dp-range');
  function calcMortgage() {
    const price = Number(hp.value);
    const downPct = Number(dp.value);
    document.getElementById('hp-label').textContent = '$' + price.toLocaleString();
    document.getElementById('dp-label').textContent = downPct + '%';
    const principal = price * (1 - downPct / 100);
    const r = 0.0625 / 12;
    const n = 360;
    const monthly = Math.round((principal * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1));
    document.getElementById('monthly-est').textContent = '$' + monthly.toLocaleString() + ' / mo';
  }
  hp?.addEventListener('input', calcMortgage);
  dp?.addEventListener('input', calcMortgage);

  const modal = document.getElementById('tour-modal');
  const title = document.getElementById('tour-title');
  const ok = document.getElementById('tour-ok');
  document.getElementById('open-tour')?.addEventListener('click', () => {
    title.textContent = 'Request Private Viewing';
    ok.hidden = true;
    modal.hidden = false;
  });
  document.querySelectorAll('.tour-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      title.textContent = 'Tour: ' + btn.dataset.home;
      ok.hidden = true;
      modal.hidden = false;
    });
  });
  document.getElementById('close-tour')?.addEventListener('click', () => { modal.hidden = true; });
  document.getElementById('tour-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    ok.hidden = false;
  });
});`
    }
  }
];
