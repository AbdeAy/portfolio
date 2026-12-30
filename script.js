(() => {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isTouchDevice = window.matchMedia('(pointer: coarse)').matches;

  /* -----------------------------------------
     1. Profile Image Fallback (PNG / png / monogram)
     ----------------------------------------- */
  const profileImg = document.getElementById('profileImg');
  if (profileImg) {
    let triedLowercase = false;
    profileImg.addEventListener('error', () => {
      if (!triedLowercase) {
        triedLowercase = true;
        profileImg.src = 'profile.png';
      } else {
        profileImg.parentElement.classList.add('show-fallback');
      }
    });
  }

  /* -----------------------------------------
     2. Navbar Scroll State & Scroll Progress
     ----------------------------------------- */
  const navbar = document.getElementById('navbar');
  const scrollProgress = document.getElementById('scrollProgress');

  const updateScrollUI = () => {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;

    if (scrollProgress) {
      scrollProgress.style.width = `${Math.min(100, Math.max(0, progress))}%`;
    }
    if (navbar) {
      navbar.classList.toggle('scrolled', scrollTop > 24);
    }
  };

  window.addEventListener('scroll', updateScrollUI, { passive: true });
  updateScrollUI();

  /* -----------------------------------------
     3. Active Section Indicator in Navbar
     ----------------------------------------- */
  const navLinks = Array.from(document.querySelectorAll('.nav-link[data-section]'));
  const navIndicator = document.getElementById('navIndicator');
  const sections = navLinks
    .map((link) => document.getElementById(link.dataset.section))
    .filter(Boolean);

  const moveIndicator = (targetLink) => {
    if (!navIndicator || !targetLink) return;
    const parentRect = targetLink.parentElement.getBoundingClientRect();
    const linkRect = targetLink.getBoundingClientRect();
    navIndicator.style.width = `${linkRect.width}px`;
    navIndicator.style.transform = `translateX(${linkRect.left - parentRect.left}px)`;
    navIndicator.style.opacity = '1';
  };

  const setActiveSection = (id) => {
    let activeLink = null;
    navLinks.forEach((link) => {
      const isActive = link.dataset.section === id;
      link.classList.toggle('active', isActive);
      if (isActive) activeLink = link;
    });
    if (activeLink) {
      moveIndicator(activeLink);
    } else if (navIndicator) {
      navIndicator.style.opacity = '0';
    }
  };

  const sectionObserver = new IntersectionObserver(
    (entries) => {
      const visible = entries
        .filter((entry) => entry.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
      if (visible.length > 0) {
        setActiveSection(visible[0].target.id);
      } else if (window.scrollY < 260) {
        setActiveSection(null);
      }
    },
    { rootMargin: '-30% 0px -45% 0px', threshold: [0.15, 0.4, 0.7] }
  );

  sections.forEach((section) => sectionObserver.observe(section));

  window.addEventListener('resize', () => {
    const active = navLinks.find((l) => l.classList.contains('active'));
    if (active) moveIndicator(active);
  });

  /* -----------------------------------------
     4. Mobile Menu Drawer
     ----------------------------------------- */
  const menuToggle = document.getElementById('menuToggle');
  const mobileMenu = document.getElementById('mobileMenu');

  if (menuToggle && mobileMenu) {
    const closeMenu = () => {
      menuToggle.setAttribute('aria-expanded', 'false');
      mobileMenu.hidden = true;
    };

    menuToggle.addEventListener('click', () => {
      const expanded = menuToggle.getAttribute('aria-expanded') === 'true';
      menuToggle.setAttribute('aria-expanded', String(!expanded));
      mobileMenu.hidden = expanded;
    });

    mobileMenu.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', closeMenu);
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeMenu();
    });
  }

  /* -----------------------------------------
     5. Scroll-Triggered Reveal Animations
     ----------------------------------------- */
  const reveals = document.querySelectorAll('.reveal');
  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    reveals.forEach((el) => el.classList.add('is-visible'));
  } else {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );
    reveals.forEach((el) => revealObserver.observe(el));
  }

  /* -----------------------------------------
     6. Smooth Cursor Spotlight Effect
     ----------------------------------------- */
  const spotlight = document.getElementById('cursorSpotlight');
  if (spotlight && !isTouchDevice && !prefersReducedMotion) {
    let mouseX = window.innerWidth / 2;
    let mouseY = window.innerHeight / 2;
    let currentX = mouseX;
    let currentY = mouseY;
    let rafId = null;

    const animateSpotlight = () => {
      currentX += (mouseX - currentX) * 0.12;
      currentY += (mouseY - currentY) * 0.12;
      spotlight.style.transform = `translate3d(${currentX}px, ${currentY}px, 0) translate(-50%, -50%)`;
      if (Math.abs(mouseX - currentX) > 0.2 || Math.abs(mouseY - currentY) > 0.2) {
        rafId = requestAnimationFrame(animateSpotlight);
      } else {
        rafId = null;
      }
    };

    window.addEventListener('pointermove', (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      spotlight.classList.add('is-visible');
      if (!rafId) rafId = requestAnimationFrame(animateSpotlight);
    }, { passive: true });

    document.addEventListener('mouseleave', () => {
      spotlight.classList.remove('is-visible');
    });
  }

  /* -----------------------------------------
     7. 3D Tilt & Glowing Border Tracking on Cards
     ----------------------------------------- */
  const tiltCards = document.querySelectorAll('.tilt-card');
  if (!isTouchDevice && !prefersReducedMotion) {
    tiltCards.forEach((card) => {
      const mockupFrame = card.querySelector('.mockup-frame');
      const isProjectCard = card.classList.contains('project-card');

      let targetRx = 0;
      let targetRy = 0;
      let currentRx = 0;
      let currentRy = 0;
      let targetLift = 0;
      let currentLift = 0;
      let rafId = null;

      const updateMockupTilt = () => {
        currentRx += (targetRx - currentRx) * 0.12;
        currentRy += (targetRy - currentRy) * 0.12;
        currentLift += (targetLift - currentLift) * 0.12;

        if (mockupFrame) {
          mockupFrame.style.transform =
            `rotateX(${currentRx.toFixed(2)}deg) rotateY(${currentRy.toFixed(2)}deg) translate3d(0, ${currentLift.toFixed(2)}px, 0)`;
        }

        const stillMoving =
          Math.abs(targetRx - currentRx) > 0.03 ||
          Math.abs(targetRy - currentRy) > 0.03 ||
          Math.abs(targetLift - currentLift) > 0.03;

        if (stillMoving) {
          rafId = requestAnimationFrame(updateMockupTilt);
        } else {
          rafId = null;
          if (targetRx === 0 && targetRy === 0 && targetLift === 0 && mockupFrame) {
            mockupFrame.style.transform = '';
          }
        }
      };

      card.addEventListener('pointermove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        card.style.setProperty('--mx', `${x}px`);
        card.style.setProperty('--my', `${y}px`);

        const rotateY = ((x / rect.width) - 0.5) * (isProjectCard ? 4.5 : 6);
        const rotateX = ((y / rect.height) - 0.5) * (isProjectCard ? -4.5 : -6);
        card.style.transform = `perspective(950px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translateY(-2px)`;

        if (mockupFrame) {
          const mRect = mockupFrame.getBoundingClientRect();
          const mx = e.clientX - mRect.left;
          const my = e.clientY - mRect.top;
          const pctX = Math.min(100, Math.max(0, (mx / mRect.width) * 100));
          const pctY = Math.min(100, Math.max(0, (my / mRect.height) * 100));

          mockupFrame.style.setProperty('--gx', `${pctX.toFixed(1)}%`);
          mockupFrame.style.setProperty('--gy', `${pctY.toFixed(1)}%`);

          targetRy = ((pctX / 100) - 0.5) * 11;
          targetRx = ((pctY / 100) - 0.5) * -10;
          targetLift = -5;
          if (!rafId) rafId = requestAnimationFrame(updateMockupTilt);
        }
      });

      card.addEventListener('pointerleave', () => {
        card.style.transform = '';
        if (mockupFrame) {
          targetRx = 0;
          targetRy = 0;
          targetLift = 0;
          if (!rafId) rafId = requestAnimationFrame(updateMockupTilt);
        }
      });
    });
  }

  /* -----------------------------------------
     8. Subtle Magnetic Hover on Primary Buttons
     ----------------------------------------- */
  if (!isTouchDevice && !prefersReducedMotion) {
    document.querySelectorAll('.magnetic').forEach((el) => {
      el.addEventListener('pointermove', (e) => {
        const rect = el.getBoundingClientRect();
        const relX = e.clientX - rect.left - rect.width / 2;
        const relY = e.clientY - rect.top - rect.height / 2;
        el.style.transform = `translate3d(${(relX * 0.12).toFixed(1)}px, ${(relY * 0.16).toFixed(1)}px, 0)`;
      });
      el.addEventListener('pointerleave', () => {
        el.style.transform = '';
      });
    });
  }

  /* -----------------------------------------
     9. One-Click Copy-to-Clipboard + Toast
     ----------------------------------------- */
  const toast = document.getElementById('toast');
  const toastMessage = document.getElementById('toastMessage');
  let toastTimer = null;

  const showToast = (message) => {
    if (!toast || !toastMessage) return;
    toastMessage.textContent = message;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.classList.remove('show');
    }, 2400);
  };

  const fallbackCopy = (text) => {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    try {
      document.execCommand('copy');
      return true;
    } catch {
      return false;
    } finally {
      document.body.removeChild(textarea);
    }
  };

  document.querySelectorAll('.copy-btn').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const value = btn.dataset.copy;
      const label = btn.dataset.label || 'Value';
      let copied = false;

      if (navigator.clipboard && window.isSecureContext) {
        try {
          await navigator.clipboard.writeText(value);
          copied = true;
        } catch {
          copied = fallbackCopy(value);
        }
      } else {
        copied = fallbackCopy(value);
      }

      if (copied) {
        btn.classList.add('copied');
        showToast(`${label} copied to clipboard`);
        setTimeout(() => btn.classList.remove('copied'), 1800);
      } else {
        showToast('Could not copy automatically');
      }
    });
  });

  /* -----------------------------------------
     10. Case Study Modal (Accessible Open / Close)
     ----------------------------------------- */
  let activeModal = null;
  let lastTrigger = null;

  const closeModal = () => {
    if (!activeModal) return;
    const modal = activeModal;
    modal.classList.remove('is-open');
    document.body.classList.remove('modal-open');
    setTimeout(() => {
      modal.hidden = true;
    }, 260);
    if (lastTrigger) lastTrigger.focus();
    activeModal = null;
    lastTrigger = null;
  };

  document.querySelectorAll('[data-open-modal]').forEach((trigger) => {
    trigger.addEventListener('click', () => {
      const target = document.getElementById(trigger.dataset.openModal);
      if (!target) return;
      lastTrigger = trigger;
      activeModal = target;
      target.hidden = false;
      document.body.classList.add('modal-open');
      requestAnimationFrame(() => {
        target.classList.add('is-open');
        const closeBtn = target.querySelector('[data-close-modal]');
        if (closeBtn) closeBtn.focus();
      });
    });
  });

  document.querySelectorAll('.modal-backdrop').forEach((backdrop) => {
    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop) closeModal();
    });
    backdrop.querySelectorAll('[data-close-modal]').forEach((btn) => {
      btn.addEventListener('click', closeModal);
    });
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && activeModal) {
      closeModal();
    }
  });

  /* -----------------------------------------
     11. Project Preview Toggle Tabs (Main / Admin)
     ----------------------------------------- */
  document.querySelectorAll('.mockup-frame').forEach((frame) => {
    const tabs = frame.querySelectorAll('.preview-tab[data-preview-target]');
    if (!tabs.length) return;

    const urlText = frame.querySelector('[data-url-text]');
    const panes = frame.querySelectorAll('.preview-pane');

    // Graceful fallback when an optional screenshot isn't present yet
    panes.forEach((pane) => {
      const fallbackId = pane.dataset.fallback;
      if (!fallbackId) return;
      const fallbackEl = document.getElementById(fallbackId);
      const showFallback = () => {
        pane.dataset.missing = 'true';
        if (fallbackEl && pane.classList.contains('is-active')) {
          fallbackEl.hidden = false;
        }
      };
      pane.addEventListener('error', showFallback);
      if (pane.complete && pane.naturalWidth === 0) showFallback();
    });

    tabs.forEach((tab) => {
      tab.addEventListener('click', (e) => {
        e.stopPropagation();
        const targetId = tab.dataset.previewTarget;

        tabs.forEach((t) => {
          const active = t === tab;
          t.classList.toggle('is-active', active);
          t.setAttribute('aria-selected', String(active));
        });

        panes.forEach((pane) => {
          const active = pane.id === targetId;
          pane.classList.toggle('is-active', active);
          const fallbackEl = pane.dataset.fallback ? document.getElementById(pane.dataset.fallback) : null;
          if (fallbackEl) {
            fallbackEl.hidden = !(active && pane.dataset.missing === 'true');
          }
        });

        if (urlText && tab.dataset.previewUrl) {
          urlText.textContent = tab.dataset.previewUrl;
        }
      });
    });
  });
})();
