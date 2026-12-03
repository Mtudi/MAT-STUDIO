(() => {
  'use strict';
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Footer year
  const y = $('#year'); if (y) y.textContent = new Date().getFullYear();

  // Header state
  const header = $('.site-header');
  let ticking = false;
  const onScroll = () => {
    if (ticking) return; ticking = true;
    requestAnimationFrame(() => { header.classList.toggle('scrolled', scrollY > 24); ticking = false; });
  };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  // Mobile menu
  const btn = $('.menu-btn'), nav = $('#nav');
  const setMenu = open => { btn.setAttribute('aria-expanded', open); nav.classList.toggle('open', open); };
  btn.addEventListener('click', () => setMenu(btn.getAttribute('aria-expanded') !== 'true'));
  nav.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('open')) { setMenu(false); btn.focus(); } });

  // Scroll reveal + active nav (no-op fallbacks if IntersectionObserver is missing)
  const revealEls = $$('.reveal');
  if (!('IntersectionObserver' in window) || reduced) {
    revealEls.forEach(el => el.classList.add('in'));
  } else {
    const io = new IntersectionObserver((entries, o) => entries.forEach(en => {
      if (en.isIntersecting) { en.target.classList.add('in'); o.unobserve(en.target); }
    }), { threshold: .12 });
    revealEls.forEach(el => io.observe(el));
  }
  if ('IntersectionObserver' in window) {
    const links = $$('nav a');
    const spy = new IntersectionObserver(entries => entries.forEach(en => {
      if (!en.isIntersecting) return;
      links.forEach(a => {
        if (a.getAttribute('href') === '#' + en.target.id) a.setAttribute('aria-current', 'true');
        else a.removeAttribute('aria-current');
      });
    }), { rootMargin: '-45% 0px -50% 0px' });
    $$('main section[id]').forEach(s => spy.observe(s));
  }

  // Portrait: fall back to the initial if the hosted image fails
  const img = $('.portrait img');
  if (img) {
    const drop = () => img.remove();
    img.addEventListener('error', drop);
    if (img.complete && img.naturalWidth === 0) drop(); // already failed before this script ran
  }
})();
