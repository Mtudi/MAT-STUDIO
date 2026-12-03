(() => {
  'use strict';

  const root = document.documentElement;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  root.classList.add('js');

  /* 1. Mobile navigation (button, Escape to close, closes on link click) */
  const toggle = document.querySelector('.nav-toggle');
  const nav = document.getElementById('site-nav');

  const setNav = (open) => {
    nav.classList.toggle('open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  };

  toggle.addEventListener('click', () => setNav(!nav.classList.contains('open')));
  nav.addEventListener('click', (e) => { if (e.target.closest('a')) setNav(false); });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && nav.classList.contains('open')) { setNav(false); toggle.focus(); }
  });
  window.matchMedia('(min-width: 761px)').addEventListener('change', (e) => { if (e.matches) setNav(false); });

  /* 2. Highlight the nav link of the section in view */
  const links = [...nav.querySelectorAll('a')];
  const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      links.forEach((a) => {
        const active = a.getAttribute('href') === '#' + entry.target.id;
        a.classList.toggle('active', active);
        if (active) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
      });
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  document.querySelectorAll('main section[id]').forEach((s) => sectionObserver.observe(s));

  /* 3. Scroll reveal (skipped entirely with reduced motion) */
  const revealEls = document.querySelectorAll('.reveal');
  if (reduceMotion.matches || !('IntersectionObserver' in window)) {
    revealEls.forEach((el) => el.classList.add('in'));
  } else {
    const revealObserver = new IntersectionObserver((entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) { entry.target.classList.add('in'); obs.unobserve(entry.target); }
      });
    }, { threshold: 0.12 });
    revealEls.forEach((el) => revealObserver.observe(el));
  }

  /* 4. Pointer glow on cards (mouse devices only) */
  if (!reduceMotion.matches && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    document.querySelectorAll('.card').forEach((card) => {
      card.addEventListener('pointermove', (e) => {
        const r = card.getBoundingClientRect();
        card.style.setProperty('--mx', e.clientX - r.left + 'px');
        card.style.setProperty('--my', e.clientY - r.top + 'px');
      }, { passive: true });
    });
  }

  /* 5. Optional ambient music: off by default, never autoplays.
        Set data-src on #music-toggle in index.html (licensed or original track only). */
  const btn = document.getElementById('music-toggle');
  const audio = document.getElementById('bgm');
  if (btn && audio) {
    const state = btn.querySelector('.state');
    const src = btn.dataset.src;

    if (!src) {
      btn.disabled = true;
      btn.title = 'TODO: add a licensed or original track in data-src';
      state.textContent = 'unavailable (TODO)';
    } else {
      btn.addEventListener('click', async () => {
        if (audio.paused) {
          if (!audio.getAttribute('src')) audio.src = src;
          try { await audio.play(); } catch (err) { return; }
        } else {
          audio.pause();
        }
        const on = !audio.paused;
        btn.setAttribute('aria-pressed', String(on));
        state.textContent = on ? 'On' : 'Off';
      });
    }
  }
})();
