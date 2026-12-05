/**
 * Portfolio Application Engine - Lê Đức Việt
 * Features:
 * - Dynamic i18n Language Switcher (VI / EN)
 * - Interactive Ambient Canvas Particle Constellation
 * - Custom Cursor Halo
 * - Animated Number Counters (IntersectionObserver)
 * - Interactive Project Filtering & 3D Tilt Effect
 * - Full Case Study Popup Modal
 * - Interactive Contact Form & Toast Feedback
 * - Navbar ScrollSpy & Mobile Menu
 */

(function () {
  'use strict';

  // --- ZOOM-LOCK GUARD (blocks accidental Ctrl/Cmd + Wheel, Ctrl/Cmd + +/-/0, and pinch-zoom) ---
  window.addEventListener('wheel', (e) => {
    if (e.ctrlKey || e.metaKey) {
      e.preventDefault();
    }
  }, { passive: false });

  window.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && ['+', '=', '-', '_', '0'].includes(e.key)) {
      e.preventDefault();
    }
  }, { passive: false });

  ['gesturestart', 'gesturechange', 'gestureend'].forEach((evt) => {
    document.addEventListener(evt, (e) => e.preventDefault(), { passive: false });
  });

  // --- STATE MANAGEMENT ---
  // Temporarily lock Light Mode (flip to false to re-enable Dark Neon style)
  const FORCE_LIGHT_THEME = true;
  let currentLang = localStorage.getItem('viet_portfolio_lang') || 'vi';
  let currentTheme = FORCE_LIGHT_THEME ? 'light' : (localStorage.getItem('viet_portfolio_theme') || 'dark');
  let activeFilter = 'all';
  let currentOpenProjectId = null;

  // --- DOM REFERENCES ---
  const navbar = document.getElementById('navbar');
  const navMenu = document.getElementById('nav-menu');
  const mobileToggle = document.getElementById('mobile-toggle');
  const langToggle = document.getElementById('lang-toggle');
  const themeToggleBtn = document.getElementById('theme-toggle-btn');
  const cursorGlow = document.getElementById('cursor-glow');
  const ambientCanvas = document.getElementById('ambient-canvas');

  const statsStrip = document.getElementById('stats-strip');
  const aboutValues = document.getElementById('about-values');
  const servicesGrid = document.getElementById('services-grid');
  const projectFilters = document.getElementById('project-filters');
  const projectsGrid = document.getElementById('projects-grid');
  const skillsGrid = document.getElementById('skills-grid');
  const journeyTimeline = document.getElementById('journey-timeline');


  const modalBackdrop = document.getElementById('case-study-modal');
  const modalCloseBtn = document.getElementById('modal-close-btn');
  const modalImg = document.getElementById('modal-img');
  const modalCategory = document.getElementById('modal-category');
  const modalHeroMetric = document.getElementById('modal-hero-metric');
  const modalTitle = document.getElementById('modal-title');
  const modalMetricsGrid = document.getElementById('modal-metrics-grid');
  const modalObjective = document.getElementById('modal-objective');
  const modalStrategyList = document.getElementById('modal-strategy-list');
  const modalTagsRow = document.getElementById('modal-tags-row');
  const modalChallengeTitle = document.getElementById('modal-challenge-title');
  const modalStrategyTitle = document.getElementById('modal-strategy-title');
  const modalResultsTitle = document.getElementById('modal-results-title');
  const modalRoleRow = document.getElementById('modal-role-row');
  const modalLearningsSection = document.getElementById('modal-learnings-section');
  const modalLearningsList = document.getElementById('modal-learnings-list');
  const modalLearningsTitle = document.getElementById('modal-learnings-title');

  // --- HELPER: GET LOCALIZED DATA ---
  function getDict() {
    return PORTFOLIO_DATA[currentLang] || PORTFOLIO_DATA.vi;
  }

  // --- 1. INTERNATIONALIZATION (I18N) ENGINE ---
  function updateStaticTranslations() {
    const dict = getDict();
    document.documentElement.lang = currentLang;

    // Update all elements with data-i18n
    const elements = document.querySelectorAll('[data-i18n]');
    elements.forEach(el => {
      const key = el.getAttribute('data-i18n');
      const keys = key.split('.');
      let val = dict;
      for (const k of keys) {
        if (val && val[k] !== undefined) {
          val = val[k];
        } else {
          val = null;
          break;
        }
      }
      if (val !== null && typeof val === 'string') {
        if (key === 'nav.cta') {
          el.innerHTML = `<i class="ri-file-download-line"></i> ${val}`;
        } else if (key === 'hero.btnProjects') {
          el.innerHTML = `<i class="ri-fire-line"></i> ${val}`;
        } else if (key === 'hero.btnContact') {
          el.innerHTML = `<i class="ri-chat-smile-2-line"></i> ${val}`;
        } else {
          // (footer.backToTop is a <span> inside a link that already has its arrow icon)
          el.textContent = val;
        }
      }
    });

    // Update Language Toggle buttons
    document.querySelectorAll('.lang-btn').forEach(btn => {
      if (btn.getAttribute('data-lang') === currentLang) {
        btn.classList.add('active');
      } else {
        btn.classList.remove('active');
      }
    });

    // Update Hero Avatar Images (classic dark + compact light) from data if present
    if (dict.hero && dict.hero.avatar) {
      document.querySelectorAll('.avatar-wrapper img').forEach(avatarEl => {
        avatarEl.src = dict.hero.avatar;
      });
    }

    // Modal Titles
    if (modalChallengeTitle) {
      modalChallengeTitle.innerHTML = `<i class="ri-focus-3-line"></i> ${dict.modal.challengeTitle}`;
    }
    if (modalStrategyTitle) {
      modalStrategyTitle.innerHTML = `<i class="ri-list-check-2"></i> ${dict.modal.strategyTitle}`;
    }
    if (modalResultsTitle && dict.modal.resultsTitle) {
      modalResultsTitle.innerHTML = `<i class="ri-trophy-line"></i> ${dict.modal.resultsTitle}`;
    }
    if (modalLearningsTitle && dict.modal.learningsTitle) {
      modalLearningsTitle.innerHTML = `<i class="ri-lightbulb-flash-line"></i> ${dict.modal.learningsTitle}`;
    }
  }

  // --- 2. RENDER DYNAMIC SECTIONS ---

  // Stats Counters (WASP Minimalist KPI Strip with Fine-Line Icons)
  function renderStats() {
    const dict = getDict();
    statsStrip.innerHTML = '';
    const statIcons = [
      'ri-funds-box-line',
      'ri-stack-line',
      'ri-chat-check-line',
      'ri-line-chart-line'
    ];
    dict.hero.stats.forEach((st, idx) => {
      const item = document.createElement('div');
      item.className = 'stat-item';
      item.innerHTML = `
        <div class="stat-icon-wasp" aria-hidden="true">
          <i class="${statIcons[idx] || 'ri-pulse-line'}"></i>
        </div>
        <div class="stat-text-wasp">
          <div class="stat-number">
            ${st.prefix || ''}<span class="counter" data-target="${st.value}">0</span>${st.suffix}
          </div>
          <div class="stat-label">${st.label}</div>
        </div>
      `;
      statsStrip.appendChild(item);
    });
    initCounters();
  }

  // About Core Values
  function renderAboutValues() {
    const dict = getDict();
    aboutValues.innerHTML = '';
    const icons = ['ri-radar-fill', 'ri-movie-fill', 'ri-rocket-2-fill'];
    dict.about.coreValues.forEach((val, idx) => {
      const card = document.createElement('div');
      card.className = 'value-card';
      card.innerHTML = `
        <div class="value-icon"><i class="${icons[idx] || 'ri-check-line'}"></i></div>
        <div class="value-content">
          <h3>${val.title}</h3>
          <p>${val.desc}</p>
        </div>
      `;
      aboutValues.appendChild(card);
    });
  }

  // Services
  function renderServices() {
    const dict = getDict();
    servicesGrid.innerHTML = '';
    dict.services.items.forEach(srv => {
      const card = document.createElement('div');
      card.className = 'service-card';
      const deliverablesHtml = srv.deliverables.map(d => `
        <div class="deliverable-item">
          <i class="ri-check-double-line"></i>
          <span>${d}</span>
        </div>
      `).join('');

      card.innerHTML = `
        <div class="service-header">
          <div class="service-icon-box"><i class="${srv.icon}"></i></div>
          <h3 class="service-title">${srv.title}</h3>
        </div>
        <p class="service-desc">${srv.desc}</p>
        <div class="service-deliverables">
          ${deliverablesHtml}
        </div>
      `;
      servicesGrid.appendChild(card);
    });
  }

  // Project Filters
  function renderProjectFilters() {
    const dict = getDict();
    projectFilters.innerHTML = '';

    // "All" filter button
    const allBtn = document.createElement('button');
    allBtn.className = `filter-btn ${activeFilter === 'all' ? 'active' : ''}`;
    allBtn.setAttribute('data-filter', 'all');
    allBtn.textContent = dict.projects.filterAll;
    projectFilters.appendChild(allBtn);

    // Categories
    for (const [key, label] of Object.entries(dict.projects.filterCategories)) {
      const btn = document.createElement('button');
      btn.className = `filter-btn ${activeFilter === key ? 'active' : ''}`;
      btn.setAttribute('data-filter', key);
      btn.textContent = label;
      projectFilters.appendChild(btn);
    }

    // Attach click events
    projectFilters.querySelectorAll('.filter-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        projectFilters.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        activeFilter = btn.getAttribute('data-filter');
        renderProjects();
      });
    });
  }

  // Helper: Robust Category Matcher for Filtering
  function isProjectMatchingFilter(project, filterKey, filterCategories) {
    if (!filterKey || filterKey === 'all') return true;
    if (!project || !project.category) return false;

    const norm = (s) => (s || '').toString().toLowerCase().replace(/[^a-z0-9]/g, '');
    const projCatNorm = norm(project.category);
    const filterKeyNorm = norm(filterKey);
    const filterLabelNorm = norm(filterCategories && filterCategories[filterKey]);

    // 1. Direct key match: 'campaign' === 'campaign'
    if (projCatNorm === filterKeyNorm) return true;

    // 2. Direct label match: 'digitalcampaign' === 'digitalcampaign'
    if (filterLabelNorm && projCatNorm === filterLabelNorm) return true;

    // 3. Category alias mapping
    const aliases = {
      automation: ['automation', 'aicrmautomation', 'ai', 'crm', 'chatbot', 'zalominiapp', 'loyalty', 'qrcode'],
      campaign: ['campaign', 'digitalcampaign', 'digital', 'chiendich'],
      content: ['content', 'viralvideomedia', 'viralvideo', 'media', 'video', 'noidung'],
      growth: ['growth', 'brandgrowth', 'brand', 'branding', 'thuonghieu'],
      performance: ['performance', 'performanceads', 'ads', 'performancemarketing', 'quangcao'],
      planning: ['planning', 'marketplanning', 'omnichannel', 'kehoach'],
      ecommerce: ['ecommerce', 'tiktokshop', 'shopee', 'thuongmaidientu'],
      affiliate: ['affiliate', 'koc', 'kol', 'influencer']
    };

    const targetAliases = aliases[filterKey] || [filterKeyNorm];
    return targetAliases.some(alias => projCatNorm === alias || projCatNorm.includes(alias) || alias.includes(projCatNorm));
  }

  // Projects Radial Fanning Card Wheel Showcase (Continuous 60fps Editorial Turntable!)
  const wheelState = {
    pos: 0,
    target: 0,
    vel: 0,
    mode: 'cruise', // 'cruise' (continuous slow spin like video!) | 'snap' (spring to chosen card)
    cruiseSpeed: 0.28, // Cards per second in continuous auto-rotation
    lastFrameTime: 0,
    count: 0,
    projects: [],
    cards: [],
    rafId: null,
    resumeTimer: null,
    hoveredCard: null,
    isDragging: false,
    dragMoved: false,
    dragStartX: 0,
    dragLastX: 0,
    dragLastTime: 0,
    dragVelocity: 0,
    dialRingEl: null,
    dialIndexEl: null,
    dialNameEl: null,
    dialHintEl: null,
    prevBtn: null,
    nextBtn: null,
    eventsBound: false
  };

  function getWheelMetrics() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    const rem = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
    if (w <= 600) {
      return { radius: 44 * rem, stepDeg: 17, liftY: 1.0 * rem };
    }
    if (h <= 720) {
      return { radius: 80 * rem, stepDeg: 13.0, liftY: 1.15 * rem };
    }
    if (h <= 840 || w <= 1200) {
      return { radius: 86 * rem, stepDeg: 13.0, liftY: 1.4 * rem };
    }
    return { radius: 96 * rem, stepDeg: 12.5, liftY: 1.75 * rem };
  }

  function isProjectsTabVisible() {
    if (document.hidden) return false;
    if (document.body.classList.contains('editor-mode-active')) return false;
    const modal = document.getElementById('case-study-modal');
    if (modal && modal.classList.contains('open')) return false;
    const sec = document.getElementById('projects');
    if (sec && document.body.classList.contains('h-mode') && !sec.classList.contains('is-active')) {
      return false;
    }
    return true;
  }

  function clearWheelResumeTimer() {
    if (wheelState.resumeTimer) {
      clearTimeout(wheelState.resumeTimer);
      wheelState.resumeTimer = null;
    }
  }

  function scheduleWheelCruise(delayMs) {
    clearWheelResumeTimer();
    if (wheelState.count <= 1) return;
    wheelState.resumeTimer = setTimeout(() => {
      if (!wheelState.isDragging && !wheelState.hoveredCard) {
        wheelState.mode = 'cruise';
        wheelState.lastFrameTime = performance.now();
        wakeWheel();
      }
    }, delayMs !== undefined ? delayMs : 1600);
  }

  function wrapWheelIndex(idx, n) {
    if (n <= 0) return 0;
    return ((idx % n) + n) % n;
  }

  function shortestWheelDelta(cardIdx, pos, n) {
    if (n < 4) return cardIdx - pos;
    const d = cardIdx - pos;
    // True mathematical positive modulo so infinite spinning in either direction (+/- 1000 turns) never glitches!
    return ((((d + n * 0.5) % n) + n) % n) - n * 0.5;
  }

  function updateWheelVisuals() {
    const n = wheelState.count;
    if (n === 0) return;

    const { radius, stepDeg, liftY } = getWheelMetrics();
    const activeIdx = n >= 4
      ? wrapWheelIndex(Math.round(wheelState.pos), n)
      : Math.max(0, Math.min(n - 1, Math.round(wheelState.pos)));

    wheelState.cards.forEach((card, i) => {
      const delta = shortestWheelDelta(i, wheelState.pos, n);
      const absD = Math.abs(delta);
      const thetaDeg = delta * stepDeg;
      const thetaRad = (thetaDeg * Math.PI) / 180;

      const arcX = Math.sin(thetaRad) * radius;
      const arcY = (1 - Math.cos(thetaRad)) * radius;

      const centerFocus = Math.max(0, 1 - absD);
      const popY = -liftY * centerFocus * centerFocus;
      const scale = 0.88 + 0.16 * centerFocus;
      const zIdx = Math.round(60 - absD * 12);

      // Smoothly hide cards wrapped behind the bottom of the wheel (wide panoramic arc shows 7 cards cleanly!)
      let opacity = 1;
      if (absD > 3.15) {
        opacity = Math.max(0, 1 - (absD - 3.15) / 0.55);
      }

      card.style.transform = `translate3d(${arcX.toFixed(1)}px, ${(arcY + popY).toFixed(1)}px, 0) rotate(${thetaDeg.toFixed(2)}deg) scale(${scale.toFixed(3)})`;
      card.style.zIndex = String(zIdx);
      card.style.opacity = opacity.toFixed(3);
      card.style.pointerEvents = opacity > 0.25 ? 'auto' : 'none';
      card.classList.toggle('is-wheel-active', i === activeIdx && absD < 0.45);
    });

    // Rotate the circular dial typography ring in exact lockstep with the card wheel!
    if (wheelState.dialRingEl) {
      const ringDeg = -wheelState.pos * stepDeg;
      wheelState.dialRingEl.style.transform = `rotate(${ringDeg.toFixed(2)}deg)`;
    }

    // Update fixed 12-o'clock active project readout on the dial hub
    const activeProj = wheelState.projects[activeIdx];
    if (activeProj) {
      if (wheelState.dialIndexEl) {
        const pad = (v) => String(v).padStart(2, '0');
        wheelState.dialIndexEl.textContent = `${pad(activeIdx + 1)} / ${pad(n)}`;
      }
      if (wheelState.dialNameEl) {
        wheelState.dialNameEl.textContent = activeProj.client || activeProj.title;
      }
    }

    if (wheelState.prevBtn && wheelState.nextBtn) {
      const disableEnds = n < 4;
      wheelState.prevBtn.disabled = disableEnds && Math.round(wheelState.target) <= 0;
      wheelState.nextBtn.disabled = disableEnds && Math.round(wheelState.target) >= n - 1;
    }
  }

  function stepWheelPhysics(now) {
    wheelState.rafId = null;
    if (wheelState.count === 0) return;

    const ts = now || performance.now();
    const dt = wheelState.lastFrameTime ? Math.min(0.05, (ts - wheelState.lastFrameTime) / 1000) : 0.016;
    wheelState.lastFrameTime = ts;

    if (!wheelState.isDragging) {
      const canCruise = wheelState.mode === 'cruise'
        && wheelState.count >= 4
        && !wheelState.hoveredCard
        && isProjectsTabVisible();

      if (canCruise) {
        // Continuous silky turntable rotation (visually spinning every frame like the reference video!)
        wheelState.pos += wheelState.cruiseSpeed * dt;
        wheelState.target = Math.round(wheelState.pos);
        wheelState.vel = 0;
        updateWheelVisuals();
        wheelState.rafId = requestAnimationFrame(stepWheelPhysics);
        return;
      }

      const diff = wheelState.target - wheelState.pos;
      // Silky cinematic turntable spring when snapping to a selected/hovered card
      wheelState.vel = wheelState.vel * 0.78 + diff * 0.13;
      wheelState.pos += wheelState.vel;

      const settled = Math.abs(diff) < 0.0008 && Math.abs(wheelState.vel) < 0.0008;
      if (settled) {
        wheelState.pos = wheelState.target;
        wheelState.vel = 0;
        updateWheelVisuals();
        // Keep checking gently while #projects is active in cruise mode (e.g. waiting for modal/hover to end)
        if (wheelState.mode === 'cruise' && wheelState.count >= 4 && !document.hidden) {
          wheelState.rafId = requestAnimationFrame(stepWheelPhysics);
        }
        return;
      }
      wheelState.rafId = requestAnimationFrame(stepWheelPhysics);
    }

    updateWheelVisuals();
  }

  function wakeWheel() {
    if (!wheelState.rafId) {
      wheelState.lastFrameTime = performance.now();
      wheelState.rafId = requestAnimationFrame(stepWheelPhysics);
    }
  }

  function spinWheelBy(deltaSteps) {
    const n = wheelState.count;
    if (n <= 1) return;
    clearWheelResumeTimer();
    wheelState.mode = 'snap';
    if (n >= 4) {
      wheelState.target = Math.round(wheelState.pos) + deltaSteps;
    } else {
      wheelState.target = Math.max(0, Math.min(n - 1, Math.round(wheelState.target) + deltaSteps));
    }
    wakeWheel();
    scheduleWheelCruise(2200);
  }

  function spinWheelToCard(cardIdx) {
    const n = wheelState.count;
    if (n <= 1) return;
    clearWheelResumeTimer();
    wheelState.mode = 'snap';
    const delta = shortestWheelDelta(cardIdx, wheelState.pos, n);
    wheelState.target = Math.round(wheelState.pos + delta);
    wakeWheel();
    scheduleWheelCruise(2200);
  }

  function bindWheelGlobalEvents() {
    if (wheelState.eventsBound) return;
    wheelState.eventsBound = true;

    window.addEventListener('pointermove', (e) => {
      if (!wheelState.isDragging || wheelState.count <= 1) return;
      const dx = e.clientX - wheelState.dragLastX;
      if (Math.abs(e.clientX - wheelState.dragStartX) > 7) {
        wheelState.dragMoved = true;
      }
      const now = performance.now();
      const dt = Math.max(8, now - wheelState.dragLastTime);
      const stepPx = window.innerWidth <= 600 ? 185 : 235;
      const deltaIdx = -dx / stepPx;

      wheelState.pos += deltaIdx;
      if (wheelState.count < 4) {
        wheelState.pos = Math.max(-0.28, Math.min(wheelState.count - 0.72, wheelState.pos));
      }
      wheelState.dragVelocity = (deltaIdx / dt) * 16;
      wheelState.dragLastX = e.clientX;
      wheelState.dragLastTime = now;
      updateWheelVisuals();
    }, { passive: true });

    const endDrag = () => {
      if (!wheelState.isDragging) return;
      wheelState.isDragging = false;
      projectsGrid.classList.remove('is-wheel-dragging');
      const momentum = Math.max(-1.6, Math.min(1.6, wheelState.dragVelocity * 4.5));
      let snap = Math.round(wheelState.pos + momentum);
      if (wheelState.count < 4) {
        snap = Math.max(0, Math.min(wheelState.count - 1, snap));
      }
      wheelState.mode = 'snap';
      wheelState.target = snap;
      wheelState.vel = wheelState.dragVelocity * 0.5;
      wakeWheel();
      scheduleWheelCruise(1800);
    };

    window.addEventListener('pointerup', endDrag);
    window.addEventListener('pointercancel', endDrag);
    window.addEventListener('resize', () => {
      if (wheelState.count > 0) updateWheelVisuals();
    });
    window.addEventListener('portfolio:tabchange', (e) => {
      if (e.detail && e.detail.id === 'projects') {
        wheelState.hoveredCard = null;
        wheelState.mode = 'cruise';
        updateWheelVisuals();
        wakeWheel();
      }
    });
  }

  function renderProjects() {
    const dict = getDict();
    if (wheelState.rafId) {
      cancelAnimationFrame(wheelState.rafId);
      wheelState.rafId = null;
    }

    projectsGrid.innerHTML = '';
    projectsGrid.classList.add('projects-wheel-stage');

    const filtered = activeFilter === 'all'
      ? dict.projects.list
      : dict.projects.list.filter(p => isProjectMatchingFilter(p, activeFilter, dict.projects.filterCategories));

    wheelState.projects = filtered;
    wheelState.count = filtered.length;
    wheelState.cards = [];
    wheelState.pos = 0;
    wheelState.target = 0;
    wheelState.vel = 0;
    wheelState.mode = 'cruise';
    wheelState.hoveredCard = null;
    clearWheelResumeTimer();

    if (filtered.length === 0) {
      const emptyItem = document.createElement('div');
      emptyItem.className = 'projects-wheel-empty';
      emptyItem.innerHTML = `
        <i class="ri-folder-open-line"></i>
        <p>${currentLang === 'en' ? 'No projects in this category' : 'Không có dự án nào trong mục này'}</p>
      `;
      projectsGrid.appendChild(emptyItem);
      return;
    }

    // Trackpad horizontal scroll support without hijacking vertical page scroll
    let wheelScrollCooldown = 0;
    projectsGrid.onwheel = (e) => {
      if (wheelState.count <= 1) return;
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY) && Math.abs(e.deltaX) > 12) {
        e.preventDefault();
        const now = performance.now();
        if (now - wheelScrollCooldown > 240) {
          wheelScrollCooldown = now;
          spinWheelBy(e.deltaX > 0 ? 1 : -1);
        }
      }
    };

    // Do NOT pause on the giant empty 100vw stage! Only pause when cursor hovers directly on an actual card.
    projectsGrid.onmouseenter = null;
    projectsGrid.onmouseleave = () => {
      wheelState.hoveredCard = null;
      if (!wheelState.isDragging && wheelState.count >= 4) {
        wheelState.mode = 'cruise';
        wakeWheel();
      }
    };

    // Pointer drag directly on the wheel stage (stops propagation so parallax-tabs horizontal swipe doesn't misfire!)
    projectsGrid.onpointerdown = (e) => {
      if (wheelState.count <= 1) return;
      if (e.target.closest('button, [contenteditable="true"], .editor-img-actions-wrap, .editor-img-btn')) return;
      e.stopPropagation();
      clearWheelResumeTimer();
      wheelState.mode = 'snap';
      wheelState.isDragging = true;
      wheelState.dragMoved = false;
      wheelState.dragStartX = e.clientX;
      wheelState.dragLastX = e.clientX;
      wheelState.dragLastTime = performance.now();
      wheelState.dragVelocity = 0;
      projectsGrid.classList.add('is-wheel-dragging');
    };
    projectsGrid.ontouchstart = (e) => { e.stopPropagation(); };
    projectsGrid.ontouchend = (e) => { e.stopPropagation(); };

    // Left / Right minimalist triangular edge controls (matches reference video!)
    const prevBtn = document.createElement('button');
    prevBtn.type = 'button';
    prevBtn.className = 'wheel-nav-btn wheel-nav-prev';
    prevBtn.setAttribute('aria-label', currentLang === 'en' ? 'Previous project' : 'Dự án trước');
    prevBtn.innerHTML = '<i class="ri-arrow-left-s-fill"></i>';
    prevBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      spinWheelBy(-1);
    });

    const nextBtn = document.createElement('button');
    nextBtn.type = 'button';
    nextBtn.className = 'wheel-nav-btn wheel-nav-next';
    nextBtn.setAttribute('aria-label', currentLang === 'en' ? 'Next project' : 'Dự án tiếp theo');
    nextBtn.innerHTML = '<i class="ri-arrow-right-s-fill"></i>';
    nextBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      spinWheelBy(1);
    });

    wheelState.prevBtn = prevBtn;
    wheelState.nextBtn = nextBtn;

    // Deck container where fanned vertical cards orbit around bottom center
    const deck = document.createElement('div');
    deck.className = 'projects-wheel-deck';

    // Alternating high-contrast editorial poster tones (matches reference video's crisp card separation!)
    const cardTones = ['card-tone-light', 'card-tone-dark', 'card-tone-slate', 'card-tone-light', 'card-tone-dark', 'card-tone-slate'];

    filtered.forEach((project, idx) => {
      const card = document.createElement('div');
      card.className = `project-card wheel-card ${cardTones[idx % cardTones.length]}`;
      card.setAttribute('data-id', project.id);

      const numStr = String(idx + 1).padStart(2, '0');
      const catLabel = dict.projects.filterCategories[project.category] || project.category;

      card.innerHTML = `
        <div class="project-media">
          <img src="${project.image}" alt="${project.title}" loading="lazy" draggable="false">
          <span class="wheel-card-index">${numStr}</span>
          <div class="project-overlay">
            <span class="project-hero-metric"><i class="ri-pulse-line"></i> ${project.heroMetric}</span>
          </div>
        </div>
        <div class="project-content">
          <div class="project-meta">
            <span class="project-category">${catLabel}</span>
            <span class="project-client">${project.client}</span>
          </div>
          <h3 class="project-title">${project.title}</h3>
          <p class="project-highlight">${project.highlight}</p>
          <div class="project-footer">
            <span class="view-detail-link">
              ${dict.projects.viewDetail} <i class="ri-arrow-right-up-line"></i>
            </span>
          </div>
        </div>
      `;

      // Pause rotation smoothly ONLY while cursor is directly hovering over this card (easy clicking!)
      card.addEventListener('mouseenter', () => {
        wheelState.hoveredCard = card;
        wheelState.target = wheelState.pos;
      });
      card.addEventListener('mouseleave', () => {
        if (wheelState.hoveredCard === card) {
          wheelState.hoveredCard = null;
          if (!wheelState.isDragging && wheelState.count >= 4) {
            wheelState.mode = 'cruise';
            wakeWheel();
          }
        }
      });

      card.addEventListener('click', (e) => {
        if (wheelState.dragMoved) {
          wheelState.dragMoved = false;
          return;
        }
        // Prevent opening modal if user is clicking an editable field or editor action button
        if (e.target.closest('[contenteditable="true"]') ||
            e.target.closest('.editor-img-actions-wrap') ||
            e.target.closest('.editor-img-btn')) {
          return;
        }

        const delta = shortestWheelDelta(idx, wheelState.pos, wheelState.count);
        const clickedCta = !!e.target.closest('.view-detail-link');

        // Clicking centered active card OR clicking "Xem chi tiết" button immediately opens existing modal!
        if (Math.abs(delta) < 0.35 || clickedCta) {
          openCaseStudyModal(project.id);
        } else {
          // Clicking a side card smoothly rotates it upright into center focus!
          spinWheelToCard(idx);
        }
      });

      deck.appendChild(card);
      wheelState.cards.push(card);
    });

    // Bottom massive panoramic sweeping rotating dial horizon (1900px circle -> spans wide edge-to-edge!)
    const dialHub = document.createElement('div');
    dialHub.className = 'wheel-dial-hub';
    const unitText = currentLang === 'en'
      ? 'CASE STUDIES  •  LE DUC VIET  •  PERFORMANCE & GROWTH  •  '
      : 'CASE STUDIES  •  LÊ ĐỨC VIỆT  •  PERFORMANCE & GROWTH  •  ';
    const ringText = unitText.repeat(10);

    dialHub.innerHTML = `
      <div class="wheel-dial-ring" aria-hidden="true">
        <svg viewBox="0 0 1900 1900" width="1900" height="1900">
          <defs>
            <path id="wheel-dial-text-path" d="M 950, 950 m -924, 0 a 924,924 0 1,1 1848,0 a 924,924 0 1,1 -1848,0" />
          </defs>
          <text class="wheel-dial-svg-text">
            <textPath href="#wheel-dial-text-path" startOffset="0%">${ringText}</textPath>
          </text>
        </svg>
      </div>
      <div class="wheel-dial-core">
        <span class="wheel-dial-pointer" aria-hidden="true"></span>
        <div class="wheel-dial-meta-row">
          <span class="wheel-dial-index">01 / ${String(filtered.length).padStart(2, '0')}</span>
          <span class="wheel-dial-sep">·</span>
          <span class="wheel-dial-name">${filtered[0].client || filtered[0].title}</span>
        </div>
      </div>
    `;

    wheelState.dialRingEl = dialHub.querySelector('.wheel-dial-ring');
    wheelState.dialIndexEl = dialHub.querySelector('.wheel-dial-index');
    wheelState.dialNameEl = dialHub.querySelector('.wheel-dial-name');
    wheelState.dialHintEl = null;

    projectsGrid.appendChild(deck);
    projectsGrid.appendChild(dialHub);
    if (filtered.length > 1) {
      projectsGrid.appendChild(prevBtn);
      projectsGrid.appendChild(nextBtn);
    }

    bindWheelGlobalEvents();
    updateWheelVisuals();
    if (filtered.length >= 4) {
      wheelState.mode = 'cruise';
      wakeWheel();
    }

    try {
      window.dispatchEvent(new CustomEvent('portfolio:rendered'));
    } catch (e) {}
  }

  // Skills
  function renderSkills() {
    const dict = getDict();
    skillsGrid.innerHTML = '';
    dict.skills.groups.forEach(group => {
      const card = document.createElement('div');
      card.className = 'skill-category-card';

      const itemsHtml = group.skills.map(sk => `
        <div class="skill-item-row">
          <div class="skill-item-left">
            <div class="skill-item-icon"><i class="${sk.icon || 'ri-checkbox-circle-line'}"></i></div>
            <span class="skill-name">${sk.name}</span>
          </div>
          <div class="skill-item-check"><i class="ri-checkbox-circle-fill"></i></div>
        </div>
      `).join('');

      card.innerHTML = `
        <div class="skill-cat-header">
          <div class="skill-cat-icon"><i class="${group.icon}"></i></div>
          <h3 class="skill-cat-title">${group.title}</h3>
        </div>
        <div class="skill-items-list">
          ${itemsHtml}
        </div>
      `;
      skillsGrid.appendChild(card);
    });
  }

  // Journey Timeline
  function renderJourney() {
    const dict = getDict();
    journeyTimeline.innerHTML = '';
    dict.journey.timeline.forEach(item => {
      const el = document.createElement('div');
      el.className = 'timeline-item';
      el.innerHTML = `
        <div class="timeline-dot"></div>
        <div class="timeline-content">
          <div class="timeline-header">
            <span class="timeline-year">${item.year}</span>
            <span class="timeline-company">${item.company}</span>
          </div>
          <h3 class="timeline-role">${item.role}</h3>
          <p class="timeline-desc">${item.desc}</p>
        </div>
      `;
      journeyTimeline.appendChild(el);
    });
  }



  // Refresh all components based on active language
  function renderAll() {
    updateStaticTranslations();
    renderStats();
    renderAboutValues();
    renderServices();
    renderProjectFilters();
    renderProjects();
    renderSkills();
    renderJourney();

    if (currentOpenProjectId) {
      openCaseStudyModal(currentOpenProjectId);
    }

    try {
      window.dispatchEvent(new CustomEvent('portfolio:rendered', { detail: { lang: currentLang } }));
    } catch (e) {}
  }

  // Expose global methods for Editor
  window.portfolioSetLanguage = function (lang) {
    if (lang && (lang === 'vi' || lang === 'en')) {
      currentLang = lang;
      localStorage.setItem('viet_portfolio_lang', currentLang);
      renderAll();
    }
  };
  window.portfolioGetCurrentLang = function () {
    return currentLang;
  };
  window.portfolioRenderAll = function () {
    renderAll();
  };
  window.portfolioGetCurrentOpenProjectId = function () {
    return currentOpenProjectId;
  };

  // --- THEME ENGINE (DARK / LIGHT) ---
  function applyTheme(theme) {
    if (FORCE_LIGHT_THEME) theme = 'light';
    currentTheme = theme;
    localStorage.setItem('viet_portfolio_theme', theme);
    document.documentElement.setAttribute('data-theme', theme);
    if (theme === 'light') {
      document.body.classList.add('light-theme');
    } else {
      document.body.classList.remove('light-theme');
    }

    if (themeToggleBtn) {
      themeToggleBtn.setAttribute('title', theme === 'light' ? 'Chuyển sang giao diện Tối' : 'Chuyển sang giao diện Sáng');
    }

    const editorThemeBtn = document.getElementById('editor-theme-btn');
    if (editorThemeBtn) {
      editorThemeBtn.innerHTML = theme === 'light' ? '<i class="ri-moon-line"></i>' : '<i class="ri-sun-line"></i>';
      editorThemeBtn.setAttribute('title', theme === 'light' ? 'Chuyển sang giao diện Tối' : 'Chuyển sang giao diện Sáng');
    }

    try {
      window.dispatchEvent(new CustomEvent('portfolio:themechange', { detail: { theme } }));
    } catch (e) {}
  }

  function toggleTheme() {
    if (FORCE_LIGHT_THEME) return;
    applyTheme(currentTheme === 'dark' ? 'light' : 'dark');
  }

  window.portfolioSetTheme = applyTheme;
  window.portfolioGetTheme = function () { return currentTheme; };
  window.portfolioToggleTheme = toggleTheme;

  // --- 3. CASE STUDY MODAL LOGIC ---
  function openCaseStudyModal(projectId) {
    const dict = getDict();
    const project = dict.projects.list.find(p => p.id === projectId);
    if (!project) return;

    currentOpenProjectId = projectId;
    modalBackdrop.setAttribute('data-current-project-id', projectId);
    modalImg.src = project.image;
    modalImg.alt = project.title;

    // Render interactive gallery tabs if project has multiple real data screenshots
    const modalImageBox = modalImg.closest('.modal-image-box');
    let galleryBar = modalBackdrop.querySelector('#modal-gallery-bar');
    if (!galleryBar && modalImageBox && modalImageBox.parentNode) {
      galleryBar = document.createElement('div');
      galleryBar.id = 'modal-gallery-bar';
      galleryBar.className = 'modal-gallery-bar';
      modalImageBox.parentNode.insertBefore(galleryBar, modalImageBox.nextSibling);
    }
    if (galleryBar) {
      galleryBar.innerHTML = '';
      if (Array.isArray(project.gallery) && project.gallery.length > 1) {
        if (modalImageBox) modalImageBox.classList.add('modal-image-box--contain');
        galleryBar.style.display = 'flex';
        project.gallery.forEach((item, idx) => {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'modal-gallery-tab' + (idx === 0 ? ' active' : '');
          btn.innerHTML = `
            <img src="${item.src}" alt="${item.label}" class="modal-gallery-thumb">
            <span>${item.label}</span>
          `;
          btn.addEventListener('click', () => {
            modalImg.src = item.src;
            modalImg.alt = item.label;
            galleryBar.querySelectorAll('.modal-gallery-tab').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
          });
          galleryBar.appendChild(btn);
        });
      } else {
        if (modalImageBox) modalImageBox.classList.remove('modal-image-box--contain');
        galleryBar.style.display = 'none';
      }
    }

    modalCategory.textContent = dict.projects.filterCategories[project.category] || project.category;
    modalHeroMetric.innerHTML = `<i class="ri-pulse-line"></i> ${project.heroMetric}`;
    modalTitle.textContent = project.title;
    if (project.objective) {
      modalObjective.innerHTML = project.objective.replace(/\n/g, '<br>');
    } else {
      modalObjective.textContent = '';
    }

    // Metrics grid
    modalMetricsGrid.innerHTML = '';
    project.results.forEach(res => {
      const mCard = document.createElement('div');
      mCard.className = 'modal-metric-card';
      mCard.innerHTML = `
        <div class="modal-metric-val">${res.val}</div>
        <div class="modal-metric-lbl">${res.label}</div>
      `;
      modalMetricsGrid.appendChild(mCard);
    });

    // Role & timeline (optional fields)
    modalRoleRow.innerHTML = '';
    [
      { icon: 'ri-user-star-line', title: dict.modal.roleTitle, text: project.role },
      { icon: 'ri-calendar-line', title: dict.modal.periodTitle, text: project.period }
    ].forEach(meta => {
      if (!meta.text) return;
      const cell = document.createElement('div');
      cell.className = 'modal-role-cell';
      cell.innerHTML = `
        <span class="modal-role-label"><i class="${meta.icon}"></i> ${meta.title || ''}</span>
        <p class="modal-role-text"></p>
      `;
      cell.querySelector('.modal-role-text').textContent = meta.text;
      modalRoleRow.appendChild(cell);
    });
    modalRoleRow.style.display = modalRoleRow.children.length ? '' : 'none';

    // Strategy bullet items (Execution Steps)
    modalStrategyList.innerHTML = '';
    project.strategy.forEach(st => {
      const li = document.createElement('li');
      const parts = st.split(/:\s*(.*)/s);
      if (parts.length > 1) {
        li.innerHTML = `<strong>${parts[0]}:</strong> ${parts[1]}`;
      } else {
        li.textContent = st;
      }
      modalStrategyList.appendChild(li);
    });

    // Learnings & next steps (optional field)
    modalLearningsList.innerHTML = '';
    (project.learnings || []).forEach(item => {
      const li = document.createElement('li');
      li.textContent = item;
      modalLearningsList.appendChild(li);
    });
    modalLearningsSection.style.display = modalLearningsList.children.length ? '' : 'none';

    // Deep Dashboard Analysis Section (optional field: project.dashboardAnalysis)
    let dashSection = modalBackdrop.querySelector('#modal-dashboard-analysis-section');
    if (!dashSection && modalLearningsSection && modalLearningsSection.parentNode) {
      dashSection = document.createElement('div');
      dashSection.id = 'modal-dashboard-analysis-section';
      dashSection.className = 'modal-section modal-dashboard-analysis';
      modalLearningsSection.parentNode.insertBefore(dashSection, modalLearningsSection);
    }
    if (dashSection) {
      const da = project.dashboardAnalysis;
      if (da) {
        dashSection.style.display = '';
        const ueHtml = (da.unitEconomics || []).map(u => `
          <div class="da-ue-card">
            <span class="da-ue-code">${u.code}</span>
            <strong class="da-ue-val">${u.val}</strong>
            <span class="da-ue-sub">${u.sub}</span>
          </div>
        `).join('');

        const layersHtml = (da.layers || []).map((l, idx) => `
          <div class="da-layer-card">
            <div class="da-layer-head">
              <span class="da-layer-badge">0${idx + 1}</span>
              <h4 class="da-layer-title">${l.name}</h4>
            </div>
            <p class="da-layer-desc">${l.detail}</p>
          </div>
        `).join('');

        let tableHtml = '';
        if (Array.isArray(da.monthlyHeaders) && Array.isArray(da.monthlyRows)) {
          const ths = da.monthlyHeaders.map(h => `<th>${h}</th>`).join('');
          const trs = da.monthlyRows.map(row => `
            <tr>${row.map((cell, ci) => `<td class="${ci === 0 ? 'da-td-month' : ''}">${cell}</td>`).join('')}</tr>
          `).join('');
          tableHtml = `
            <div class="da-table-wrap">
              <table class="da-table">
                <thead><tr>${ths}</tr></thead>
                <tbody>${trs}</tbody>
              </table>
            </div>
          `;
        }

        dashSection.innerHTML = `
          <h3><i class="ri-bar-chart-grouped-line"></i> ${da.title || 'Dashboard Deep Analytics'}</h3>
          ${da.subtitle ? `<p class="da-subtitle">${da.subtitle}</p>` : ''}
          ${ueHtml ? `<div class="da-ue-grid">${ueHtml}</div>` : ''}
          ${layersHtml ? `<div class="da-layers-stack">${layersHtml}</div>` : ''}
          ${tableHtml}
        `;
      } else {
        dashSection.style.display = 'none';
        dashSection.innerHTML = '';
      }
    }

    // Tags
    modalTagsRow.innerHTML = '';
    project.tags.forEach(t => {
      const tag = document.createElement('span');
      tag.className = 'project-tag';
      tag.textContent = `#${t}`;
      modalTagsRow.appendChild(tag);
    });

    modalBackdrop.classList.add('open');
    modalBackdrop.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';

    // Dispatch event so editor attaches inline editing & cropper tools inside modal
    try {
      window.dispatchEvent(new CustomEvent('modal:opened', { detail: { projectId } }));
    } catch (e) {}
  }

  function closeModal() {
    modalBackdrop.classList.remove('open');
    modalBackdrop.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    currentOpenProjectId = null;
    modalBackdrop.querySelectorAll('[contenteditable="true"]').forEach(el => {
      el.removeAttribute('contenteditable');
    });
    try {
      window.dispatchEvent(new CustomEvent('modal:closed'));
    } catch (e) {}
  }

  modalCloseBtn.addEventListener('click', closeModal);
  modalBackdrop.addEventListener('click', (e) => {
    if (e.target === modalBackdrop) closeModal();
  });

  // Full-Portrait Avatar Lightbox (clicking the small circular Hero avatar shows full photo!)
  const avatarTrigger = document.getElementById('hero-avatar-trigger');
  const avatarLightbox = document.getElementById('avatar-lightbox');
  const avatarLightboxImg = document.getElementById('avatar-lightbox-img');
  const avatarLightboxClose = document.getElementById('avatar-lightbox-close');
  const avatarLightboxName = document.getElementById('avatar-lightbox-name');
  const avatarLightboxRole = document.getElementById('avatar-lightbox-role');

  function openAvatarLightbox() {
    if (!avatarLightbox || !avatarTrigger) return;
    const imgEl = avatarTrigger.querySelector('img');
    const dict = getDict();
    if (avatarLightboxImg && imgEl) {
      avatarLightboxImg.src = imgEl.currentSrc || imgEl.src;
    }
    if (avatarLightboxName && dict.hero && dict.hero.name) {
      avatarLightboxName.textContent = dict.hero.name.toUpperCase();
    }
    if (avatarLightboxRole && dict.hero && dict.hero.subRole) {
      avatarLightboxRole.textContent = dict.hero.subRole;
    }
    avatarLightbox.classList.add('open');
    avatarLightbox.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  function closeAvatarLightbox() {
    if (!avatarLightbox) return;
    avatarLightbox.classList.remove('open');
    avatarLightbox.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  if (avatarTrigger && avatarLightbox) {
    avatarTrigger.addEventListener('click', (e) => {
      if (e.target.closest('.editor-img-actions-wrap, .editor-img-btn')) return;
      e.stopPropagation();
      openAvatarLightbox();
    });
    avatarTrigger.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openAvatarLightbox();
      }
    });
    if (avatarLightboxClose) {
      avatarLightboxClose.addEventListener('click', closeAvatarLightbox);
    }
    avatarLightbox.addEventListener('click', (e) => {
      if (e.target === avatarLightbox) closeAvatarLightbox();
    });
  }

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (avatarLightbox && avatarLightbox.classList.contains('open')) {
        closeAvatarLightbox();
        return;
      }
      if (modalBackdrop.classList.contains('open')) {
        closeModal();
      }
    }
  });

  // --- 4. ANIMATED COUNTERS ---
  function initCounters() {
    const counters = document.querySelectorAll('.counter');
    const observer = new IntersectionObserver((entries, obs) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const el = entry.target;
          const target = parseInt(el.getAttribute('data-target'), 10);
          let count = 0;
          const duration = 1600;
          const startTime = performance.now();

          function updateNumber(currentTime) {
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / duration, 1);
            // easeOutExpo
            const ease = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
            count = Math.floor(ease * target);
            el.textContent = count;
            if (progress < 1) {
              requestAnimationFrame(updateNumber);
            } else {
              el.textContent = target;
            }
          }
          requestAnimationFrame(updateNumber);
          obs.unobserve(el);
        }
      });
    }, { threshold: 0.5 });

    counters.forEach(c => observer.observe(c));
  }

  // --- 5. SKILL ITEMS (NO-OP / RETAINED FOR API COMPAT) ---
  function initSkillBars() {
    // Percentage rating bars removed per user request: display clean skill arsenal instead
  }

  // --- 6. LANGUAGE SWITCHER EVENT ---
  langToggle.addEventListener('click', (e) => {
    const btn = e.target.closest('.lang-btn');
    if (!btn) return;
    const lang = btn.getAttribute('data-lang');
    if (lang && lang !== currentLang) {
      currentLang = lang;
      localStorage.setItem('viet_portfolio_lang', currentLang);
      renderAll();
    }
  });

  // --- 7. NAVBAR SCROLL & ACTIVE LINK SPY ---
  window.addEventListener('scroll', () => {
    if (window.scrollY > 40) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }

    // ScrollSpy (horizontal panel mode sets the active link itself, see parallax-tabs.js)
    if (document.body.classList.contains('h-mode')) return;
    const sections = document.querySelectorAll('section[id]');
    let currentId = '';
    sections.forEach(sec => {
      const top = sec.offsetTop - 120;
      const height = sec.offsetHeight;
      if (window.scrollY >= top && window.scrollY < top + height) {
        currentId = sec.getAttribute('id');
      }
    });

    document.querySelectorAll('.nav-link').forEach(link => {
      link.classList.remove('active');
      if (link.getAttribute('href') === `#${currentId}`) {
        link.classList.add('active');
      }
    });
  });

  // Mobile Menu Toggle
  mobileToggle.addEventListener('click', () => {
    navMenu.classList.toggle('open');
    const icon = mobileToggle.querySelector('i');
    if (navMenu.classList.contains('open')) {
      icon.className = 'ri-close-line';
    } else {
      icon.className = 'ri-menu-4-line';
    }
  });

  document.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', () => {
      navMenu.classList.remove('open');
      const icon = mobileToggle.querySelector('i');
      if (icon) icon.className = 'ri-menu-4-line';
    });
  });

  // --- 9. INTERACTIVE CURSOR GLOW FOLLOWER ---
  let mouseX = window.innerWidth / 2;
  let mouseY = window.innerHeight / 2;
  let curX = mouseX;
  let curY = mouseY;

  window.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
  });

  function renderCursor() {
    curX += (mouseX - curX) * 0.12;
    curY += (mouseY - curY) * 0.12;
    if (cursorGlow) {
      cursorGlow.style.left = `${curX}px`;
      cursorGlow.style.top = `${curY}px`;
    }
    requestAnimationFrame(renderCursor);
  }
  requestAnimationFrame(renderCursor);

  // --- 10. AMBIENT CANVAS PARTICLE CONSTELLATION ---
  function initAmbientCanvas() {
    if (!ambientCanvas) return;
    const ctx = ambientCanvas.getContext('2d');
    let width = (ambientCanvas.width = window.innerWidth);
    let height = (ambientCanvas.height = window.innerHeight);

    window.addEventListener('resize', () => {
      width = ambientCanvas.width = window.innerWidth;
      height = ambientCanvas.height = window.innerHeight;
    });

    const particles = [];
    const count = Math.min(Math.floor(width * 0.05), 65);

    class Particle {
      constructor() {
        this.reset();
      }
      reset() {
        this.x = Math.random() * width;
        this.y = Math.random() * height;
        this.vx = (Math.random() - 0.5) * 0.45;
        this.vy = (Math.random() - 0.5) * 0.45;
        this.radius = Math.random() * 1.8 + 0.8;
        this.alpha = Math.random() * 0.5 + 0.2;
        // Alternate between Cyan and Cobalt/Electric Blue
        this.color = Math.random() > 0.4 ? '0, 242, 254' : '29, 78, 216';
      }
      update() {
        this.x += this.vx;
        this.y += this.vy;

        // Bounce from walls
        if (this.x < 0 || this.x > width) this.vx *= -1;
        if (this.y < 0 || this.y > height) this.vy *= -1;

        // Mouse gentle push/pull
        const dx = mouseX - this.x;
        const dy = mouseY - this.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 140) {
          this.x -= (dx / dist) * 0.6;
          this.y -= (dy / dist) * 0.6;
        }
      }
      draw() {
        const isLight = document.body.classList.contains('light-theme');
        const rgb = isLight ? '15, 15, 15' : this.color;
        const alpha = isLight ? Math.min(this.alpha + 0.18, 0.72) : this.alpha;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${rgb}, ${alpha})`;
        ctx.shadowBlur = isLight ? 0 : 8;
        ctx.shadowColor = `rgba(${rgb}, 0.8)`;
        ctx.fill();
        ctx.shadowBlur = 0;
      }
    }

    for (let i = 0; i < count; i++) {
      particles.push(new Particle());
    }

    function animate() {
      ctx.clearRect(0, 0, width, height);
      const isLight = document.body.classList.contains('light-theme');
      const lineRgb = isLight ? '15, 15, 15' : '0, 242, 254';

      // Connect particles with faint lines
      for (let i = 0; i < particles.length; i++) {
        const p1 = particles[i];

        // Interactive line to mouse cursor when hovering nearby
        const mdx = mouseX - p1.x;
        const mdy = mouseY - p1.y;
        const mDist = Math.sqrt(mdx * mdx + mdy * mdy);
        if (mDist < 150) {
          const mAlpha = (1 - mDist / 150) * (isLight ? 0.28 : 0.32);
          ctx.beginPath();
          ctx.moveTo(p1.x, p1.y);
          ctx.lineTo(mouseX, mouseY);
          ctx.strokeStyle = `rgba(${lineRgb}, ${mAlpha})`;
          ctx.lineWidth = 0.9;
          ctx.stroke();
        }

        for (let j = i + 1; j < particles.length; j++) {
          const p2 = particles[j];
          const dx = p1.x - p2.x;
          const dy = p1.y - p2.y;
          const dist = Math.sqrt(dx * dx + dy * dy);

          if (dist < 115) {
            const lineAlpha = (1 - dist / 115) * (isLight ? 0.16 : 0.18);
            ctx.beginPath();
            ctx.moveTo(p1.x, p1.y);
            ctx.lineTo(p2.x, p2.y);
            ctx.strokeStyle = `rgba(${lineRgb}, ${lineAlpha})`;
            ctx.lineWidth = 0.8;
            ctx.stroke();
          }
        }
      }

      particles.forEach(p => {
        p.update();
        p.draw();
      });

      requestAnimationFrame(animate);
    }
    animate();
  }

  // --- INITIALIZATION ---
  applyTheme(currentTheme);
  if (themeToggleBtn) {
    themeToggleBtn.addEventListener('click', toggleTheme);
  }
  renderAll();
  initAmbientCanvas();

})();
