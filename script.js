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
  message: document.getElementById('page-message'),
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

/* ============================================================
   MESSAGE FORM — validation + SilentForms backend
   The access key lives in the hidden "accessKey" input in index.html.
   (Client-side by design; SilentForms keys are public-by-design.)
   ============================================================ */
const form = document.getElementById('contactForm');
const formError = document.getElementById('formError');
const formSuccess = document.getElementById('formSuccess');
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function markValidity(input, valid) {
  input.classList.toggle('invalid', !valid);
  return valid;
}

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  formError.hidden = true;
  formSuccess.hidden = true;

  const email = form.elements.namedItem('email');
  const message = form.elements.namedItem('message');

  const checks = [
    markValidity(email, EMAIL_RE.test(email.value.trim())),
    markValidity(message, message.value.trim().length >= 10),
  ];

  if (checks.includes(false)) {
    formError.textContent = 'Add your email and a message of at least 10 characters.';
    formError.hidden = false;
    return;
  }

  const submitBtn = form.querySelector('button[type="submit"]');
  const originalBtnHTML = submitBtn.innerHTML;
  const accessKey = (form.elements.namedItem('accessKey').value || '').trim();

  submitBtn.disabled = true;
  submitBtn.textContent = 'Sending...';

  try {
    const data = Object.fromEntries(new FormData(form)); // includes accessKey + sf_extra honeypot
    data.accessKey = accessKey;
    const response = await fetch('https://silentforms.com/api/submit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
      body: JSON.stringify(data),
    });
    const result = await response.json().catch(() => null);

    if (response.ok && result && result.status === 'success') {
      form.reset();
      form.querySelectorAll('.invalid').forEach((el) => el.classList.remove('invalid'));
      formSuccess.hidden = false;
    } else {
      formError.textContent = (result && result.message) || 'Message could not be sent. Please try again later.';
      formError.hidden = false;
    }
  } catch (error) {
    formError.textContent = 'Network error — check your connection and try again.';
    formError.hidden = false;
  } finally {
    submitBtn.disabled = false;
    submitBtn.innerHTML = originalBtnHTML;
  }
});

form.querySelectorAll('input, textarea').forEach((input) => {
  input.addEventListener('input', () => input.classList.remove('invalid'));
});
