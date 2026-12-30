/**
 * Heng Coding Academy — main.js
 *
 * Sections:
 *   1. Floating Leaf Animation
 *   2. Dynamic Copyright Year
 *   3. Smooth Scroll (polyfill fallback)
 *   4. Nav Active Link Highlight (IntersectionObserver)
 */

'use strict';

/* ─────────────────────────────────────────────────────────────
   1. FLOATING LEAF ANIMATION
───────────────────────────────────────────────────────────── */
(function initLeaves() {
  const container = document.getElementById('heroLeaves');
  if (!container) return;

  const leafPaths = [
    'M50 5 C65 5 90 25 90 50 C90 75 65 95 50 95 C35 95 10 75 10 50 C10 25 35 5 50 5Z',
    'M50 5 Q80 30 50 95 Q20 30 50 5Z',
    'M50 10 C70 10 85 35 80 60 C75 80 60 92 50 92 C40 92 25 80 20 60 C15 35 30 10 50 10Z'
  ];

  const LEAF_COUNT = 18;

  for (let i = 0; i < LEAF_COUNT; i++) {
    const el   = document.createElement('div');
    el.className = 'hero-leaf';

    const size = 18 + Math.random() * 28;
    const left = Math.random() * 100;
    const dur  = 14 + Math.random() * 20;
    const del  = Math.random() * 18;
    const hue  = 130 + Math.random() * 30;
    const path = leafPaths[i % leafPaths.length];

    el.innerHTML = `
      <svg width="${size}" height="${size}" viewBox="0 0 100 100" aria-hidden="true">
        <path d="${path}" fill="hsl(${hue},60%,55%)" opacity="0.9"/>
        <line x1="50" y1="10" x2="50" y2="90" stroke="hsl(${hue},40%,35%)" stroke-width="2"/>
      </svg>`;

    el.style.cssText = `
      left: ${left}%;
      animation-duration: ${dur}s;
      animation-delay: ${del}s;
    `;

    container.appendChild(el);
  }
})();

/* ─────────────────────────────────────────────────────────────
   2. DYNAMIC COPYRIGHT YEAR
───────────────────────────────────────────────────────────── */
(function setYear() {
  const el = document.getElementById('year');
  if (el) el.textContent = new Date().getFullYear();
})();

/* ─────────────────────────────────────────────────────────────
   3. SMOOTH SCROLL POLYFILL (for older browsers)
───────────────────────────────────────────────────────────── */
(function smoothScrollFallback() {
  // Modern browsers handle scroll-behavior: smooth via CSS.
  // This polyfill handles anchor clicks for browsers that don't.
  if ('scrollBehavior' in document.documentElement.style) return;

  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      const target = document.querySelector(this.getAttribute('href'));
      if (!target) return;
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });
})();

/* ─────────────────────────────────────────────────────────────
   4. NAV ACTIVE LINK HIGHLIGHT (IntersectionObserver)
───────────────────────────────────────────────────────────── */
(function initNavHighlight() {
  const sections = document.querySelectorAll('section[id], footer[id]');
  const navLinks = document.querySelectorAll('.nav-links a');

  if (!sections.length || !navLinks.length) return;

  const observer = new IntersectionObserver(
    entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        const id = entry.target.getAttribute('id');
        navLinks.forEach(link => {
          link.classList.toggle(
            'active',
            link.getAttribute('href') === `#${id}`
          );
        });
      });
    },
    { rootMargin: '-40% 0px -55% 0px' }
  );

  sections.forEach(section => observer.observe(section));
})();