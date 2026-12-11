/* ============================================================
   DIGITAL DEPTH — SHARED COMPONENTS LOADER
   Loads header.html and footer.html, then wires up:
   - Mobile menu
   - Sticky header on scroll
   - Active nav link (auto-detected from URL)
   - Newsletter form
   - Current year in footer
   ============================================================ */
(function () {
  'use strict';

  /* ---------- 1. Load an HTML fragment into a placeholder ---------- */
  async function loadComponent(placeholderId, file) {
    const el = document.getElementById(placeholderId);
    if (!el) return false;
    try {
      const res = await fetch(file, { cache: 'no-store' });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      el.innerHTML = await res.text();
      return true;
    } catch (err) {
      console.error('[DigitalDepth] Failed to load ' + file + ':', err);
      // Graceful fallback: show a minimal inline message instead of a blank gap
      el.innerHTML = '<!-- ' + file + ' failed to load. Serve over HTTP. -->';
      return false;
    }
  }

  /* ---------- 2. Set the "active" nav link from the current path ---------- */
  function setActiveLink() {
    const path = (window.location.pathname.split('/').pop() || 'index.html').toLowerCase();
    document.querySelectorAll('.nav-links a').forEach(a => {
      const href = (a.getAttribute('href') || '').toLowerCase();
      if (href === path) {
        a.classList.add('active');
        a.setAttribute('aria-current', 'page');
      } else {
        a.classList.remove('active');
        a.removeAttribute('aria-current');
      }
    });
  }

  /* ---------- 3. Mobile menu (after header is injected) ---------- */
  function initMobileMenu() {
    const burger = document.getElementById('burger');
    const navLinks = document.getElementById('navLinks');
    if (!burger || !navLinks || burger.dataset.bound === '1') return;
    burger.dataset.bound = '1';

    burger.addEventListener('click', () => {
      const open = navLinks.classList.toggle('open');
      burger.classList.toggle('open', open);
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    });

    navLinks.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        navLinks.classList.remove('open');
        burger.classList.remove('open');
        burger.setAttribute('aria-expanded', 'false');
      });
    });

    document.addEventListener('keydown', e => {
      if (e.key === 'Escape') {
        navLinks.classList.remove('open');
        burger.classList.remove('open');
        burger.setAttribute('aria-expanded', 'false');
      }
    });
  }

  /* ---------- 4. Sticky header on scroll ---------- */
  function initStickyHeader() {
    const header = document.getElementById('header');
    if (!header || header.dataset.bound === '1') return;
    header.dataset.bound = '1';
    const onScroll = () => header.classList.toggle('scrolled', window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  /* ---------- 5. Newsletter form (in footer) ---------- */
  function initNewsletter() {
    const nf = document.getElementById('newsletterForm');
    if (!nf || nf.dataset.bound === '1') return;
    nf.dataset.bound = '1';
    nf.addEventListener('submit', e => {
      e.preventDefault();
      nf.reset();
      alert('Thanks for subscribing to Digital Depth!');
    });
  }

  /* ---------- 6. Current year in footer ---------- */
  function initYear() {
    const y = document.getElementById('year');
    if (y) y.textContent = new Date().getFullYear();
  }

  /* ---------- 7. Boot ---------- */
  async function boot() {
    // Load both fragments in parallel
    const [headerOk, footerOk] = await Promise.all([
      loadComponent('site-header', 'header.html'),
      loadComponent('site-footer', 'footer.html')
    ]);

    if (headerOk) {
      setActiveLink();
      initMobileMenu();
      initStickyHeader();
    }
    if (footerOk) {
      initNewsletter();
      initYear();
    }

    // Let page-specific scripts know the header/footer is ready
    document.dispatchEvent(new CustomEvent('components:ready', {
      detail: { headerOk, footerOk }
    }));
  }

  // Kick off once DOM is ready (script is loaded with defer anyway)
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
