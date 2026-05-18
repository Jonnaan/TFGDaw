/* ============================================================
   LOEWE — Lujo Orgánico · Main JavaScript
   ============================================================ */

'use strict';

/* ── Utility ── */
const qs  = (sel, ctx = document) => ctx.querySelector(sel);
const qsa = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];

/* ============================================================
   LOADER — solo aparece una vez por sesión
   ============================================================ */
(function initLoader() {
  const loader = qs('#loader');
  if (!loader) return;

  // Si ya se mostró en esta sesión, ocultamos inmediatamente
  if (sessionStorage.getItem('loewe_loaded')) {
    loader.style.transition = 'none';
    loader.classList.add('hidden');
    return;
  }

  window.addEventListener('load', () => {
    setTimeout(() => {
      loader.classList.add('hidden');
      sessionStorage.setItem('loewe_loaded', '1');
    }, 1600);
  });
})();

/* ============================================================
   CUSTOM CURSOR
   ============================================================ */
(function initCursor() {
  const dot  = qs('#cursor-dot');
  const ring = qs('#cursor-ring');
  if (!dot || !ring) return;
  if (window.matchMedia('(pointer: coarse)').matches) return;

  let mx = 0, my = 0, rx = 0, ry = 0;
  document.addEventListener('mousemove', e => { mx = e.clientX; my = e.clientY; });

  function tick() {
    dot.style.left  = mx + 'px';
    dot.style.top   = my + 'px';
    rx += (mx - rx) * .18;
    ry += (my - ry) * .18;
    ring.style.left = rx + 'px';
    ring.style.top  = ry + 'px';
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);

  const hoverEls = 'a, button, .filter-btn, .product-card, .journal-card, .col-card, .insta-item';
  document.addEventListener('mouseover', e => {
    if (e.target.closest(hoverEls)) document.body.classList.add('cursor-hover');
  });
  document.addEventListener('mouseout', e => {
    if (e.target.closest(hoverEls)) document.body.classList.remove('cursor-hover');
  });
})();

/* ============================================================
   NAVIGATION — scroll & burger
   ============================================================ */
(function initNav() {
  const nav    = qs('.site-nav');
  const burger = qs('.nav-burger');
  const menu   = qs('.mobile-menu');

  if (nav) {
    const onScroll = () => {
      nav.classList.toggle('scrolled', window.scrollY > 40);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  if (burger && menu) {
    burger.addEventListener('click', () => {
      const open = burger.classList.toggle('open');
      menu.classList.toggle('open', open);
      document.body.style.overflow = open ? 'hidden' : '';
    });
    qsa('.mobile-menu a', menu).forEach(a =>
      a.addEventListener('click', () => {
        burger.classList.remove('open');
        menu.classList.remove('open');
        document.body.style.overflow = '';
      })
    );
  }
})();

/* ============================================================
   HERO SLIDESHOW
   ============================================================ */
(function initHero() {
  const slides = qsa('.hero-slide');
  const dots   = qsa('.hero-dot');
  if (!slides.length) return;

  let current  = 0;
  let timer    = null;

  function goTo(idx) {
    slides[current].classList.remove('active');
    dots[current]?.classList.remove('active');
    current = (idx + slides.length) % slides.length;
    slides[current].classList.add('active');
    dots[current]?.classList.add('active');
  }

  function auto() { timer = setInterval(() => goTo(current + 1), 5500); }
  auto();

  dots.forEach((d, i) => d.addEventListener('click', () => {
    clearInterval(timer);
    goTo(i);
    auto();
  }));
})();

/* ============================================================
   SCROLL REVEAL
   ============================================================ */
(function initReveal() {
  const io = new IntersectionObserver(entries => {
    entries.forEach((entry, i) => {
      if (entry.isIntersecting) {
        const el = entry.target;
        const delay = el.dataset.delay || (i * 80);
        setTimeout(() => el.classList.add('visible'), +delay);
        io.unobserve(el);
      }
    });
  }, { threshold: .12, rootMargin: '0px 0px -40px 0px' });

  qsa('.reveal').forEach(el => io.observe(el));
})();

/* ============================================================
   PRODUCT FILTER TABS
   ============================================================ */
(function initFilters() {
  const btns  = qsa('.filter-btn');
  const cards = qsa('.product-card');
  if (!btns.length) return;

  btns.forEach(btn => {
    btn.addEventListener('click', () => {
      btns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const cat = btn.dataset.cat;
      cards.forEach(card => {
        const show = cat === 'all' || card.dataset.cat === cat;
        card.style.display = show ? '' : 'none';
        card.style.opacity = show ? '' : '0';
      });
    });
  });
})();

/* ============================================================
   WISHLIST TOGGLE
   ============================================================ */
(function initWishlist() {
  document.addEventListener('click', e => {
    const btn = e.target.closest('.product-wishlist');
    if (!btn) return;
    const heart = btn.querySelector('svg, i, span');
    btn.classList.toggle('active');
    if (heart) heart.style.color = btn.classList.contains('active') ? 'var(--terracota)' : '';
    showToast(btn.classList.contains('active') ? 'Añadido a tu lista de deseos' : 'Eliminado de favoritos');
  });
})();

/* ============================================================
   QUICK ADD
   ============================================================ */
(function initQuickAdd() {
  document.addEventListener('click', e => {
    const btn = e.target.closest('.product-quick-add');
    if (!btn) return;
    showToast('Artículo añadido a la bolsa');
  });
})();

/* ============================================================
   NEWSLETTER
   ============================================================ */
(function initNewsletter() {
  const form = qs('.nl-form');
  if (!form) return;
  form.addEventListener('submit', e => {
    e.preventDefault();
    const input = form.querySelector('.nl-input');
    if (!input.value.trim()) return;
    showToast('Bienvenida/o a la familia LOEWE');
    input.value = '';
  });
})();

/* ============================================================
   TOAST NOTIFICATION
   ============================================================ */
function showToast(msg) {
  let toast = qs('.toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.className = 'toast';
    document.body.appendChild(toast);
  }
  toast.textContent = msg;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 3000);
}

/* ============================================================
   SMOOTH ANCHOR SCROLL
   ============================================================ */
document.addEventListener('click', e => {
  const a = e.target.closest('a[href^="#"]');
  if (!a) return;
  const target = qs(a.getAttribute('href'));
  if (!target) return;
  e.preventDefault();
  const navH = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--nav-h'));
  window.scrollTo({ top: target.offsetTop - navH, behavior: 'smooth' });
});

/* ============================================================
   PARALLAX — hero & editorial
   ============================================================ */
(function initParallax() {
  const targets = qsa('[data-parallax]');
  if (!targets.length) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  function onScroll() {
    targets.forEach(el => {
      const rect = el.getBoundingClientRect();
      if (rect.bottom < 0 || rect.top > window.innerHeight) return;
      const speed  = parseFloat(el.dataset.parallax) || .3;
      const offset = (window.innerHeight / 2 - rect.top - rect.height / 2) * speed;
      el.style.transform = `translateY(${offset}px)`;
    });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
})();

/* ============================================================
   CATALOGUE SIDEBAR — filter state (catalogue page)
   ============================================================ */
(function initCatalogueSidebar() {
  const options = qsa('.sidebar-option');
  if (!options.length) return;
  options.forEach(opt => {
    opt.addEventListener('click', () => {
      const section = opt.closest('.sidebar-section');
      qsa('.sidebar-option', section).forEach(o => o.classList.remove('active'));
      opt.classList.add('active');
    });
  });
})();

/* ============================================================
   STAGGER REVEAL for grids
   ============================================================ */
(function initStagger() {
  const groups = qsa('[data-stagger]');
  const io = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const children = [...entry.target.children];
      children.forEach((child, i) => {
        child.style.transitionDelay = `${i * 80}ms`;
        child.classList.add('reveal');
        requestAnimationFrame(() => child.classList.add('visible'));
      });
      io.unobserve(entry.target);
    });
  }, { threshold: .08 });
  groups.forEach(g => io.observe(g));
})();
