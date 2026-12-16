/* Нийтлэг: харагдах байдал, цэс, гарын товчлол, гүйлгэлт. Бүх хуудсанд ашиглана. */
(function () {
  'use strict';

  (function () {
    const root = document.documentElement;
    const THEMES = ['dark', 'light', 'cb'];
    const MIN = 80, MAX = 150, STEP = 10;
    const get = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
    const set = (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} };

    let theme = get('nt_theme');
    if (!THEMES.includes(theme)) theme = 'dark';
    let size = parseInt(get('nt_size'), 10);
    if (!(size >= MIN && size <= MAX)) size = 100;

    const btn = document.getElementById('a11y-btn');
    const panel = document.getElementById('a11y-panel');
    const dec = document.getElementById('size-dec');
    const inc = document.getElementById('size-inc');
    const val = document.getElementById('size-val');

    function apply() {
      root.setAttribute('data-theme', theme);
      root.style.setProperty('--user-scale', size / 100);
      document.querySelectorAll('[data-theme-opt]').forEach(b =>
        b.setAttribute('aria-pressed', String(b.dataset.themeOpt === theme)));
      val.textContent = size + '%';
      dec.disabled = size <= MIN;
      inc.disabled = size >= MAX;
      set('nt_theme', theme);
      set('nt_size', String(size));
    }

    document.querySelectorAll('[data-theme-opt]').forEach(b =>
      b.addEventListener('click', () => { theme = b.dataset.themeOpt; apply(); }));
    dec.addEventListener('click', () => { size = Math.max(MIN, size - STEP); apply(); });
    inc.addEventListener('click', () => { size = Math.min(MAX, size + STEP); apply(); });
    document.getElementById('a11y-reset').addEventListener('click', () => { theme = 'dark'; size = 100; apply(); });

    function toggle(open) {
      const show = open === undefined ? panel.hidden : open;
      panel.hidden = !show;
      btn.setAttribute('aria-expanded', String(show));
    }
    btn.addEventListener('click', e => { e.stopPropagation(); toggle(); });
    panel.addEventListener('click', e => e.stopPropagation());
    document.addEventListener('click', () => toggle(false));
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && !panel.hidden) { toggle(false); btn.focus(); } });

    apply();
  })();

  /* ===== Лого: нүүр хуудсан дээр дарахад цонх нээгдэж/хаагдана, бусад хуудсанд нүүр рүү шилжинэ ===== */
  const brand = document.querySelector('.brand');
  const isHome = document.body.dataset.page === 'home';
  if (brand) {
    brand.addEventListener('click', e => {
      if (!isHome) return;
      e.preventDefault();
      brand.querySelector('.open-window-btn').classList.toggle('is-open');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  /* ===== Гар утасны цэс ===== */
  const links = document.getElementById('links');
  const menu = document.getElementById('menu');
  menu.setAttribute('aria-expanded', 'false');
  menu.setAttribute('aria-controls', 'links');
  menu.addEventListener('click', () => {
    const open = links.classList.toggle('open');
    menu.setAttribute('aria-expanded', String(open));
  });
  links.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
    links.classList.remove('open');
    menu.setAttribute('aria-expanded', 'false');
  }));

  /* ===== Scroll reveal ===== */
  const revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('show'); io.unobserve(e.target); }
    }), { threshold: .12 });
    revealEls.forEach(el => io.observe(el));
  } else {
    revealEls.forEach(el => el.classList.add('show'));
  }
  const yr = document.getElementById('year');
  if (yr) yr.textContent = new Date().getFullYear();

  /* ===== Прогресс зураас, дээш буцах товч, дэд цэсний идэвхтэй хэсэг ===== */
  const subLinks = Array.from(document.querySelectorAll('.subnav a'));
  const secIds = subLinks.map(a => a.getAttribute('href').slice(1));
  const bar = document.getElementById('progress');
  const toTop = document.getElementById('totop');
  const help = document.getElementById('help');

  function onScroll() {
    const h = document.documentElement;
    const max = h.scrollHeight - h.clientHeight;
    bar.style.width = (max > 0 ? h.scrollTop / max * 100 : 0) + '%';
    toTop.classList.toggle('show', h.scrollTop > 600);
    if (!subLinks.length) return;
    let cur = '';
    secIds.forEach(id => {
      const el = document.getElementById(id);
      if (el && el.getBoundingClientRect().top <= window.innerHeight * 0.35) cur = id;
    });
    subLinks.forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + cur));
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  toTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
  document.getElementById('help-open').addEventListener('click', () => help.showModal());
  document.getElementById('help-close').addEventListener('click', () => help.close());

  /* ===== Гарын товчлол: 1–5 хуудас солих, T дээш, ? тусламж ===== */
  const PAGES = ['index.html', 'nutrition.html', 'firstaid.html', 'exercise.html', 'diseases.html'];
  document.addEventListener('keydown', e => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const t = e.target;
    if (t && (t.isContentEditable || (t.matches && t.matches('input, textarea, select')))) return;
    if (help.open && e.key !== '?') return;
    const n = parseInt(e.key, 10);
    if (n >= 1 && n <= PAGES.length) {
      location.href = PAGES[n - 1];
    } else if (e.key === 't' || e.key === 'T') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (e.key === '?') {
      help.open ? help.close() : help.showModal();
    }
  });
})();
