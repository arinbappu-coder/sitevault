export const CATALOG_PART_2 = [
  {
    id: 'fitness-kinetic',
    slug: 'kinetic-lab-fitness',
    name: 'Kinetic Lab Studio',
    category: 'Fitness & Wellness',
    price: 1,
    tagline: 'High-energy athletic studio with weekly schedule filter, class booking & pass signup.',
    features: ['Day-of-week schedule filter', 'One-click spot reservation', 'Membership tier cards', 'Free 7-day trial pass modal'],
    palette: ['#09090B', '#EA580C', '#FAFAFA'],
    files: {
      'index.html': `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Kinetic Lab — Strength & Conditioning Studio</title>
  <link href="https://fonts.googleapis.com/css2?family=Syne:wght@700;800&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap" rel="stylesheet" />
  <link rel="stylesheet" href="./styles.css" />
</head>
<body>
  <header class="nav">
    <div class="wrap nav-in">
      <a href="#" class="brand">Kinetic Lab</a>
      <nav class="links">
        <a href="#schedule">Classes</a>
        <a href="#plans">Memberships</a>
      </nav>
      <button class="btn-primary cta-btn" id="open-pass">Claim 7-Day Pass</button>
    </div>
  </header>

  <section class="hero wrap">
    <span class="tag">Austin · Brooklyn · Chicago</span>
    <h1>Train with measurable power and coach-led intensity.</h1>
    <p>Small-group barbell strength, metabolic conditioning, and recovery sauna sessions under one roof.</p>
    <div class="hero-actions">
      <button class="btn-primary cta-btn" id="hero-pass">Start Free Week</button>
      <button class="btn-ghost" onclick="document.getElementById('schedule').scrollIntoView({behavior:'smooth'})">View Timetable</button>
    </div>
  </section>

  <section id="schedule" class="wrap section">
    <div class="bar">
      <h2>Weekly Class Schedule</h2>
      <div class="days">
        <button class="day-btn active" data-day="all">All Days</button>
        <button class="day-btn" data-day="mon">Mon</button>
        <button class="day-btn" data-day="wed">Wed</button>
        <button class="day-btn" data-day="fri">Fri</button>
      </div>
    </div>
    <div class="class-list">
      <div class="class-row" data-day="mon">
        <div><strong>07:00 AM · Barbell Foundations</strong><span>Coach Marcus · 4 spots left</span></div>
        <button class="book-spot">Book Spot</button>
      </div>
      <div class="class-row" data-day="wed">
        <div><strong>12:15 PM · Engine 45 Conditioning</strong><span>Coach Elena · 6 spots left</span></div>
        <button class="book-spot">Book Spot</button>
      </div>
      <div class="class-row" data-day="fri">
        <div><strong>05:30 PM · Hypertrophy + Cold Plunge</strong><span>Coach Devon · 3 spots left</span></div>
        <button class="book-spot">Book Spot</button>
      </div>
    </div>
  </section>

  <section id="plans" class="plans-band">
    <div class="wrap">
      <h2>Memberships</h2>
      <div class="plan-grid">
        <article class="plan">
          <h3>8 Classes / Mo</h3>
          <div class="amt">$149</div>
          <p>Ideal for twice-weekly strength training.</p>
          <button class="btn-outline choose-tier" data-tier="8 Classes / Mo ($149)">Select Plan</button>
        </article>
        <article class="plan hot">
          <h3>Unlimited Lab</h3>
          <div class="amt">$219</div>
          <p>Unlimited classes, recovery lounge & quarterly Dexa scan.</p>
          <button class="btn-primary choose-tier" data-tier="Unlimited Lab ($219)">Select Plan</button>
        </article>
      </div>
    </div>
  </section>

  <div class="modal" id="pass-modal" hidden>
    <div class="modal-card">
      <button id="close-pass" class="close">&times;</button>
      <h3 id="pass-title">Claim Your 7-Day Pass</h3>
      <form id="pass-form">
        <input type="text" placeholder="First & last name" required />
        <input type="email" placeholder="Email address" required />
        <button type="submit" class="btn-primary full">Activate Pass</button>
      </form>
      <p id="pass-ok" class="ok" hidden>Pass activated! Show your email at the front desk.</p>
    </div>
  </div>

  <script src="./app.js" defer></script>
</body>
</html>`,
      'styles.css': `:root {
  --bg: #09090b;
  --card: #18181b;
  --ink: #fafafa;
  --muted: #a1a1aa;
  --accent: #ea580c;
  --line: #27272a;
}
* { box-sizing: border-box; }
body { margin: 0; font-family: 'Plus Jakarta Sans', sans-serif; background: var(--bg); color: var(--ink); line-height: 1.5; }
h1, h2 { font-family: 'Syne', sans-serif; margin: 0 0 12px; }
.wrap { max-width: 1080px; margin: 0 auto; padding: 0 24px; }
.nav { border-bottom: 1px solid var(--line); background: rgba(9,9,11,0.92); position: sticky; top: 0; z-index: 40; }
.nav-in { display: flex; justify-content: space-between; align-items: center; height: 70px; }
.brand { font-family: 'Syne', sans-serif; font-weight: 800; font-size: 20px; color: #fff; text-decoration: none; }
.links { display: flex; gap: 24px; }
.links a { color: var(--muted); text-decoration: none; font-size: 14px; font-weight: 600; }
.btn-primary { background: var(--accent); color: #fff; border: none; padding: 11px 20px; border-radius: 8px; font-weight: 700; cursor: pointer; }
.btn-ghost { background: transparent; color: #fff; border: 1px solid var(--line); padding: 11px 20px; border-radius: 8px; font-weight: 600; cursor: pointer; }
.btn-outline { background: transparent; color: #fff; border: 1px solid #52525b; padding: 10px 18px; border-radius: 8px; font-weight: 600; cursor: pointer; width: 100%; }
.full { width: 100%; }
.hero { padding: 78px 0 56px; }
.tag { display: inline-block; color: var(--accent); font-weight: 700; font-size: 13px; margin-bottom: 14px; }
.hero h1 { font-size: clamp(36px, 5vw, 60px); line-height: 1.02; max-width: 15ch; }
.hero p { color: var(--muted); max-width: 50ch; font-size: 18px; margin-bottom: 26px; }
.hero-actions { display: flex; gap: 12px; flex-wrap: wrap; }
.section { padding: 56px 0; }
.bar { display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px; flex-wrap: wrap; gap: 12px; }
.days { display: flex; gap: 8px; }
.day-btn { background: var(--card); color: var(--muted); border: 1px solid var(--line); padding: 8px 16px; border-radius: 999px; cursor: pointer; font-weight: 600; }
.day-btn.active { background: var(--accent); color: #fff; border-color: var(--accent); }
.class-list { display: grid; gap: 12px; }
.class-row { background: var(--card); border: 1px solid var(--line); border-radius: 12px; padding: 18px 22px; display: flex; justify-content: space-between; align-items: center; }
.class-row span { display: block; color: var(--muted); font-size: 13px; margin-top: 2px; }
.book-spot { background: #fff; color: #09090b; border: none; padding: 9px 16px; border-radius: 8px; font-weight: 700; cursor: pointer; }
.book-spot.booked { background: #10b981; color: #fff; }
.plans-band { border-top: 1px solid var(--line); padding: 64px 0; }
.plan-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 24px; margin-top: 24px; }
.plan { background: var(--card); border: 1px solid var(--line); padding: 28px; border-radius: 16px; }
.plan.hot { border-color: var(--accent); }
.amt { font-size: 40px; font-weight: 800; margin: 10px 0; }
.plan p { color: var(--muted); margin-bottom: 20px; }
.modal { position: fixed; inset: 0; background: rgba(0,0,0,0.72); display: flex; align-items: center; justify-content: center; padding: 20px; z-index: 90; }
.modal[hidden] { display: none; }
.modal-card { background: #18181b; border: 1px solid var(--line); border-radius: 14px; padding: 28px; max-width: 380px; width: 100%; position: relative; }
.close { position: absolute; right: 14px; top: 10px; border: none; background: none; color: #fff; font-size: 24px; cursor: pointer; }
#pass-form { display: grid; gap: 12px; margin-top: 16px; }
#pass-form input { padding: 11px; border-radius: 8px; border: 1px solid var(--line); background: #09090b; color: #fff; }
.ok { margin-top: 12px; background: #064e3b; color: #a7f3d0; padding: 10px; border-radius: 8px; font-size: 13px; font-weight: 600; }
@media (max-width: 760px) {
  .plan-grid { grid-template-columns: 1fr; }
  .links { display: none; }
}`,
      'app.js': `document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('.day-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.day-btn').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      const d = btn.dataset.day;
      document.querySelectorAll('.class-row').forEach((row) => {
        row.style.display = (d === 'all' || row.dataset.day === d) ? 'flex' : 'none';
      });
    });
  });

  document.querySelectorAll('.book-spot').forEach((btn) => {
    btn.addEventListener('click', () => {
      btn.classList.toggle('booked');
      btn.textContent = btn.classList.contains('booked') ? 'Spot Reserved ✓' : 'Book Spot';
    });
  });

  const modal = document.getElementById('pass-modal');
  const title = document.getElementById('pass-title');
  const ok = document.getElementById('pass-ok');
  ['open-pass', 'hero-pass'].forEach((id) => {
    document.getElementById(id)?.addEventListener('click', () => {
      title.textContent = 'Claim Your 7-Day Pass';
      ok.hidden = true;
      modal.hidden = false;
    });
  });
  document.querySelectorAll('.choose-tier').forEach((btn) => {
    btn.addEventListener('click', () => {
      title.textContent = 'Join: ' + btn.dataset.tier;
      ok.hidden = true;
      modal.hidden = false;
    });
  });
  document.getElementById('close-pass')?.addEventListener('click', () => { modal.hidden = true; });
  document.getElementById('pass-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    ok.hidden = false;
  });
});`
    }
  },

  {
    id: 'ecommerce-mono',
    slug: 'mono-objects-store',
    name: 'Mono Objects DTC',
    category: 'E-Commerce',
    price: 1,
    tagline: 'Minimalist online storefront with product swatches, live cart drawer & checkout simulation.',
    features: ['Finish/color variant selector', 'Slide-out shopping cart', 'Quantity & subtotal controls', 'Express checkout confirmation'],
    palette: ['#171717', '#4F46E5', '#FFFFFF'],
    files: {
      'index.html': `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Mono Objects — Everyday Desk & Carry Goods</title>
  <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap" rel="stylesheet" />
  <link rel="stylesheet" href="./styles.css" />
</head>
<body>
  <header class="nav">
    <div class="wrap nav-in">
      <a href="#" class="brand">MONO OBJECTS</a>
      <nav class="links">
        <a href="#catalog">Objects</a>
        <a href="#materials">Materials</a>
      </nav>
      <button class="cart-btn cta-btn" id="open-cart">Cart (<span id="cart-count">0</span>)</button>
    </div>
  </header>

  <section class="hero wrap">
    <div>
      <h1>Machined aluminum and tactile wool for calm workspaces.</h1>
      <p>Small-batch desk architecture designed in Copenhagen. Free worldwide shipping over $120.</p>
      <button class="btn-primary cta-btn" onclick="document.getElementById('catalog').scrollIntoView({behavior:'smooth'})">Shop Collection</button>
    </div>
  </section>

  <section id="catalog" class="wrap section">
    <h2>Core Collection</h2>
    <div class="prod-grid">
      <article class="prod">
        <div class="img-box b1">Desk Tray 01</div>
        <div class="prod-body">
          <div class="row"><h3>Milled Desk Tray</h3><strong>$78</strong></div>
          <p class="desc">Anodized 6061 aluminum catchall with cork base.</p>
          <div class="swatches">
            <button class="swatch active" data-finish="Slate" style="background:#334155"></button>
            <button class="swatch" data-finish="Silver" style="background:#cbd5e1"></button>
          </div>
          <button class="btn-primary full add-cart" data-name="Milled Desk Tray" data-price="78">Add to Cart</button>
        </div>
      </article>
      <article class="prod">
        <div class="img-box b2">Lamp 04</div>
        <div class="prod-body">
          <div class="row"><h3>Task Halo Lamp</h3><strong>$165</strong></div>
          <p class="desc">Stepless warm-to-daylight rotary dimmer.</p>
          <div class="swatches">
            <button class="swatch active" data-finish="Matte Black" style="background:#171717"></button>
            <button class="swatch" data-finish="Cobalt" style="background:#4f46e5"></button>
          </div>
          <button class="btn-primary full add-cart" data-name="Task Halo Lamp" data-price="165">Add to Cart</button>
        </div>
      </article>
      <article class="prod">
        <div class="img-box b3">Folio 02</div>
        <div class="prod-body">
          <div class="row"><h3>Merino Laptop Sleeve</h3><strong>$92</strong></div>
          <p class="desc">3mm German wool felt with magnetic brass clasp.</p>
          <div class="swatches">
            <button class="swatch active" data-finish="Charcoal" style="background:#3f3f46"></button>
            <button class="swatch" data-finish="Sand" style="background:#d6d3d1"></button>
          </div>
          <button class="btn-primary full add-cart" data-name="Merino Laptop Sleeve" data-price="92">Add to Cart</button>
        </div>
      </article>
    </div>
  </section>

  <section id="materials" class="band">
    <div class="wrap mat-row">
      <div><strong>Recycled 6061 Alloy</strong><p>CNC-milled from 85% post-industrial aluminum.</p></div>
      <div><strong>5-Year Guarantee</strong><p>Free replacement hardware for every object.</p></div>
      <div><strong>Plastic-Free Boxes</strong><p>Ships in molded mycelium & kraft pulp.</p></div>
    </div>
  </section>

  <aside class="drawer" id="cart-drawer" hidden>
    <div class="panel">
      <div class="d-head">
        <h3>Shopping Cart</h3>
        <button id="close-cart" class="x-btn">&times;</button>
      </div>
      <div id="cart-list" class="d-list"></div>
      <div class="d-foot">
        <div class="row"><span>Subtotal</span><strong id="cart-sub">$0</strong></div>
        <button class="btn-primary full" id="checkout-btn">Express Checkout</button>
        <p id="cart-ok" class="ok" hidden>Order confirmed! Tracking number sent to your email.</p>
      </div>
    </div>
  </aside>

  <script src="./app.js" defer></script>
</body>
</html>`,
      'styles.css': `:root {
  --bg: #ffffff;
  --ink: #171717;
  --muted: #525252;
  --accent: #4f46e5;
  --line: #e5e5e5;
}
* { box-sizing: border-box; }
body { margin: 0; font-family: 'Plus Jakarta Sans', sans-serif; color: var(--ink); background: var(--bg); line-height: 1.5; }
.wrap { max-width: 1120px; margin: 0 auto; padding: 0 24px; }
.nav { border-bottom: 1px solid var(--line); position: sticky; top: 0; background: #fff; z-index: 40; }
.nav-in { display: flex; justify-content: space-between; align-items: center; height: 68px; }
.brand { font-weight: 700; letter-spacing: 0.08em; text-decoration: none; color: var(--ink); font-size: 15px; }
.links { display: flex; gap: 24px; }
.links a { color: var(--muted); text-decoration: none; font-size: 14px; font-weight: 500; }
.cart-btn { background: var(--ink); color: #fff; border: none; padding: 9px 16px; border-radius: 8px; font-weight: 600; cursor: pointer; }
.btn-primary { background: var(--accent); color: #fff; border: none; padding: 11px 20px; border-radius: 8px; font-weight: 600; cursor: pointer; }
.full { width: 100%; }
.hero { padding: 72px 0 48px; border-bottom: 1px solid var(--line); }
.hero h1 { font-size: clamp(34px, 4.5vw, 54px); max-width: 18ch; line-height: 1.06; margin: 0 0 16px; letter-spacing: -0.02em; }
.hero p { color: var(--muted); max-width: 48ch; margin-bottom: 24px; font-size: 17px; }
.section { padding: 56px 0; }
.prod-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 24px; margin-top: 24px; }
.prod { border: 1px solid var(--line); border-radius: 12px; overflow: hidden; }
.img-box { height: 210px; display: flex; align-items: center; justify-content: center; font-weight: 700; color: #fff; font-size: 20px; }
.b1 { background: linear-gradient(135deg, #334155, #0f172a); }
.b2 { background: linear-gradient(135deg, #312e81, #4f46e5); }
.b3 { background: linear-gradient(135deg, #52525b, #27272a); }
.prod-body { padding: 18px; }
.row { display: flex; justify-content: space-between; align-items: center; }
.row h3 { margin: 0; font-size: 17px; }
.desc { color: var(--muted); font-size: 13px; margin: 6px 0 14px; }
.swatches { display: flex; gap: 8px; margin-bottom: 14px; }
.swatch { width: 20px; height: 20px; border-radius: 50%; border: 2px solid transparent; cursor: pointer; }
.swatch.active { outline: 2px solid var(--accent); outline-offset: 2px; }
.band { background: #fafafa; border-top: 1px solid var(--line); padding: 48px 0; }
.mat-row { display: grid; grid-template-columns: repeat(3, 1fr); gap: 24px; }
.mat-row p { color: var(--muted); font-size: 14px; margin: 4px 0 0; }
.drawer { position: fixed; inset: 0; background: rgba(0,0,0,0.5); display: flex; justify-content: flex-end; z-index: 90; }
.drawer[hidden] { display: none; }
.panel { width: 360px; max-width: 100%; background: #fff; height: 100%; padding: 24px; display: flex; flex-direction: column; justify-content: space-between; }
.d-head { display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid var(--line); padding-bottom: 12px; }
.x-btn { border: none; background: none; font-size: 24px; cursor: pointer; }
.d-list { flex: 1; overflow-y: auto; padding: 16px 0; display: grid; gap: 12px; align-content: start; }
.cart-item { display: flex; justify-content: space-between; border-bottom: 1px solid var(--line); padding-bottom: 10px; font-size: 14px; }
.d-foot { border-top: 1px solid var(--line); padding-top: 14px; display: grid; gap: 12px; }
.ok { background: #ecfdf5; color: #065f46; padding: 10px; border-radius: 8px; font-size: 13px; font-weight: 600; margin: 0; }
@media (max-width: 800px) {
  .prod-grid, .mat-row { grid-template-columns: 1fr; }
  .links { display: none; }
}`,
      'app.js': `document.addEventListener('DOMContentLoaded', () => {
  const cart = [];
  const drawer = document.getElementById('cart-drawer');
  const list = document.getElementById('cart-list');
  const count = document.getElementById('cart-count');
  const sub = document.getElementById('cart-sub');
  const ok = document.getElementById('cart-ok');

  document.querySelectorAll('.swatches').forEach((group) => {
    group.querySelectorAll('.swatch').forEach((sw) => {
      sw.addEventListener('click', () => {
        group.querySelectorAll('.swatch').forEach((s) => s.classList.remove('active'));
        sw.classList.add('active');
      });
    });
  });

  function renderCart() {
    count.textContent = String(cart.reduce((s, i) => s + i.qty, 0));
    if (cart.length === 0) {
      list.innerHTML = '<p style="color:#525252;font-size:14px;">Your cart is empty.</p>';
      sub.textContent = '$0';
      return;
    }
    let total = 0;
    list.innerHTML = cart.map((item, idx) => {
      total += item.price * item.qty;
      return '<div class="cart-item"><div><strong>' + item.name + '</strong><br><small>' + item.finish + ' × ' + item.qty + '</small></div><div>$' + (item.price * item.qty) + ' <button data-idx="' + idx + '" style="border:none;background:none;color:#4f46e5;cursor:pointer;">Remove</button></div></div>';
    }).join('');
    sub.textContent = '$' + total;
    list.querySelectorAll('[data-idx]').forEach((b) => {
      b.addEventListener('click', () => {
        cart.splice(Number(b.dataset.idx), 1);
        renderCart();
      });
    });
  }

  document.querySelectorAll('.add-cart').forEach((btn) => {
    btn.addEventListener('click', () => {
      const card = btn.closest('.prod');
      const activeSw = card.querySelector('.swatch.active');
      const finish = activeSw ? activeSw.dataset.finish : 'Standard';
      const name = btn.dataset.name;
      const price = Number(btn.dataset.price);
      const found = cart.find((i) => i.name === name && i.finish === finish);
      if (found) found.qty += 1;
      else cart.push({ name, finish, price, qty: 1 });
      ok.hidden = true;
      renderCart();
      drawer.hidden = false;
    });
  });

  document.getElementById('open-cart')?.addEventListener('click', () => { renderCart(); drawer.hidden = false; });
  document.getElementById('close-cart')?.addEventListener('click', () => { drawer.hidden = true; });
  document.getElementById('checkout-btn')?.addEventListener('click', () => {
    if (cart.length === 0) return;
    cart.length = 0;
    renderCart();
    ok.hidden = false;
  });
});`
    }
  },

  {
    id: 'legal-mercer',
    slug: 'mercer-holt-advisory',
    name: 'Mercer & Holt LLP',
    category: 'Legal & Consulting',
    price: 1,
    tagline: 'Authoritative corporate law & advisory firm with practice switcher & consultation intake.',
    features: ['Interactive practice area tabs', 'Case outcome metrics', 'Confidential consultation modal', 'Editorial serif authority'],
    palette: ['#0F172A', '#B45309', '#F8FAFC'],
    files: {
      'index.html': `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Mercer & Holt LLP — Corporate & IP Counsel</title>
  <link href="https://fonts.googleapis.com/css2?family=Newsreader:wght@600;700&family=Plus+Jakarta+Sans:wght@400;500;600&display=swap" rel="stylesheet" />
  <link rel="stylesheet" href="./styles.css" />
</head>
<body>
  <header class="nav">
    <div class="wrap nav-in">
      <a href="#" class="brand">Mercer & Holt LLP</a>
      <nav class="links">
        <a href="#practices">Practice Areas</a>
        <a href="#results">Track Record</a>
      </nav>
      <button class="btn-primary cta-btn" id="open-consult">Schedule Consultation</button>
    </div>
  </header>

  <section class="hero wrap">
    <h1>Decisive legal counsel for founders, funds, and intellectual property.</h1>
    <p>Advising technology companies on M&A, cross-border commercial contracts, and patent defense since 2008.</p>
    <button class="btn-primary cta-btn" id="hero-consult">Request Confidential Call</button>
  </section>

  <section id="practices" class="wrap section">
    <h2>Core Practice Areas</h2>
    <div class="practice-layout">
      <div class="p-tabs">
        <button class="p-tab active" data-area="ma">Mergers & Acquisitions</button>
        <button class="p-tab" data-area="ip">Intellectual Property</button>
        <button class="p-tab" data-area="fund">Venture & Fund Formation</button>
      </div>
      <div class="p-detail">
        <h3 id="area-title">Mergers & Acquisitions</h3>
        <p id="area-copy">End-to-end buy-side and sell-side structuring, due diligence rooms, and post-merger integration governance for mid-market transactions.</p>
        <button class="btn-outline" id="area-cta">Speak with an M&A Partner</button>
      </div>
    </div>
  </section>

  <section id="results" class="band">
    <div class="wrap metrics">
      <div><strong>$4.8B+</strong><span>Closed transaction value</span></div>
      <div><strong>94%</strong><span>Disputes resolved pre-trial</span></div>
      <div><strong>180+</strong><span>Registered global patents</span></div>
    </div>
  </section>

  <div class="modal" id="consult-modal" hidden>
    <div class="modal-card">
      <button id="close-consult" class="close">&times;</button>
      <h3>Confidential Intake</h3>
      <form id="consult-form">
        <input type="text" placeholder="Full name" required />
        <input type="email" placeholder="Corporate email" required />
        <select><option>M&A Advisory</option><option>IP Protection</option><option>Venture Financing</option></select>
        <button type="submit" class="btn-primary full">Submit Inquiry</button>
      </form>
      <p id="consult-ok" class="ok" hidden>Inquiry logged. Conflict check completes within 4 business hours.</p>
    </div>
  </div>

  <script src="./app.js" defer></script>
</body>
</html>`,
      'styles.css': `:root {
  --bg: #f8fafc;
  --ink: #0f172a;
  --muted: #475569;
  --accent: #92400e;
  --line: #cbd5e1;
}
* { box-sizing: border-box; }
body { margin: 0; font-family: 'Plus Jakarta Sans', sans-serif; background: var(--bg); color: var(--ink); line-height: 1.6; }
h1, h2, h3 { font-family: 'Newsreader', serif; margin: 0 0 10px; }
.wrap { max-width: 1060px; margin: 0 auto; padding: 0 24px; }
.nav { background: #fff; border-bottom: 1px solid var(--line); }
.nav-in { display: flex; justify-content: space-between; align-items: center; height: 72px; }
.brand { font-family: 'Newsreader', serif; font-weight: 700; font-size: 22px; color: var(--ink); text-decoration: none; }
.links { display: flex; gap: 24px; }
.links a { color: var(--muted); text-decoration: none; font-size: 14px; font-weight: 600; }
.btn-primary { background: var(--ink); color: #fff; border: none; padding: 11px 20px; border-radius: 6px; font-weight: 600; cursor: pointer; }
.btn-outline { background: transparent; border: 1px solid var(--ink); color: var(--ink); padding: 10px 18px; border-radius: 6px; font-weight: 600; cursor: pointer; }
.full { width: 100%; }
.hero { padding: 72px 0 56px; border-bottom: 1px solid var(--line); }
.hero h1 { font-size: clamp(36px, 4.5vw, 54px); line-height: 1.08; max-width: 19ch; }
.hero p { color: var(--muted); max-width: 54ch; font-size: 18px; margin-bottom: 24px; }
.section { padding: 60px 0; }
.practice-layout { display: grid; grid-template-columns: 280px 1fr; gap: 24px; margin-top: 24px; }
.p-tabs { display: grid; gap: 10px; align-content: start; }
.p-tab { text-align: left; padding: 14px 16px; background: #fff; border: 1px solid var(--line); border-radius: 8px; font-weight: 600; cursor: pointer; }
.p-tab.active { background: var(--ink); color: #fff; border-color: var(--ink); }
.p-detail { background: #fff; border: 1px solid var(--line); border-radius: 12px; padding: 28px; }
.p-detail p { color: var(--muted); margin-bottom: 20px; }
.band { background: #0f172a; color: #fff; padding: 56px 0; }
.metrics { display: grid; grid-template-columns: repeat(3, 1fr); gap: 24px; text-align: center; }
.metrics strong { display: block; font-family: 'Newsreader', serif; font-size: 42px; color: #fbbf24; }
.metrics span { color: #cbd5e1; font-size: 14px; }
.modal { position: fixed; inset: 0; background: rgba(15,23,42,0.65); display: flex; align-items: center; justify-content: center; padding: 20px; z-index: 90; }
.modal[hidden] { display: none; }
.modal-card { background: #fff; border-radius: 10px; padding: 28px; max-width: 400px; width: 100%; position: relative; }
.close { position: absolute; right: 14px; top: 10px; border: none; background: none; font-size: 24px; cursor: pointer; }
#consult-form { display: grid; gap: 12px; margin-top: 16px; }
#consult-form input, #consult-form select { padding: 11px; border: 1px solid var(--line); border-radius: 6px; }
.ok { margin-top: 12px; background: #ecfdf5; color: #065f46; padding: 10px; border-radius: 6px; font-size: 13px; font-weight: 600; }
@media (max-width: 780px) {
  .practice-layout, .metrics { grid-template-columns: 1fr; }
  .links { display: none; }
}`,
      'app.js': `document.addEventListener('DOMContentLoaded', () => {
  const areas = {
    ma: { title: 'Mergers & Acquisitions', copy: 'End-to-end buy-side and sell-side structuring, due diligence rooms, and post-merger integration governance for mid-market transactions.', cta: 'Speak with an M&A Partner' },
    ip: { title: 'Intellectual Property', copy: 'Global patent prosecution, trademark portfolio defense, and software licensing strategy for high-growth R&D teams.', cta: 'Speak with an IP Partner' },
    fund: { title: 'Venture & Fund Formation', copy: 'SAFE notes, priced equity rounds, LP agreements, and Delaware C-Corp governance from formation to exit.', cta: 'Speak with a Venture Partner' }
  };

  document.querySelectorAll('.p-tab').forEach((tab) => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.p-tab').forEach((t) => t.classList.remove('active'));
      tab.classList.add('active');
      const d = areas[tab.dataset.area];
      document.getElementById('area-title').textContent = d.title;
      document.getElementById('area-copy').textContent = d.copy;
      document.getElementById('area-cta').textContent = d.cta;
    });
  });

  const modal = document.getElementById('consult-modal');
  const ok = document.getElementById('consult-ok');
  ['open-consult', 'hero-consult', 'area-cta'].forEach((id) => {
    document.getElementById(id)?.addEventListener('click', () => {
      ok.hidden = true;
      modal.hidden = false;
    });
  });
  document.getElementById('close-consult')?.addEventListener('click', () => { modal.hidden = true; });
  document.getElementById('consult-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    ok.hidden = false;
  });
});`
    }
  },

  {
    id: 'home-craftbuild',
    slug: 'craftbuild-renovations',
    name: 'CraftBuild Remodeling',
    category: 'Home Services & Architecture',
    price: 2,
    tagline: 'Trusted local contractor site with instant room quote calculator & ZIP coverage checker.',
    features: ['Instant remodel cost estimator', 'Service ZIP code checker', 'Project showcase cards', 'Callback request form'],
    palette: ['#1E293B', '#D97706', '#FFFBEB'],
    files: {
      'index.html': `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>CraftBuild — Custom Kitchen & Home Remodeling</title>
  <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet" />
  <link rel="stylesheet" href="./styles.css" />
</head>
<body>
  <header class="nav">
    <div class="wrap nav-in">
      <a href="#" class="brand">CraftBuild</a>
      <div class="zip-check">
        <input type="text" id="zip-input" maxlength="5" placeholder="Enter ZIP (e.g. 98101)" />
        <button id="zip-btn">Check Area</button>
      </div>
      <button class="btn-primary cta-btn" id="open-quote">Get Free Estimate</button>
    </div>
  </header>
  <div id="zip-banner" class="zip-banner" hidden></div>

  <section class="hero wrap">
    <h1>Architectural kitchens, baths, and ADUs delivered on schedule.</h1>
    <p>Licensed general contractors with fixed-price milestones and a 5-year workmanship warranty.</p>
    <button class="btn-primary cta-btn" onclick="document.getElementById('calculator').scrollIntoView({behavior:'smooth'})">Estimate Your Remodel</button>
  </section>

  <section id="calculator" class="wrap section">
    <div class="calc-panel">
      <div>
        <h2>Instant Remodel Estimator</h2>
        <p>Choose your project type and finish level for a realistic budget range.</p>
        <div class="field">
          <label>Project Type</label>
          <select id="proj-type">
            <option value="32000">Full Kitchen Remodel</option>
            <option value="18000">Primary Bathroom Suite</option>
            <option value="95000">Backyard ADU Studio</option>
          </select>
        </div>
        <div class="field">
          <label>Square Footage: <strong id="sqft-val">220 sq ft</strong></label>
          <input type="range" id="sqft-range" min="80" max="800" step="20" value="220" />
        </div>
      </div>
      <div class="est-box">
        <span>Estimated Budget Range</span>
        <strong id="budget-range">$38,600 – $46,300</strong>
        <button class="btn-primary full" id="lock-quote">Book On-Site Walkthrough</button>
      </div>
    </div>
  </section>

  <div class="modal" id="quote-modal" hidden>
    <div class="modal-card">
      <button id="close-quote" class="close">&times;</button>
      <h3>Schedule On-Site Walkthrough</h3>
      <form id="quote-form">
        <input type="text" placeholder="Your name" required />
        <input type="tel" placeholder="Phone number" required />
        <button type="submit" class="btn-primary full">Request Walkthrough</button>
      </form>
      <p id="quote-ok" class="ok" hidden>Scheduled! Our project manager will call today to confirm your time window.</p>
    </div>
  </div>

  <script src="./app.js" defer></script>
</body>
</html>`,
      'styles.css': `:root {
  --bg: #ffffff;
  --ink: #1e293b;
  --muted: #475569;
  --accent: #d97706;
  --line: #e2e8f0;
}
* { box-sizing: border-box; }
body { margin: 0; font-family: 'Plus Jakarta Sans', sans-serif; color: var(--ink); background: var(--bg); line-height: 1.6; }
.wrap { max-width: 1060px; margin: 0 auto; padding: 0 24px; }
.nav { border-bottom: 1px solid var(--line); background: #fff; position: sticky; top: 0; z-index: 40; }
.nav-in { display: flex; justify-content: space-between; align-items: center; height: 70px; gap: 14px; }
.brand { font-weight: 800; font-size: 21px; color: var(--ink); text-decoration: none; }
.zip-check { display: flex; gap: 6px; }
.zip-check input { padding: 8px 10px; border: 1px solid var(--line); border-radius: 6px; width: 170px; }
.zip-check button { background: #f1f5f9; color: #0f172a; border: 1px solid var(--line); padding: 8px 12px; border-radius: 6px; font-weight: 600; cursor: pointer; }
.zip-banner { background: #fffbeb; border-bottom: 1px solid #fde68a; text-align: center; padding: 8px; font-size: 13px; font-weight: 600; color: #92400e; }
.btn-primary { background: var(--accent); color: #fff; border: none; padding: 11px 20px; border-radius: 8px; font-weight: 700; cursor: pointer; }
.full { width: 100%; }
.hero { padding: 68px 0 48px; }
.hero h1 { font-size: clamp(34px, 4.5vw, 52px); line-height: 1.08; max-width: 18ch; margin: 0 0 14px; }
.hero p { color: var(--muted); max-width: 52ch; font-size: 17px; margin-bottom: 24px; }
.section { padding: 48px 0 72px; }
.calc-panel { background: #f8fafc; border: 1px solid var(--line); border-radius: 18px; padding: 36px; display: grid; grid-template-columns: 1.2fr 0.8fr; gap: 32px; align-items: center; }
.field { margin-top: 18px; display: grid; gap: 6px; }
.field select { padding: 11px; border: 1px solid var(--line); border-radius: 8px; background: #fff; }
.est-box { background: #1e293b; color: #fff; padding: 28px; border-radius: 14px; text-align: center; }
.est-box strong { display: block; font-size: 28px; margin: 10px 0 20px; color: #fbbf24; }
.modal { position: fixed; inset: 0; background: rgba(0,0,0,0.55); display: flex; align-items: center; justify-content: center; padding: 20px; z-index: 90; }
.modal[hidden] { display: none; }
.modal-card { background: #fff; border-radius: 12px; padding: 28px; max-width: 380px; width: 100%; position: relative; }
.close { position: absolute; right: 14px; top: 10px; border: none; background: none; font-size: 24px; cursor: pointer; }
#quote-form { display: grid; gap: 12px; margin-top: 16px; }
#quote-form input { padding: 11px; border: 1px solid var(--line); border-radius: 8px; }
.ok { margin-top: 12px; background: #ecfdf5; color: #065f46; padding: 10px; border-radius: 8px; font-size: 13px; font-weight: 600; }
@media (max-width: 780px) {
  .calc-panel { grid-template-columns: 1fr; }
  .zip-check { display: none; }
}`,
      'app.js': `document.addEventListener('DOMContentLoaded', () => {
  document.getElementById('zip-btn')?.addEventListener('click', () => {
    const zip = document.getElementById('zip-input').value.trim();
    const banner = document.getElementById('zip-banner');
    if (zip.length < 5) {
      banner.textContent = 'Please enter a valid 5-digit ZIP code.';
    } else {
      banner.textContent = 'Great news! CraftBuild crews are actively serving ZIP ' + zip + ' with next-week walkthrough slots.';
    }
    banner.hidden = false;
  });

  const projType = document.getElementById('proj-type');
  const sqftRange = document.getElementById('sqft-range');
  function updateBudget() {
    const base = Number(projType.value);
    const sqft = Number(sqftRange.value);
    document.getElementById('sqft-val').textContent = sqft + ' sq ft';
    const low = Math.round(base + sqft * 30);
    const high = Math.round(low * 1.2);
    document.getElementById('budget-range').textContent = '$' + low.toLocaleString() + ' – $' + high.toLocaleString();
  }
  projType?.addEventListener('change', updateBudget);
  sqftRange?.addEventListener('input', updateBudget);

  const modal = document.getElementById('quote-modal');
  const ok = document.getElementById('quote-ok');
  ['open-quote', 'lock-quote'].forEach((id) => {
    document.getElementById(id)?.addEventListener('click', () => {
      ok.hidden = true;
      modal.hidden = false;
    });
  });
  document.getElementById('close-quote')?.addEventListener('click', () => { modal.hidden = true; });
  document.getElementById('quote-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    ok.hidden = false;
  });
});`
    }
  },

  {
    id: 'event-summit26',
    slug: 'summit26-conference',
    name: 'Summit26 Tech Event',
    category: 'Events & Conferences',
    price: 1,
    tagline: 'Bold conference & speaker hub with track schedule tabs, speaker modal & ticket registration.',
    features: ['Track schedule tabs', 'Speaker bio modal', 'Ticket tier selector', 'Instant pass registration'],
    palette: ['#090D16', '#06B6D4', '#ECFEFF'],
    files: {
      'index.html': `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Summit26 — Product & AI Systems Conference</title>
  <link href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@500;600;700&family=Plus+Jakarta+Sans:wght@400;500;600&display=swap" rel="stylesheet" />
  <link rel="stylesheet" href="./styles.css" />
</head>
<body>
  <header class="nav">
    <div class="wrap nav-in">
      <a href="#" class="brand">SUMMIT26</a>
      <nav class="links">
        <a href="#speakers">Speakers</a>
        <a href="#agenda">Agenda</a>
      </nav>
      <button class="btn-primary cta-btn" id="open-ticket">Get Tickets</button>
    </div>
  </header>

  <section class="hero wrap">
    <span class="pill">Oct 14–15 · San Francisco & Livestream</span>
    <h1>Two days on production AI, interfaces, and resilient infrastructure.</h1>
    <p>Join 1,800 engineers, founders, and design leaders for practical talks with zero vendor fluff.</p>
    <button class="btn-primary cta-btn" id="hero-ticket">Reserve Early-Bird Pass ($299)</button>
  </section>

  <section id="speakers" class="wrap section">
    <h2>Featured Speakers</h2>
    <div class="sp-grid">
      <article class="sp-card" data-bio="Nadia leads distributed inference architecture serving 40M daily requests.">
        <h3>Nadia Chen</h3><span>VP Engineering, VectorGrid</span>
        <button class="bio-btn">Read Talk Abstract</button>
      </article>
      <article class="sp-card" data-bio="Tomasz designs collaborative canvas systems and local-first sync engines.">
        <h3>Tomasz Kowalski</h3><span>Staff Designer, SlateLab</span>
        <button class="bio-btn">Read Talk Abstract</button>
      </article>
      <article class="sp-card" data-bio="Priya builds open-source observability pipelines for autonomous agents.">
        <h3>Priya Nair</h3><span>Founder, TraceCore</span>
        <button class="bio-btn">Read Talk Abstract</button>
      </article>
    </div>
  </section>

  <section id="agenda" class="wrap section">
    <div class="bar">
      <h2>Program Schedule</h2>
      <div class="tabs">
        <button class="t-btn active" data-track="day1">Day 1 · Systems</button>
        <button class="t-btn" data-track="day2">Day 2 · Interfaces</button>
      </div>
    </div>
    <div class="agenda-box" id="agenda-box">
      <div class="slot"><strong>09:30 AM</strong><span>Keynote: Latency Budgets in Agentic Apps</span></div>
      <div class="slot"><strong>11:00 AM</strong><span>Zero-Downtime Postgres Partitioning</span></div>
      <div class="slot"><strong>02:30 PM</strong><span>Evaluating Multimodal Models in CI</span></div>
    </div>
  </section>

  <div class="modal" id="ticket-modal" hidden>
    <div class="modal-card">
      <button id="close-modal" class="close">&times;</button>
      <h3 id="modal-title">Reserve Your Summit26 Pass</h3>
      <p id="modal-desc" hidden></p>
      <form id="ticket-form">
        <input type="text" placeholder="Attendee name" required />
        <input type="email" placeholder="Work email" required />
        <select><option>Early-Bird In-Person ($299)</option><option>Livestream Pass ($49)</option></select>
        <button type="submit" class="btn-primary full">Complete Registration</button>
      </form>
      <p id="ticket-ok" class="ok" hidden>Badge reserved! Calendar invite & QR pass sent to your inbox.</p>
    </div>
  </div>

  <script src="./app.js" defer></script>
</body>
</html>`,
      'styles.css': `:root {
  --bg: #090d16;
  --card: #111827;
  --ink: #f8fafc;
  --muted: #94a3b8;
  --accent: #06b6d4;
  --line: #1f2937;
}
* { box-sizing: border-box; }
body { margin: 0; font-family: 'Plus Jakarta Sans', sans-serif; background: var(--bg); color: var(--ink); line-height: 1.6; }
h1, h2, h3 { font-family: 'Space Grotesk', sans-serif; margin: 0 0 8px; }
.wrap { max-width: 1080px; margin: 0 auto; padding: 0 24px; }
.nav { border-bottom: 1px solid var(--line); background: rgba(9,13,22,0.92); position: sticky; top: 0; z-index: 40; }
.nav-in { display: flex; justify-content: space-between; align-items: center; height: 70px; }
.brand { font-family: 'Space Grotesk', sans-serif; font-weight: 700; letter-spacing: 0.06em; text-decoration: none; color: #fff; }
.links { display: flex; gap: 24px; }
.links a { color: var(--muted); text-decoration: none; font-size: 14px; font-weight: 600; }
.btn-primary { background: var(--accent); color: #090d16; border: none; padding: 11px 20px; border-radius: 8px; font-weight: 700; cursor: pointer; }
.full { width: 100%; }
.hero { padding: 72px 0 48px; }
.pill { display: inline-block; background: rgba(6,182,212,0.14); color: var(--accent); padding: 6px 12px; border-radius: 999px; font-size: 12px; font-weight: 700; margin-bottom: 14px; }
.hero h1 { font-size: clamp(34px, 4.5vw, 54px); line-height: 1.06; max-width: 19ch; }
.hero p { color: var(--muted); max-width: 52ch; font-size: 18px; margin-bottom: 24px; }
.section { padding: 48px 0; }
.sp-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 20px; margin-top: 20px; }
.sp-card { background: var(--card); border: 1px solid var(--line); border-radius: 14px; padding: 24px; }
.sp-card span { display: block; color: var(--muted); font-size: 13px; margin-bottom: 16px; }
.bio-btn { background: transparent; border: 1px solid #334155; color: #fff; padding: 8px 14px; border-radius: 8px; cursor: pointer; font-weight: 600; }
.bar { display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; flex-wrap: wrap; gap: 12px; }
.tabs { display: flex; gap: 8px; }
.t-btn { background: var(--card); color: var(--muted); border: 1px solid var(--line); padding: 8px 16px; border-radius: 999px; cursor: pointer; font-weight: 600; }
.t-btn.active { background: var(--accent); color: #090d16; border-color: var(--accent); }
.agenda-box { display: grid; gap: 12px; }
.slot { background: var(--card); border: 1px solid var(--line); padding: 16px 20px; border-radius: 10px; display: flex; gap: 24px; align-items: center; }
.slot strong { color: var(--accent); min-width: 90px; }
.modal { position: fixed; inset: 0; background: rgba(0,0,0,0.7); display: flex; align-items: center; justify-content: center; padding: 20px; z-index: 90; }
.modal[hidden] { display: none; }
.modal-card { background: #111827; border: 1px solid var(--line); border-radius: 14px; padding: 28px; max-width: 400px; width: 100%; position: relative; }
.close { position: absolute; right: 14px; top: 10px; border: none; background: none; color: #fff; font-size: 24px; cursor: pointer; }
#ticket-form { display: grid; gap: 12px; margin-top: 16px; }
#ticket-form input, #ticket-form select { padding: 11px; border-radius: 8px; border: 1px solid #334155; background: #090d16; color: #fff; }
.ok { margin-top: 12px; background: #064e3b; color: #a7f3d0; padding: 10px; border-radius: 8px; font-size: 13px; font-weight: 600; }
@media (max-width: 780px) {
  .sp-grid { grid-template-columns: 1fr; }
  .links { display: none; }
}`,
      'app.js': `document.addEventListener('DOMContentLoaded', () => {
  const tracks = {
    day1: [
      ['09:30 AM', 'Keynote: Latency Budgets in Agentic Apps'],
      ['11:00 AM', 'Zero-Downtime Postgres Partitioning'],
      ['02:30 PM', 'Evaluating Multimodal Models in CI']
    ],
    day2: [
      ['10:00 AM', 'Designing Adaptive Spatial Interfaces'],
      ['01:00 PM', 'Local-First CRDT Sync Patterns'],
      ['03:30 PM', 'Accessible Motion Without Jank']
    ]
  };

  document.querySelectorAll('.t-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.t-btn').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      const items = tracks[btn.dataset.track] || [];
      document.getElementById('agenda-box').innerHTML = items
        .map(([time, title]) => '<div class="slot"><strong>' + time + '</strong><span>' + title + '</span></div>')
        .join('');
    });
  });

  const modal = document.getElementById('ticket-modal');
  const title = document.getElementById('modal-title');
  const desc = document.getElementById('modal-desc');
  const form = document.getElementById('ticket-form');
  const ok = document.getElementById('ticket-ok');

  ['open-ticket', 'hero-ticket'].forEach((id) => {
    document.getElementById(id)?.addEventListener('click', () => {
      title.textContent = 'Reserve Your Summit26 Pass';
      desc.hidden = true;
      form.hidden = false;
      ok.hidden = true;
      modal.hidden = false;
    });
  });

  document.querySelectorAll('.bio-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const card = btn.closest('.sp-card');
      title.textContent = card.querySelector('h3').textContent;
      desc.textContent = card.dataset.bio;
      desc.hidden = false;
      form.hidden = true;
      ok.hidden = true;
      modal.hidden = false;
    });
  });

  document.getElementById('close-modal')?.addEventListener('click', () => { modal.hidden = true; });
  form?.addEventListener('submit', (e) => {
    e.preventDefault();
    ok.hidden = false;
  });
});`
    }
  },

  {
    id: 'salon-lumen',
    slug: 'lumen-beauty-spa',
    name: 'Lumen Botanical Spa',
    category: 'Beauty & Salon',
    price: 2,
    tagline: 'Serene salon & wellness storefront with treatment filter, pricing & appointment booking.',
    features: ['Service category switcher', 'Treatment duration & pricing', 'Appointment booking modal', 'Gift card inquiry'],
    palette: ['#292524', '#15803D', '#F7F5F0'],
    files: {
      'index.html': `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Lumen Botanical Spa — Holistic Skin & Hair Studio</title>
  <link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@600;700&family=Plus+Jakarta+Sans:wght@400;500;600&display=swap" rel="stylesheet" />
  <link rel="stylesheet" href="./styles.css" />
</head>
<body>
  <header class="nav">
    <div class="wrap nav-in">
      <a href="#" class="brand">Lumen Spa</a>
      <button class="btn-primary cta-btn" id="open-book">Book Treatment</button>
    </div>
  </header>
  <section class="hero wrap">
    <h1>Restorative facials and botanical rituals tailored to your skin.</h1>
    <p>Quiet private suites, cold-pressed plant actives, and holistic estheticians in the heart of Seattle.</p>
    <button class="btn-primary cta-btn" id="hero-book">Reserve a Suite</button>
  </section>
  <section class="wrap section">
    <div class="head-bar">
      <h2>Treatment Menu</h2>
      <div class="pills">
        <button class="pill active" data-svc="all">All</button>
        <button class="pill" data-svc="facial">Facials</button>
        <button class="pill" data-svc="body">Body</button>
      </div>
    </div>
    <div class="svc-grid">
      <article class="svc" data-svc="facial"><h3>Sculpting Gua Sha Facial</h3><p>60 min · Lymphatic contour & LED therapy</p><strong>$145</strong></article>
      <article class="svc" data-svc="body"><h3>Hinoki Cedar Body Ritual</h3><p>75 min · Warm oil massage & herbal wrap</p><strong>$175</strong></article>
      <article class="svc" data-svc="facial"><h3>Barrier Renewal Peel</h3><p>45 min · Gentle enzyme resurfacing</p><strong>$120</strong></article>
    </div>
  </section>
  <div class="modal" id="book-modal" hidden>
    <div class="modal-card">
      <button id="close-book" class="close">&times;</button>
      <h3>Book Your Treatment</h3>
      <form id="book-form">
        <input type="text" placeholder="Full name" required />
        <input type="email" placeholder="Email address" required />
        <select><option>Sculpting Gua Sha Facial ($145)</option><option>Hinoki Cedar Body Ritual ($175)</option></select>
        <button type="submit" class="btn-primary full">Confirm Booking</button>
      </form>
      <p id="book-ok" class="ok" hidden>Suite reserved! Check your email for arrival notes.</p>
    </div>
  </div>
  <script src="./app.js" defer></script>
</body>
</html>`,
      'styles.css': `:root { --bg: #f7f5f0; --ink: #292524; --muted: #57534e; --accent: #15803d; --line: #e7e5e4; }
* { box-sizing: border-box; }
body { margin: 0; font-family: 'Plus Jakarta Sans', sans-serif; background: var(--bg); color: var(--ink); line-height: 1.6; }
h1, h2, h3 { font-family: 'Cormorant Garamond', serif; margin: 0 0 8px; }
.wrap { max-width: 1020px; margin: 0 auto; padding: 0 24px; }
.nav { border-bottom: 1px solid var(--line); }
.nav-in { display: flex; justify-content: space-between; align-items: center; height: 70px; }
.brand { font-family: 'Cormorant Garamond', serif; font-size: 24px; font-weight: 700; text-decoration: none; color: var(--ink); }
.btn-primary { background: var(--accent); color: #fff; border: none; padding: 10px 18px; border-radius: 999px; font-weight: 600; cursor: pointer; }
.full { width: 100%; }
.hero { padding: 68px 0 48px; }
.hero h1 { font-size: clamp(36px, 4.5vw, 54px); line-height: 1.06; max-width: 17ch; }
.hero p { color: var(--muted); max-width: 48ch; margin-bottom: 24px; }
.section { padding: 48px 0 72px; }
.head-bar { display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; }
.pills { display: flex; gap: 8px; }
.pill { background: #fff; border: 1px solid var(--line); padding: 7px 14px; border-radius: 999px; cursor: pointer; font-weight: 600; }
.pill.active { background: var(--ink); color: #fff; }
.svc-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 18px; }
.svc { background: #fff; border: 1px solid var(--line); border-radius: 14px; padding: 24px; }
.svc p { color: var(--muted); font-size: 13px; margin-bottom: 16px; }
.modal { position: fixed; inset: 0; background: rgba(0,0,0,0.55); display: flex; align-items: center; justify-content: center; padding: 20px; z-index: 90; }
.modal[hidden] { display: none; }
.modal-card { background: #fff; border-radius: 16px; padding: 28px; max-width: 380px; width: 100%; position: relative; }
.close { position: absolute; right: 14px; top: 10px; border: none; background: none; font-size: 24px; cursor: pointer; }
#book-form { display: grid; gap: 12px; margin-top: 16px; }
#book-form input, #book-form select { padding: 10px; border: 1px solid var(--line); border-radius: 8px; }
.ok { margin-top: 12px; background: #ecfdf5; color: #065f46; padding: 10px; border-radius: 8px; font-size: 13px; font-weight: 600; }
@media (max-width: 760px) { .svc-grid { grid-template-columns: 1fr; } }`,
      'app.js': `document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('.pill').forEach((p) => {
    p.addEventListener('click', () => {
      document.querySelectorAll('.pill').forEach((x) => x.classList.remove('active'));
      p.classList.add('active');
      const svc = p.dataset.svc;
      document.querySelectorAll('.svc').forEach((card) => {
        card.style.display = (svc === 'all' || card.dataset.svc === svc) ? 'block' : 'none';
      });
    });
  });
  const modal = document.getElementById('book-modal');
  const ok = document.getElementById('book-ok');
  ['open-book', 'hero-book'].forEach((id) => {
    document.getElementById(id)?.addEventListener('click', () => { ok.hidden = true; modal.hidden = false; });
  });
  document.getElementById('close-book')?.addEventListener('click', () => { modal.hidden = true; });
  document.getElementById('book-form')?.addEventListener('submit', (e) => { e.preventDefault(); ok.hidden = false; });
});`
    }
  },

  {
    id: 'education-northstar',
    slug: 'northstar-academy',
    name: 'Northstar Cohort Academy',
    category: 'Education & Courses',
    price: 1,
    tagline: 'Online learning & cohort bootcamp page with syllabus accordion & enrollment modal.',
    features: ['Expandable curriculum modules', 'Cohort seat counter', 'Tuition payment toggle', 'Enrollment application modal'],
    palette: ['#1E1B4B', '#7C3AED', '#F5F3FF'],
    files: {
      'index.html': `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Northstar Academy — Applied Product Engineering</title>
  <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet" />
  <link rel="stylesheet" href="./styles.css" />
</head>
<body>
  <header class="nav">
    <div class="wrap nav-in">
      <a href="#" class="brand">Northstar Academy</a>
      <button class="btn-primary cta-btn" id="open-apply">Apply for Fall Cohort</button>
    </div>
  </header>
  <section class="hero wrap">
    <span class="pill">6 Weeks Live · 12 Seats Remaining</span>
    <h1>Ship full-stack AI applications with senior engineering mentors.</h1>
    <p>Live architecture reviews, weekly production deployments, and lifetime alumni community access.</p>
    <button class="btn-primary cta-btn" id="hero-apply">Reserve Your Seat</button>
  </section>
  <section class="wrap section">
    <h2>Interactive Syllabus</h2>
    <div class="modules">
      <div class="mod"><button class="mod-btn">Week 1–2: System Design & API Orchestration <span>+</span></button><div class="mod-body" hidden>Build resilient streaming backends, rate limiters, and multi-provider adapters.</div></div>
      <div class="mod"><button class="mod-btn">Week 3–4: Interactive UI & State Architecture <span>+</span></button><div class="mod-body" hidden>Master optimistic updates, undo/redo stacks, and accessible design systems.</div></div>
      <div class="mod"><button class="mod-btn">Week 5–6: Capstone Launch & Demo Day <span>+</span></button><div class="mod-body" hidden>Ship your production web product to 30+ hiring partners and founders.</div></div>
    </div>
  </section>
  <div class="modal" id="apply-modal" hidden>
    <div class="modal-card">
      <button id="close-apply" class="close">&times;</button>
      <h3>Cohort Application</h3>
      <form id="apply-form">
        <input type="text" placeholder="Full name" required />
        <input type="email" placeholder="Email address" required />
        <button type="submit" class="btn-primary full">Submit Application</button>
      </form>
      <p id="apply-ok" class="ok" hidden>Application submitted! Admissions will email your interview link within 24 hours.</p>
    </div>
  </div>
  <script src="./app.js" defer></script>
</body>
</html>`,
      'styles.css': `:root { --bg: #ffffff; --ink: #1e1b4b; --muted: #475569; --accent: #7c3aed; --line: #e2e8f0; }
* { box-sizing: border-box; }
body { margin: 0; font-family: 'Plus Jakarta Sans', sans-serif; color: var(--ink); background: var(--bg); line-height: 1.6; }
.wrap { max-width: 980px; margin: 0 auto; padding: 0 24px; }
.nav { border-bottom: 1px solid var(--line); }
.nav-in { display: flex; justify-content: space-between; align-items: center; height: 70px; }
.brand { font-weight: 800; font-size: 19px; text-decoration: none; color: var(--ink); }
.btn-primary { background: var(--accent); color: #fff; border: none; padding: 11px 20px; border-radius: 10px; font-weight: 700; cursor: pointer; }
.full { width: 100%; }
.hero { padding: 68px 0 48px; }
.pill { display: inline-block; background: #f5f3ff; color: var(--accent); padding: 6px 12px; border-radius: 999px; font-size: 12px; font-weight: 700; margin-bottom: 14px; }
.hero h1 { font-size: clamp(34px, 4.5vw, 50px); line-height: 1.08; max-width: 18ch; margin: 0 0 14px; }
.hero p { color: var(--muted); max-width: 50ch; margin-bottom: 24px; }
.section { padding: 40px 0 72px; }
.modules { display: grid; gap: 12px; margin-top: 20px; }
.mod { border: 1px solid var(--line); border-radius: 12px; overflow: hidden; }
.mod-btn { width: 100%; background: #f8fafc; border: none; padding: 18px 20px; display: flex; justify-content: space-between; font-weight: 700; font-size: 15px; cursor: pointer; text-align: left; }
.mod-body { padding: 16px 20px; color: var(--muted); font-size: 14px; background: #fff; }
.modal { position: fixed; inset: 0; background: rgba(15,23,42,0.6); display: flex; align-items: center; justify-content: center; padding: 20px; z-index: 90; }
.modal[hidden] { display: none; }
.modal-card { background: #fff; border-radius: 14px; padding: 28px; max-width: 380px; width: 100%; position: relative; }
.close { position: absolute; right: 14px; top: 10px; border: none; background: none; font-size: 24px; cursor: pointer; }
#apply-form { display: grid; gap: 12px; margin-top: 16px; }
#apply-form input { padding: 11px; border: 1px solid var(--line); border-radius: 8px; }
.ok { margin-top: 12px; background: #ecfdf5; color: #065f46; padding: 10px; border-radius: 8px; font-size: 13px; font-weight: 600; }`,
      'app.js': `document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('.mod-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const body = btn.nextElementSibling;
      body.hidden = !body.hidden;
    });
  });
  const modal = document.getElementById('apply-modal');
  const ok = document.getElementById('apply-ok');
  ['open-apply', 'hero-apply'].forEach((id) => {
    document.getElementById(id)?.addEventListener('click', () => { ok.hidden = true; modal.hidden = false; });
  });
  document.getElementById('close-apply')?.addEventListener('click', () => { modal.hidden = true; });
  document.getElementById('apply-form')?.addEventListener('submit', (e) => { e.preventDefault(); ok.hidden = false; });
});`
    }
  }
];
