/* ============================================================
   Lukmaan Khalid — Site Logic
   ============================================================ */

'use strict';

/* ---------- Footer year ---------- */
document.getElementById('footerYear').textContent = new Date().getFullYear();

/* ============================================================
   NAVIGATION
   ============================================================ */
const pages = {
  home: document.getElementById('page-home'),
  work: document.getElementById('page-work'),
  contact: document.getElementById('page-contact'),
};

const navLinks = document.querySelectorAll('.nav-link[data-nav]');
const hamburger = document.getElementById('hamburger');
const navLinksEl = document.getElementById('navLinks');
const body = document.body;
const navbar = document.getElementById('navbar');

function closeMenu() {
  navLinksEl.classList.remove('open');
  hamburger.classList.remove('open');
  hamburger.setAttribute('aria-expanded', 'false');
  body.classList.remove('menu-open');
}

function showPage(name, opts) {
  if (!pages[name]) name = 'home';

  Object.entries(pages).forEach(([key, section]) => {
    const active = key === name;
    section.hidden = !active;
    section.classList.toggle('visible', active);
  });

  navLinks.forEach((link) => {
    link.classList.toggle('active', link.dataset.nav === name);
  });

  closeMenu();

  if (window.location.hash !== '#' + name) {
    history.replaceState(null, '', '#' + name);
  }

  if (name === 'home') animateStats();

  if (!opts || !opts.noScroll) {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
}

document.querySelectorAll('[data-nav]').forEach((el) => {
  el.addEventListener('click', (event) => {
    const target = el.dataset.nav;
    if (!target || !pages[target]) return;
    event.preventDefault();
    showPage(target);
  });
});

/* Open on whatever page the URL hash points at */
const initial = window.location.hash.replace('#', '');
showPage(pages[initial] ? initial : 'home', { noScroll: true });

/* ============================================================
   MOBILE MENU
   ============================================================ */
hamburger.addEventListener('click', () => {
  const open = navLinksEl.classList.toggle('open');
  hamburger.classList.toggle('open', open);
  hamburger.setAttribute('aria-expanded', String(open));
  body.classList.toggle('menu-open', open);
});

document.addEventListener('click', (event) => {
  if (!navLinksEl.classList.contains('open')) return;
  if (navLinksEl.contains(event.target) || hamburger.contains(event.target)) return;
  closeMenu();
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && navLinksEl.classList.contains('open')) closeMenu();
});

/* ============================================================
   NAVBAR SHADOW ON SCROLL
   ============================================================ */
window.addEventListener('scroll', () => {
  navbar.classList.toggle('scrolled', window.scrollY > 30);
}, { passive: true });

/* ============================================================
   TYPED TAGLINE
   ============================================================ */
const typedEl = document.getElementById('typed-text');
const phrases = [
  'Front-end builds that feel fast.',
  'Edits, thumbnails and gameplay cuts.',
  'Thanks for stopping by.',
];
let phraseIndex = 0;
let charIndex = 0;
let deleting = false;
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function typeLoop() {
  const current = phrases[phraseIndex];

  if (!deleting) {
    charIndex++;
    typedEl.textContent = current.slice(0, charIndex);
    if (charIndex === current.length) {
      deleting = true;
      return setTimeout(typeLoop, 1900);
    }
    return setTimeout(typeLoop, 42);
  }

  charIndex--;
  typedEl.textContent = current.slice(0, charIndex);
  if (charIndex === 0) {
    deleting = false;
    phraseIndex = (phraseIndex + 1) % phrases.length;
    return setTimeout(typeLoop, 320);
  }
  return setTimeout(typeLoop, 20);
}

if (typedEl && !reducedMotion) {
  typeLoop();
} else if (typedEl) {
  typedEl.textContent = phrases[0];
}

/* ============================================================
   STAT COUNTERS
   ============================================================ */
const statNumbers = document.querySelectorAll('.stat-number');

function animateStats() {
  if (reducedMotion) {
    statNumbers.forEach((el) => {
      el.textContent = Number(el.dataset.target || 0) + (el.dataset.suffix || '');
    });
    return;
  }

  statNumbers.forEach((el) => {
    const target = Number(el.dataset.target || 0);
    const suffix = el.dataset.suffix || '';
    const duration = 1400;
    const start = performance.now();

    function tick(now) {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(2, -10 * progress); // easeOutExpo
      const value = progress === 1 ? target : Math.round(target * eased);
      el.textContent = value + suffix;
      if (progress < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  });
}

/* ============================================================
   COPY TO CLIPBOARD
   ============================================================ */
document.querySelectorAll('.copy-btn[data-copy]').forEach((button) => {
  const label = button.querySelector('.copy-label');
  const original = label ? label.textContent : '';

  button.addEventListener('click', async () => {
    const value = button.dataset.copy;

    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(value);
      } else {
        // Fallback for plain file:// / http previews
        const scratch = document.createElement('textarea');
        scratch.value = value;
        scratch.setAttribute('readonly', '');
        scratch.style.position = 'fixed';
        scratch.style.left = '-9999px';
        document.body.appendChild(scratch);
        scratch.select();
        document.execCommand('copy');
        document.body.removeChild(scratch);
      }

      button.classList.add('copied');
      if (label) label.textContent = 'Copied';
    } catch (error) {
      if (label) label.textContent = 'Select it';
    }

    setTimeout(() => {
      button.classList.remove('copied');
      if (label) label.textContent = original;
    }, 1600);
  });
});
