/**
 * zeearmy - Modern Antigravity Landing Page Script
 * Interactive Physics, Floating Particles, 3D Card Tilt, Form Handlers & Smooth FX
 */

// Disable automatic scroll restoration & jump instantaneously to top on route load
if ('scrollRestoration' in history) {
  history.scrollRestoration = 'manual';
}
if (!window.location.hash) {
  window.scrollTo(0, 0);
}

function normalizeRoutePath(path) {
  const segment = (path || '')
    .split('#')[0]
    .split('?')[0]
    .trim()
    .toLowerCase()
    .replace(/\/+$/, '')
    .split('/')
    .pop() || '';
  const slug = segment.replace(/^\.+$/, '').replace(/\.html$/, '');
  return slug === '' || slug === 'index' ? '' : slug;
}

function resetPageViewState() {
  const mobileMenu = document.getElementById('mobile-menu');
  if (mobileMenu) {
    mobileMenu.classList.add('menu-instant-close', 'hidden', 'opacity-0', 'translate-y-[-10px]');
    mobileMenu.classList.remove('is-open');
  }
  document.body.style.overflow = '';

  const mainEl = document.querySelector('main');
  const footerEl = document.querySelector('footer');
  if (mainEl) {
    mainEl.style.opacity = '';
    mainEl.style.transition = '';
  }
  if (footerEl) {
    footerEl.style.opacity = '';
    footerEl.style.transition = '';
  }
}

window.addEventListener('pageshow', (event) => {
  resetPageViewState();
  if (event.persisted && !window.location.hash) {
    window.scrollTo(0, 0);
  }
});

document.addEventListener('DOMContentLoaded', () => {
  if (window.lucide && typeof window.lucide.createIcons === 'function') {
    window.lucide.createIcons();
  }
  initCursorGlow();
  initAntigravityCanvas();
  initNavbarScroll();
  initMobileMenu();
  initScrollReveal();
  initCardTiltAndSpotlight();
  initCounters();
  initFaqAccordion();
  initContactForm();
  initDraggableBadges();
});

/* -------------------------------------------------------------
 * 1. Ambient Cursor Glow Follower (Desktop GPU translate3d, on-demand rAF)
 * ------------------------------------------------------------- */
function initCursorGlow() {
  const cursorGlow = document.querySelector('.cursor-glow');
  if (!cursorGlow) return;

  const isDesktopPointer = window.matchMedia('(min-width: 769px) and (hover: hover) and (pointer: fine)').matches;
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!isDesktopPointer || prefersReducedMotion) return;

  const halfSize = 200;
  let mouseX = window.innerWidth / 2;
  let mouseY = window.innerHeight / 2;
  let currentX = mouseX;
  let currentY = mouseY;
  let rafId = null;

  function animateCursor() {
    const dx = mouseX - currentX;
    const dy = mouseY - currentY;

    if (Math.abs(dx) < 0.4 && Math.abs(dy) < 0.4) {
      currentX = mouseX;
      currentY = mouseY;
      cursorGlow.style.transform = `translate3d(${(currentX - halfSize).toFixed(1)}px, ${(currentY - halfSize).toFixed(1)}px, 0)`;
      rafId = null;
      return;
    }

    currentX += dx * 0.14;
    currentY += dy * 0.14;
    cursorGlow.style.transform = `translate3d(${(currentX - halfSize).toFixed(1)}px, ${(currentY - halfSize).toFixed(1)}px, 0)`;
    rafId = requestAnimationFrame(animateCursor);
  }

  window.addEventListener(
    'mousemove',
    (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      if (rafId === null) {
        rafId = requestAnimationFrame(animateCursor);
      }
    },
    { passive: true }
  );
}

/* -------------------------------------------------------------
 * 2. Antigravity Hero Canvas Simulation
 * ------------------------------------------------------------- */
function initAntigravityCanvas() {
  const canvas = document.getElementById('antigravity-hero-canvas');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  let width, height;

  let resizeRaf = null;
  function resize() {
    const hero = canvas.parentElement;
    if (!hero) return;
    width = canvas.width = hero.offsetWidth;
    height = canvas.height = hero.offsetHeight;
  }
  resize();
  window.addEventListener(
    'resize',
    () => {
      if (resizeRaf !== null) return;
      resizeRaf = requestAnimationFrame(() => {
        resizeRaf = null;
        resize();
      });
    },
    { passive: true }
  );

  // Mouse tracking on canvas
  const mouse = {
    x: width / 2,
    y: height / 2,
    radius: 140,
    isActive: false
  };

  canvas.addEventListener('mousemove', (e) => {
    const rect = canvas.getBoundingClientRect();
    mouse.x = e.clientX - rect.left;
    mouse.y = e.clientY - rect.top;
    mouse.isActive = true;
  });

  // Shockwaves array
  const shockwaves = [];

  class Shockwave {
    constructor(x, y) {
      this.x = x;
      this.y = y;
      this.radius = 10;
      this.maxRadius = 180;
      this.alpha = 0.8;
      this.speed = 5;
    }
    update() {
      this.radius += this.speed;
      this.alpha *= 0.94;
    }
    draw() {
      if (this.alpha <= 0.02) return;
      ctx.save();
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(232, 121, 249, ${this.alpha})`;
      ctx.lineWidth = 2.5;
      ctx.shadowBlur = 15;
      ctx.shadowColor = '#E879F9';
      ctx.stroke();
      ctx.restore();
    }
  }

  // Trigger shockwave on click
  canvas.addEventListener('click', (e) => {
    const rect = canvas.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const clickY = e.clientY - rect.top;
    
    shockwaves.push(new Shockwave(clickX, clickY));

    // Push all nodes away from click
    nodes.forEach(node => {
      const dx = node.x - clickX;
      const dy = node.y - clickY;
      const dist = Math.hypot(dx, dy) || 1;
      const force = Math.max(0, 150 - dist) / 12;
      node.vx += (dx / dist) * force;
      node.vy += (dy / dist) * force;
    });

    // Also push floating badges
    const badges = document.querySelectorAll('.antigravity-badge-float');
    badges.forEach(b => {
      b.classList.add('pulse-border-glow');
      setTimeout(() => b.classList.remove('pulse-border-glow'), 800);
    });
  });

  // Antigravity Node Definition
  class Node {
    constructor() {
      this.reset(true);
    }

    reset(initial = false) {
      this.x = initial ? Math.random() * width : Math.random() * width;
      this.y = initial ? Math.random() * height : height + Math.random() * 50;
      this.size = Math.random() * 3 + 1.8;
      this.baseVx = (Math.random() - 0.5) * 0.8;
      this.baseVy = -(Math.random() * 0.6 + 0.3); // antigravity upward drift
      this.vx = this.baseVx;
      this.vy = this.baseVy;
      this.alpha = Math.random() * 0.5 + 0.3;
      this.color = Math.random() > 0.4 ? '#C084FC' : '#E879F9';
      this.pulseSpeed = Math.random() * 0.03 + 0.01;
      this.pulseCounter = Math.random() * Math.PI;
    }

    update() {
      // Float up against gravity
      this.x += this.vx;
      this.y += this.vy;

      // Mouse repulsion / antigravity field
      if (mouse.isActive) {
        const dx = mouse.x - this.x;
        const dy = mouse.y - this.y;
        const distance = Math.hypot(dx, dy);

        if (distance < mouse.radius) {
          const force = (1 - distance / mouse.radius) * 3;
          const angle = Math.atan2(dy, dx);
          this.vx -= Math.cos(angle) * force * 0.6;
          this.vy -= Math.sin(angle) * force * 0.6;
        }
      }

      // Smooth damping back to drift speed
      this.vx += (this.baseVx - this.vx) * 0.03;
      this.vy += (this.baseVy - this.vy) * 0.03;

      // Boundary wraps
      if (this.y < -20) {
        this.y = height + 10;
        this.x = Math.random() * width;
      }
      if (this.x < -20) this.x = width + 10;
      if (this.x > width + 20) this.x = -10;

      this.pulseCounter += this.pulseSpeed;
    }

    draw() {
      const currentAlpha = this.alpha + Math.sin(this.pulseCounter) * 0.2;
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
      ctx.fillStyle = this.color;
      ctx.globalAlpha = Math.max(0.1, Math.min(1, currentAlpha));
      ctx.shadowBlur = 12;
      ctx.shadowColor = this.color;
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.globalAlpha = 1;
    }
  }

  // Generate constellation nodes
  const nodeCount = Math.min(Math.floor(window.innerWidth / 18), 65);
  const nodes = Array.from({ length: nodeCount }, () => new Node());

  function drawLines() {
    const maxDistance = 110;
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        const dx = nodes[i].x - nodes[j].x;
        const dy = nodes[i].y - nodes[j].y;
        const dist = Math.hypot(dx, dy);

        if (dist < maxDistance) {
          const opacity = (1 - dist / maxDistance) * 0.22;
          ctx.beginPath();
          ctx.moveTo(nodes[i].x, nodes[i].y);
          ctx.lineTo(nodes[j].x, nodes[j].y);
          ctx.strokeStyle = `rgba(168, 85, 247, ${opacity})`;
          ctx.lineWidth = 0.8;
          ctx.stroke();
        }
      }
    }
  }

  function loop() {
    ctx.clearRect(0, 0, width, height);

    // Draw shockwaves
    for (let i = shockwaves.length - 1; i >= 0; i--) {
      const sw = shockwaves[i];
      sw.update();
      sw.draw();
      if (sw.alpha <= 0.02 || sw.radius >= sw.maxRadius) {
        shockwaves.splice(i, 1);
      }
    }

    drawLines();
    nodes.forEach(node => {
      node.update();
      node.draw();
    });

    requestAnimationFrame(loop);
  }

  loop();
}

/* -------------------------------------------------------------
 * 3. Draggable / Floating Antigravity Badges (Hero Interactive)
 * ------------------------------------------------------------- */
function initDraggableBadges() {
  if (
    window.innerWidth <= 768 ||
    !window.matchMedia('(min-width: 769px) and (hover: hover) and (pointer: fine)').matches
  ) {
    return;
  }
  const badges = document.querySelectorAll('.antigravity-badge-float');
  badges.forEach((badge) => {
    let isDragging = false;
    let startX = 0;
    let startY = 0;
    let currentX = 0;
    let currentY = 0;
    let targetX = 0;
    let targetY = 0;
    let vx = 0;
    let vy = 0;
    let animId = null;

    // Random initial slight float offset
    const floatPhase = Math.random() * Math.PI * 2;
    const floatSpeed = 0.002 + Math.random() * 0.0015;
    const floatAmp = 10 + Math.random() * 8;

    function applyFloat(time) {
      if (!isDragging) {
        // Natural gentle levitation
        const waveX = Math.cos(time * floatSpeed + floatPhase) * (floatAmp * 0.5);
        const waveY = Math.sin(time * floatSpeed + floatPhase) * floatAmp;
        
        currentX += (targetX + waveX - currentX) * 0.08;
        currentY += (targetY + waveY - currentY) * 0.08;

        badge.style.transform = `translate3d(${currentX}px, ${currentY}px, 0)`;
      }
      animId = requestAnimationFrame(applyFloat);
    }
    requestAnimationFrame(applyFloat);

    // Mouse drag events
    badge.addEventListener('mousedown', (e) => {
      isDragging = true;
      startX = e.clientX - currentX;
      startY = e.clientY - currentY;
      badge.style.cursor = 'grabbing';
      badge.style.zIndex = '50';
      badge.classList.add('pulse-border-glow');
    });

    window.addEventListener('mousemove', (e) => {
      if (!isDragging) return;
      currentX = e.clientX - startX;
      currentY = e.clientY - startY;
      badge.style.transform = `translate3d(${currentX}px, ${currentY}px, 0)`;
    });

    window.addEventListener('mouseup', () => {
      if (!isDragging) return;
      isDragging = false;
      badge.style.cursor = 'grab';
      badge.style.zIndex = '';
      badge.classList.remove('pulse-border-glow');
      targetX = currentX * 0.85; // gently settle
      targetY = currentY * 0.85;
    });
  });
}

/* -------------------------------------------------------------
 * 4. Navbar Scroll, Dynamic Blur & Multi-Page Active Link State
 * ------------------------------------------------------------- */
function initNavbarScroll() {
  // Ensure new page navigations always start instantaneously at the top (no smooth scroll)
  if (!window.location.hash) {
    window.scrollTo(0, 0);
  }

  const navbar = document.getElementById('main-navbar');
  if (!navbar) return;

  // Use IntersectionObserver on a zero-cost 40px top sentinel instead of per-pixel scroll listeners
  if ('IntersectionObserver' in window) {
    const sentinel = document.createElement('div');
    sentinel.setAttribute('aria-hidden', 'true');
    sentinel.style.cssText = 'position:absolute;top:0;left:0;width:1px;height:40px;pointer-events:none;visibility:hidden;';
    document.body.prepend(sentinel);

    const navObserver = new IntersectionObserver(
      (entries) => {
        const isAtTop = entries[0].isIntersecting;
        navbar.classList.toggle('scrolled', !isAtTop);
      },
      { threshold: 0 }
    );
    navObserver.observe(sentinel);
  } else {
    let ticking = false;
    let isScrolled = false;
    const updateNavBg = () => {
      const nextScrolled = window.scrollY > 40;
      if (nextScrolled !== isScrolled) {
        isScrolled = nextScrolled;
        navbar.classList.toggle('scrolled', isScrolled);
      }
      ticking = false;
    };
    updateNavBg();
    window.addEventListener(
      'scroll',
      () => {
        if (!ticking) {
          ticking = true;
          requestAnimationFrame(updateNavBg);
        }
      },
      { passive: true }
    );
  }

  const currentRoute = normalizeRoutePath(window.location.pathname);

  document.querySelectorAll('.nav-link-item').forEach((link) => {
    const linkRoute = normalizeRoutePath(link.getAttribute('href'));
    if (linkRoute === currentRoute) {
      link.classList.add('active', 'text-white', 'font-semibold');
      link.classList.remove('text-gray-300', 'text-gray-400');
      link.setAttribute('aria-current', 'page');
    } else {
      link.classList.remove('active', 'text-white', 'text-purple-400', 'font-semibold');
      link.classList.add('text-gray-300');
      link.removeAttribute('aria-current');
    }
  });

  document.querySelectorAll('#mobile-menu ul .mobile-nav-link[href]').forEach((link) => {
    const linkRoute = normalizeRoutePath(link.getAttribute('href'));
    if (linkRoute === currentRoute) {
      link.classList.add('text-pink-400', 'font-semibold');
      link.classList.remove('text-gray-300', 'text-white');
      link.setAttribute('aria-current', 'page');
    } else {
      link.classList.remove('text-pink-400', 'font-semibold', 'text-white');
      link.classList.add('text-gray-300');
      link.removeAttribute('aria-current');
    }
  });
}

/* -------------------------------------------------------------
 * 5. Mobile Navigation Menu Toggle (Instant 0ms Close on Route Change)
 * ------------------------------------------------------------- */
function initMobileMenu() {
  const menuBtn = document.getElementById('mobile-menu-btn');
  const mobileMenu = document.getElementById('mobile-menu');
  const closeBtn = document.getElementById('mobile-menu-close');

  if (!menuBtn || !mobileMenu) return;

  let openRaf1 = null;
  let openRaf2 = null;

  function cancelPendingOpen() {
    if (openRaf1 !== null) {
      cancelAnimationFrame(openRaf1);
      openRaf1 = null;
    }
    if (openRaf2 !== null) {
      cancelAnimationFrame(openRaf2);
      openRaf2 = null;
    }
  }

  function closeMenuInstant() {
    cancelPendingOpen();
    mobileMenu.classList.remove('is-open');
    mobileMenu.classList.add('menu-instant-close', 'hidden', 'opacity-0', 'translate-y-[-10px]');
    menuBtn.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  }

  function openMenu() {
    cancelPendingOpen();
    mobileMenu.classList.remove('menu-instant-close', 'hidden');
    menuBtn.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';

    openRaf1 = requestAnimationFrame(() => {
      openRaf1 = null;
      openRaf2 = requestAnimationFrame(() => {
        openRaf2 = null;
        mobileMenu.classList.add('is-open');
        mobileMenu.classList.remove('opacity-0', 'translate-y-[-10px]');
      });
    });
  }

  menuBtn.addEventListener('click', () => {
    const isHidden = mobileMenu.classList.contains('hidden');
    if (isHidden) {
      openMenu();
    } else {
      closeMenuInstant();
    }
  });

  if (closeBtn) {
    closeBtn.addEventListener('click', closeMenuInstant);
  }

  // Close instantaneously on any link inside #mobile-menu & clear old view before route change
  const currentRoute = normalizeRoutePath(window.location.pathname);
  const allMenuLinks = mobileMenu.querySelectorAll('a[href]');

  allMenuLinks.forEach((link) => {
    link.addEventListener('click', (e) => {
      // Unmount/hide menu modal immediately (0ms, transition: none)
      closeMenuInstant();

      const rawHref = (link.getAttribute('href') || '').trim();
      if (!rawHref || rawHref.startsWith('#') || rawHref.startsWith('mailto:') || rawHref.startsWith('tel:')) {
        return;
      }

      const isPlainLeftClick =
        e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && !e.defaultPrevented;
      if (!isPlainLeftClick || link.target === '_blank' || link.hasAttribute('download')) {
        return;
      }

      let targetUrl;
      try {
        targetUrl = new URL(link.href, window.location.origin);
      } catch {
        return;
      }

      if (targetUrl.origin !== window.location.origin) {
        return;
      }

      const targetRoute = normalizeRoutePath(targetUrl.pathname);

      // Same route without hash: stay on current view & scroll instantly to top
      if (targetRoute === currentRoute && !targetUrl.hash) {
        e.preventDefault();
        window.scrollTo(0, 0);
        return;
      }

      // Navigating to another internal route: clear previous view text immediately & reset scroll
      if (targetRoute !== currentRoute) {
        window.scrollTo(0, 0);
        const mainEl = document.querySelector('main');
        const footerEl = document.querySelector('footer');
        if (mainEl) {
          mainEl.style.transition = 'none';
          mainEl.style.opacity = '0';
        }
        if (footerEl) {
          footerEl.style.transition = 'none';
          footerEl.style.opacity = '0';
        }
      }
    });
  });
}

/* -------------------------------------------------------------
 * 6. 3D Card Tilt & Mouse Spotlight Effect (Desktop Mouse Only)
 * ------------------------------------------------------------- */
function initCardTiltAndSpotlight() {
  const cards = document.querySelectorAll('.card-spotlight, .glass-card');
  if (!cards.length) return;

  const mobileOrTouchQuery = window.matchMedia('(max-width: 768px), (hover: none), (pointer: coarse)');
  const desktopMouseQuery = window.matchMedia('(min-width: 769px) and (hover: hover) and (pointer: fine)');

  function isMobileOrTouch() {
    return window.innerWidth <= 768 || mobileOrTouchQuery.matches || !desktopMouseQuery.matches;
  }

  let listenersAttached = false;
  let resizeRaf = null;
  const handlers = new Map();

  function attachDesktopListeners() {
    if (listenersAttached || isMobileOrTouch()) return;

    cards.forEach((card) => {
      let cachedRect = null;
      let moveRaf = null;
      let lastClientX = 0;
      let lastClientY = 0;

      const onEnter = () => {
        cachedRect = card.getBoundingClientRect();
      };

      const applyTilt = () => {
        moveRaf = null;
        const rect = cachedRect || card.getBoundingClientRect();
        cachedRect = rect;
        const x = lastClientX - rect.left;
        const y = lastClientY - rect.top;

        // Update CSS variables for radial spotlight (positioned via GPU translate3d)
        card.style.setProperty('--mouse-x', `${x.toFixed(1)}px`);
        card.style.setProperty('--mouse-y', `${y.toFixed(1)}px`);

        // 3D tilt calculation
        const centerX = rect.width / 2 || 1;
        const centerY = rect.height / 2 || 1;
        const rotateX = ((y - centerY) / centerY) * -6;
        const rotateY = ((x - centerX) / centerX) * 6;

        card.style.transform = `perspective(1000px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translate3d(0, -4px, 0)`;
      };

      const onMove = (e) => {
        if (isMobileOrTouch()) return;
        if (e.sourceCapabilities && e.sourceCapabilities.firesTouchEvents) return;

        lastClientX = e.clientX;
        lastClientY = e.clientY;
        if (moveRaf === null) {
          moveRaf = requestAnimationFrame(applyTilt);
        }
      };

      const onLeave = () => {
        if (moveRaf !== null) {
          cancelAnimationFrame(moveRaf);
          moveRaf = null;
        }
        cachedRect = null;
        if (isMobileOrTouch()) {
          card.style.removeProperty('transform');
          return;
        }
        card.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) translate3d(0, 0, 0)';
      };

      card.addEventListener('mouseenter', onEnter, { passive: true });
      card.addEventListener('mousemove', onMove, { passive: true });
      card.addEventListener('mouseleave', onLeave, { passive: true });
      handlers.set(card, { onEnter, onMove, onLeave });
    });

    listenersAttached = true;
  }

  function detachDesktopListeners() {
    if (listenersAttached) {
      handlers.forEach(({ onEnter, onMove, onLeave }, card) => {
        card.removeEventListener('mouseenter', onEnter);
        card.removeEventListener('mousemove', onMove);
        card.removeEventListener('mouseleave', onLeave);
      });
      handlers.clear();
      listenersAttached = false;
    }

    cards.forEach((card) => {
      card.style.removeProperty('transform');
      card.style.removeProperty('--mouse-x');
      card.style.removeProperty('--mouse-y');
    });
  }

  function syncDeviceMode() {
    if (isMobileOrTouch()) {
      detachDesktopListeners();
    } else {
      attachDesktopListeners();
    }
  }

  syncDeviceMode();
  window.addEventListener(
    'resize',
    () => {
      if (resizeRaf !== null) return;
      resizeRaf = requestAnimationFrame(() => {
        resizeRaf = null;
        syncDeviceMode();
      });
    },
    { passive: true }
  );
  mobileOrTouchQuery.addEventListener?.('change', syncDeviceMode);
  desktopMouseQuery.addEventListener?.('change', syncDeviceMode);
}

/* -------------------------------------------------------------
 * 7. Animated Metric Counters (requestAnimationFrame + auto-disconnect)
 * ------------------------------------------------------------- */
function initCounters() {
  const counterElements = document.querySelectorAll('.counter-value');
  if (!counterElements.length) return;
  let animated = false;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting && !animated) {
        animated = true;
        observer.disconnect();
        const duration = 1600;
        const startTime = performance.now();

        counterElements.forEach((counter) => {
          const target = parseInt(counter.getAttribute('data-target'), 10) || 0;

          function tick(now) {
            const progress = Math.min((now - startTime) / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            counter.textContent = Math.round(eased * target);
            if (progress < 1) {
              requestAnimationFrame(tick);
            } else {
              counter.textContent = target;
            }
          }
          requestAnimationFrame(tick);
        });
      }
    });
  }, { threshold: 0.3 });

  const statsSection = document.getElementById('stats-section');
  if (statsSection) observer.observe(statsSection);
}

/* -------------------------------------------------------------
 * 8. FAQ Accordion
 * ------------------------------------------------------------- */
function initFaqAccordion() {
  const faqItems = document.querySelectorAll('.faq-item');

  faqItems.forEach(item => {
    const trigger = item.querySelector('.faq-trigger');
    const content = item.querySelector('.faq-content');
    const icon = item.querySelector('.faq-icon');

    if (!trigger || !content) return;

    trigger.addEventListener('click', () => {
      const isOpen = !content.classList.contains('hidden');

      // Close all other accordions
      faqItems.forEach(otherItem => {
        if (otherItem !== item) {
          otherItem.querySelector('.faq-content')?.classList.add('hidden');
          otherItem.querySelector('.faq-icon')?.classList.remove('rotate-180');
          otherItem.classList.remove('border-purple-500/50');
        }
      });

      if (isOpen) {
        content.classList.add('hidden');
        if (icon) icon.classList.remove('rotate-180');
        item.classList.remove('border-purple-500/50');
      } else {
        content.classList.remove('hidden');
        if (icon) icon.classList.add('rotate-180');
        item.classList.add('border-purple-500/50');
      }
    });
  });
}

/* -------------------------------------------------------------
 * 9. Contact Form, Toast Notification & WhatsApp Integration
 * ------------------------------------------------------------- */
function initContactForm() {
  const form = document.getElementById('contact-form');
  const toast = document.getElementById('toast-notification');
  const whatsappQuickBtn = document.getElementById('whatsapp-quick-cta');

  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();

      const nameInput = document.getElementById('form-name') || form.querySelector('input[type="text"]');
      const emailInput = document.getElementById('form-email') || form.querySelector('input[type="email"]');
      const messageInput = document.getElementById('form-message') || form.querySelector('textarea');

      const name = nameInput?.value.trim();
      const email = emailInput?.value.trim();
      const message = messageInput?.value.trim();

      if (!name || !email || !message) {
        alert('Por favor, completa los campos requeridos.');
        return;
      }

      const submitBtn = form.querySelector('button[type="submit"]');
      const originalText = submitBtn.innerHTML;

      submitBtn.disabled = true;
      submitBtn.innerHTML = `
        <svg class="animate-spin -ml-1 mr-2 h-4 w-4 text-white inline-block" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
          <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
          <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"></path>
        </svg>
        Enviando solicitud...
      `;

      setTimeout(() => {
        submitBtn.disabled = false;
        submitBtn.innerHTML = originalText;
        form.reset();

        if (toast) {
          toast.classList.add('show');
          setTimeout(() => {
            toast.classList.remove('show');
          }, 5000);
        }
      }, 1200);
    });
  }

  // Dynamic WhatsApp quick action
  if (whatsappQuickBtn) {
    whatsappQuickBtn.addEventListener('click', () => {
      const phoneNumber = '584142179693';
      const defaultMsg = encodeURIComponent('¡Hola zeearmy! Me gustaría cotizar un proyecto de Desarrollo Web a medida.');
      window.open(`https://wa.me/${phoneNumber}?text=${defaultMsg}`, '_blank');
    });
  }
}

/* -------------------------------------------------------------
 * 10. Smooth Scroll Reveal for Editorial & Home Sections
 * ------------------------------------------------------------- */
function initScrollReveal() {
  const revealElements = document.querySelectorAll('.reveal-on-scroll');
  if (!revealElements.length) return;

  const prefersReducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    revealElements.forEach((el) => el.classList.add('is-visible'));
    return;
  }

  document.documentElement.classList.add('js-reveal-ready');

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.14, rootMargin: '0px 0px -40px 0px' }
  );

  revealElements.forEach((el) => observer.observe(el));
}
