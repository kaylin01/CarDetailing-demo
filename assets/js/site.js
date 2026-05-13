/* ==========================================================================
   MIDNIGHT AUTO DETAIL — Core JS
   Vanilla, modular. Initialised on DOMContentLoaded.
   ========================================================================== */

(() => {
  'use strict';

  /* ------------------------------------------------------------------
     Preloader
  ------------------------------------------------------------------ */
  const initPreloader = () => {
    const p = document.querySelector('.preloader');
    if (!p) return;
    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      setTimeout(() => p.classList.add('done'), 350);
      setTimeout(() => p.remove(), 1400);
    };
    if (document.readyState === 'complete') finish();
    else window.addEventListener('load', finish);
    // Safety fallback so slow image loads can't trap the preloader
    setTimeout(finish, 3500);
  };

  /* ------------------------------------------------------------------
     Navbar — scroll state + hide on scroll-down
  ------------------------------------------------------------------ */
  const initNavbar = () => {
    const nav = document.querySelector('.nav-shell');
    if (!nav) return;
    let lastY = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      nav.classList.toggle('scrolled', y > 30);
      if (y > 200 && y > lastY) nav.classList.add('hide');
      else nav.classList.remove('hide');
      lastY = y;
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  };

  /* ------------------------------------------------------------------
     Mobile menu
  ------------------------------------------------------------------ */
  const initMobileMenu = () => {
    const btn = document.querySelector('[data-menu-toggle]');
    const menu = document.querySelector('.mobile-menu');
    if (!btn || !menu) return;
    const close = () => {
      btn.classList.remove('is-open');
      menu.classList.remove('open');
      document.body.style.overflow = '';
    };
    btn.addEventListener('click', () => {
      const isOpen = menu.classList.toggle('open');
      btn.classList.toggle('is-open', isOpen);
      document.body.style.overflow = isOpen ? 'hidden' : '';
    });
    menu.querySelectorAll('a').forEach(a => a.addEventListener('click', close));
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });
  };

  /* ------------------------------------------------------------------
     Scroll-reveal
  ------------------------------------------------------------------ */
  const initReveal = () => {
    const items = document.querySelectorAll('[data-reveal]');
    if (!items.length) return;
    const io = new IntersectionObserver((entries) => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          e.target.classList.add('in');
          io.unobserve(e.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    items.forEach(el => io.observe(el));
  };

  /* ------------------------------------------------------------------
     Animated counters
  ------------------------------------------------------------------ */
  const initCounters = () => {
    const counters = document.querySelectorAll('[data-counter]');
    if (!counters.length) return;
    const fmt = (n, decimals) => decimals ? n.toFixed(decimals) : Math.round(n).toLocaleString();
    const animate = (el) => {
      const end = parseFloat(el.dataset.counter);
      const decimals = (el.dataset.counter.split('.')[1] || '').length;
      const suffix = el.dataset.suffix || '';
      const prefix = el.dataset.prefix || '';
      const dur = parseInt(el.dataset.duration || '2000', 10);
      const start = performance.now();
      const step = (t) => {
        const p = Math.min((t - start) / dur, 1);
        const eased = 1 - Math.pow(1 - p, 3);
        el.textContent = prefix + fmt(end * eased, decimals) + suffix;
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    };
    const io = new IntersectionObserver((entries) => {
      entries.forEach(e => {
        if (e.isIntersecting) { animate(e.target); io.unobserve(e.target); }
      });
    }, { threshold: 0.4 });
    counters.forEach(c => io.observe(c));
  };

  /* ------------------------------------------------------------------
     Before / After comparison slider
  ------------------------------------------------------------------ */
  const initBeforeAfter = () => {
    document.querySelectorAll('.ba-wrap').forEach(wrap => {
      const set = (xPercent) => {
        const v = Math.max(2, Math.min(98, xPercent));
        wrap.style.setProperty('--ba-pos', v + '%');
      };
      let dragging = false;
      let moved = false;
      const onDown = (e) => {
        dragging = true; moved = false;
        wrap.classList.add('dragging');
        onMove(e);
      };
      const onUp = () => {
        if (dragging) setTimeout(() => { dragging = false; }, 50);
        wrap.classList.remove('dragging');
      };
      const onMove = (e) => {
        if (!dragging) return;
        moved = true;
        const r = wrap.getBoundingClientRect();
        const x = (e.touches ? e.touches[0].clientX : e.clientX) - r.left;
        set((x / r.width) * 100);
      };
      wrap.addEventListener('mousedown', onDown);
      wrap.addEventListener('touchstart', onDown, { passive: true });
      window.addEventListener('mousemove', onMove);
      window.addEventListener('touchmove', onMove, { passive: true });
      window.addEventListener('mouseup', onUp);
      window.addEventListener('touchend', onUp);
      wrap.addEventListener('click', (e) => {
        if (dragging || moved) return;
        const r = wrap.getBoundingClientRect();
        set(((e.clientX - r.left) / r.width) * 100);
      });
      set(50);
    });
  };

  /* ------------------------------------------------------------------
     Testimonial carousel
  ------------------------------------------------------------------ */
  const initTestimonialCarousel = () => {
    const root = document.querySelector('[data-testi]');
    if (!root) return;
    const track = root.querySelector('.testi-track');
    const prev = root.querySelector('[data-testi-prev]');
    const next = root.querySelector('[data-testi-next]');
    const cards = track.children;
    let index = 0;
    let timer = null;

    const visible = () => {
      if (window.innerWidth >= 1100) return 3;
      if (window.innerWidth >= 768) return 2;
      return 1;
    };

    const go = (i) => {
      const v = visible();
      const max = Math.max(0, cards.length - v);
      index = Math.max(0, Math.min(max, i));
      const card = cards[0];
      if (!card) return;
      const style = getComputedStyle(track);
      const gap = parseFloat(style.gap) || 28;
      const width = card.getBoundingClientRect().width + gap;
      track.style.transform = `translateX(${-index * width}px)`;
    };

    const auto = () => {
      clearInterval(timer);
      timer = setInterval(() => {
        const v = visible();
        const max = Math.max(0, cards.length - v);
        go(index >= max ? 0 : index + 1);
      }, 6500);
    };

    prev && prev.addEventListener('click', () => { go(index - 1); auto(); });
    next && next.addEventListener('click', () => { go(index + 1); auto(); });
    window.addEventListener('resize', () => go(index));

    go(0);
    auto();
  };

  /* ------------------------------------------------------------------
     Gallery filter
  ------------------------------------------------------------------ */
  const initGalleryFilter = () => {
    const filters = document.querySelectorAll('.gal-filter');
    const items = document.querySelectorAll('[data-gal-item]');
    if (!filters.length || !items.length) return;
    filters.forEach(btn => {
      btn.addEventListener('click', () => {
        filters.forEach(f => f.classList.remove('active'));
        btn.classList.add('active');
        const cat = btn.dataset.filter;
        items.forEach(it => {
          const tags = (it.dataset.cat || '').split(' ');
          const show = cat === 'all' || tags.includes(cat);
          it.style.opacity = '0';
          it.style.transform = 'scale(0.96)';
          setTimeout(() => {
            it.style.display = show ? '' : 'none';
            if (show) {
              requestAnimationFrame(() => {
                it.style.opacity = '1';
                it.style.transform = 'scale(1)';
              });
            }
          }, 240);
        });
      });
    });
  };

  /* ------------------------------------------------------------------
     Lightbox
  ------------------------------------------------------------------ */
  const initLightbox = () => {
    const triggers = document.querySelectorAll('[data-lightbox]');
    if (!triggers.length) return;

    let lb = document.querySelector('.lightbox');
    if (!lb) {
      lb = document.createElement('div');
      lb.className = 'lightbox';
      lb.innerHTML = `
        <button class="lightbox-btn lightbox-close" aria-label="Close">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 6L6 18M6 6l12 12"/></svg>
        </button>
        <button class="lightbox-btn lightbox-prev" aria-label="Previous">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M15 18l-6-6 6-6"/></svg>
        </button>
        <button class="lightbox-btn lightbox-next" aria-label="Next">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 18l6-6-6-6"/></svg>
        </button>
        <img alt="" loading="lazy" />
      `;
      document.body.appendChild(lb);
    }
    const img = lb.querySelector('img');
    const items = Array.from(triggers).filter(t => t.dataset.lightbox);
    let idx = 0;
    const open = (i) => {
      idx = (i + items.length) % items.length;
      img.src = items[idx].dataset.lightbox;
      lb.classList.add('open');
      document.body.style.overflow = 'hidden';
    };
    const close = () => {
      lb.classList.remove('open');
      document.body.style.overflow = '';
    };
    items.forEach((t, i) => {
      t.addEventListener('click', (e) => { e.preventDefault(); open(i); });
    });
    lb.querySelector('.lightbox-close').addEventListener('click', close);
    lb.querySelector('.lightbox-prev').addEventListener('click', () => open(idx - 1));
    lb.querySelector('.lightbox-next').addEventListener('click', () => open(idx + 1));
    lb.addEventListener('click', (e) => { if (e.target === lb) close(); });
    document.addEventListener('keydown', (e) => {
      if (!lb.classList.contains('open')) return;
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowLeft') open(idx - 1);
      if (e.key === 'ArrowRight') open(idx + 1);
    });
  };

  /* ------------------------------------------------------------------
     FAQ accordion
  ------------------------------------------------------------------ */
  const initFAQ = () => {
    document.querySelectorAll('.faq-item').forEach(item => {
      const q = item.querySelector('.faq-q');
      const a = item.querySelector('.faq-a');
      if (!q || !a) return;
      q.addEventListener('click', () => {
        const open = item.classList.toggle('open');
        if (open) {
          a.style.maxHeight = a.scrollHeight + 'px';
        } else {
          a.style.maxHeight = '0px';
        }
      });
    });
  };

  /* ------------------------------------------------------------------
     Card spotlight cursor tracking
  ------------------------------------------------------------------ */
  const initCardSpotlight = () => {
    document.querySelectorAll('.lux-card').forEach(card => {
      card.addEventListener('mousemove', (e) => {
        const r = card.getBoundingClientRect();
        card.style.setProperty('--mx', ((e.clientX - r.left) / r.width * 100) + '%');
        card.style.setProperty('--my', ((e.clientY - r.top) / r.height * 100) + '%');
      });
    });
  };

  /* ------------------------------------------------------------------
     Hero parallax
  ------------------------------------------------------------------ */
  const initHeroParallax = () => {
    const media = document.querySelector('.hero-media');
    if (!media) return;
    const onScroll = () => {
      const y = window.scrollY;
      if (y > window.innerHeight) return;
      media.style.transform = `translate3d(0, ${y * 0.25}px, 0) scale(${1 + y * 0.0002})`;
    };
    window.addEventListener('scroll', onScroll, { passive: true });
  };

  /* ------------------------------------------------------------------
     Custom cursor (desktop only)
  ------------------------------------------------------------------ */
  const initCursor = () => {
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    if (window.innerWidth < 1024) return;
    document.body.classList.add('has-cursor-glow');
    const dot = document.createElement('div'); dot.className = 'cursor-dot';
    const ring = document.createElement('div'); ring.className = 'cursor-ring';
    document.body.appendChild(dot);
    document.body.appendChild(ring);
    let mx = 0, my = 0, rx = 0, ry = 0;
    window.addEventListener('mousemove', (e) => {
      mx = e.clientX; my = e.clientY;
      dot.style.transform = `translate(${mx}px, ${my}px) translate(-50%, -50%)`;
    });
    const loop = () => {
      rx += (mx - rx) * 0.18;
      ry += (my - ry) * 0.18;
      ring.style.transform = `translate(${rx}px, ${ry}px) translate(-50%, -50%)`;
      requestAnimationFrame(loop);
    };
    loop();
    const hovers = 'a, button, [data-cursor], .lux-card, .gal-item, .service-card, .faq-q, .price-card, .ba-wrap, .testi-nav button';
    document.querySelectorAll(hovers).forEach(el => {
      el.addEventListener('mouseenter', () => document.body.classList.add('cursor-hover'));
      el.addEventListener('mouseleave', () => document.body.classList.remove('cursor-hover'));
    });
  };

  /* ------------------------------------------------------------------
     Footer year + active nav
  ------------------------------------------------------------------ */
  const initActiveNav = () => {
    const path = location.pathname.split('/').pop() || 'index.html';
    document.querySelectorAll('[data-nav]').forEach(link => {
      if (link.dataset.nav === path) link.classList.add('active');
    });
    const y = document.querySelector('[data-year]');
    if (y) y.textContent = new Date().getFullYear();
  };

  /* ------------------------------------------------------------------
     Contact / booking form
  ------------------------------------------------------------------ */
  const initForms = () => {
    document.querySelectorAll('form[data-form]').forEach(form => {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const btn = form.querySelector('[type=submit]');
        const original = btn.innerHTML;
        btn.disabled = true;
        btn.innerHTML = 'SENDING...';
        setTimeout(() => {
          form.reset();
          btn.innerHTML = 'MESSAGE SENT ✓';
          btn.style.background = 'linear-gradient(135deg, #25d366, #128c7e)';
          btn.style.color = '#fff';
          setTimeout(() => {
            btn.disabled = false;
            btn.innerHTML = original;
            btn.style.background = '';
            btn.style.color = '';
          }, 3200);
        }, 1100);
      });
    });
  };

  /* ------------------------------------------------------------------
     Smooth anchor scroll
  ------------------------------------------------------------------ */
  const initSmoothAnchors = () => {
    document.querySelectorAll('a[href^="#"]').forEach(link => {
      link.addEventListener('click', (e) => {
        const id = link.getAttribute('href');
        if (id.length < 2) return;
        const t = document.querySelector(id);
        if (!t) return;
        e.preventDefault();
        window.scrollTo({ top: t.getBoundingClientRect().top + window.scrollY - 80, behavior: 'smooth' });
      });
    });
  };

  /* ------------------------------------------------------------------
     Init
  ------------------------------------------------------------------ */
  const init = () => {
    initPreloader();
    initNavbar();
    initMobileMenu();
    initReveal();
    initCounters();
    initBeforeAfter();
    initTestimonialCarousel();
    initGalleryFilter();
    initLightbox();
    initFAQ();
    initCardSpotlight();
    initHeroParallax();
    initCursor();
    initActiveNav();
    initForms();
    initSmoothAnchors();
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
