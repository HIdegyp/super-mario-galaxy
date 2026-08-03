function initStarfield() {
  const canvas = document.getElementById('starfield');
  if (!canvas || !canvas.getContext) {
    return { destroy() {} };
  }

  const ctx = canvas.getContext('2d', { alpha: true });
  if (!ctx) {
    return { destroy() {} };
  }

  const root = document.documentElement;

  function readTokens() {
    const cs = getComputedStyle(root);
    return {
      bgDeep: cs.getPropertyValue('--bg-deep').trim(),
      bgMid: cs.getPropertyValue('--bg-mid').trim(),
      textMuted: cs.getPropertyValue('--text-muted').trim(),
      textPrimary: cs.getPropertyValue('--text-primary').trim(),
      accentStar: cs.getPropertyValue('--accent-star').trim(),
      cosmicCyan: cs.getPropertyValue('--cosmic-cyan').trim(),
      cosmicPurple: cs.getPropertyValue('--cosmic-purple').trim(),
      cosmicRose: cs.getPropertyValue('--cosmic-rose').trim(),
    };
  }

  /** @type {{ x: number; y: number; phase: number; twinkleRate: number }[]} */
  let starsFar = [];
  /** @type {{ x: number; y: number; nx: number; ny: number; glow: boolean; glowHue: string; size: number; twinklePhase: number; twinkleRate: number }[]} */
  let starsNear = [];
  /** @type {{ nx: number; ny: number; r: number; hue: string }[]} */
  let nebulae = [];

  let cssWidth = 0;
  let cssHeight = 0;
  let dprCap = Math.min(window.devicePixelRatio || 1, 2);
  let rafId = 0;
  let scrollY = window.scrollY;
  let prefersReduce =
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const reduceMq = typeof window.matchMedia === 'function' ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;

  function rebuildStars() {
    starsFar = [];
    starsNear = [];
    nebulae = [];

    const w = cssWidth || 1;
    const h = cssHeight || 1;
    const areaFactor = Math.sqrt((w * h) / (1920 * 1080));

    const countFar = Math.round(216 * areaFactor);
    const countNear = Math.round(126 * areaFactor);

    const rand = Math.random;

    for (let i = 0; i < countFar; i++) {
      starsFar.push({
        x: rand() * w,
        y: rand() * h,
        phase: rand() * Math.PI * 2,
        twinkleRate: 0.00072 + rand() * 0.00128,
      });
    }

    for (let i = 0; i < countNear; i++) {
      const rarity = rand();
      const glow = rarity > 0.91;
      const glowHue = rand() > 0.5 ? 'cyan' : 'star';
      starsNear.push({
        x: rand() * w,
        y: rand() * h,
        nx: rand(),
        ny: rand(),
        glow,
        glowHue,
        size: 2 * (1.35 + rand() * 0.65),
        twinklePhase: rand() * Math.PI * 2,
        twinkleRate: 0.00062 + rand() * 0.00115,
      });
    }

    const nebulaCount = 3;
    for (let i = 0; i < nebulaCount; i++) {
      nebulae.push({
        nx: 0.12 + rand() * 0.76,
        ny: 0.08 + rand() * 0.84,
        r: (0.22 + rand() * 0.38) * Math.max(w, h),
        hue: rand() > 0.5 ? 'purple' : 'rose',
      });
    }
  }

  function syncCanvasDimensions() {
    dprCap = Math.min(window.devicePixelRatio || 1, 2);
    cssWidth = window.innerWidth;
    cssHeight = window.innerHeight;

    const bw = Math.max(1, Math.floor(cssWidth * dprCap));
    const bh = Math.max(1, Math.floor(cssHeight * dprCap));

    if (canvas.width !== bw || canvas.height !== bh) {
      canvas.width = bw;
      canvas.height = bh;
    }

    ctx.setTransform(dprCap, 0, 0, dprCap, 0, 0);
    rebuildStars();
  }

  function paintFrame(animationTimeMs) {
    const t = readTokens();
    const w = cssWidth;
    const h = cssHeight;

    if (!w || !h) return;

    const g = ctx.createRadialGradient(w * 0.45, h * 0.35, 0, w * 0.5, h * 0.55, Math.max(w, h) * 0.72);
    g.addColorStop(0, t.bgMid || t.bgDeep);
    g.addColorStop(1, t.bgDeep);
    ctx.globalAlpha = 1;
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);

    for (let i = 0; i < nebulae.length; i++) {
      const nb = nebulae[i];
      const cx = nb.nx * w;
      const cy = nb.ny * h;
      const col = nb.hue === 'purple' ? t.cosmicPurple : t.cosmicRose;
      const ng = ctx.createRadialGradient(cx, cy, 0, cx, cy, nb.r);
      ng.addColorStop(0, col);
      ng.addColorStop(1, 'transparent');
      ctx.globalAlpha = 0.035;
      ctx.fillStyle = ng;
      ctx.fillRect(0, 0, w, h);
    }
    ctx.globalAlpha = 1;

    for (let i = 0; i < starsFar.length; i++) {
      const s = starsFar[i];
      const sine = prefersReduce ? 1 : Math.sin(animationTimeMs * s.twinkleRate + s.phase);
      const blink = prefersReduce ? 1 : 0.38 + 0.62 * (0.5 + 0.5 * sine);
      ctx.fillStyle = t.textMuted;
      ctx.globalAlpha = 0.28 * blink;
      ctx.fillRect(s.x, s.y, 2, 2);
    }

    ctx.globalAlpha = 1;
    const parallax = prefersReduce ? 0 : scrollY * 0.028;

    for (let i = 0; i < starsNear.length; i++) {
      const s = starsNear[i];
      const drift = prefersReduce ? 0 : s.ny * 0.006 * Math.sin(animationTimeMs * 0.00055 + s.nx * 6.28);
      const px = (((s.x + parallax * (0.55 + s.nx * 0.45)) % w) + w) % w;
      const py = (((s.y + drift * (h / 540)) % h) + h) % h;

      const sineNear = prefersReduce
        ? 1
        : Math.sin(animationTimeMs * s.twinkleRate + s.twinklePhase);
      const blinkNear = prefersReduce ? 1 : 0.5 + 0.5 * (0.5 + 0.5 * sineNear);

      if (s.glow && !prefersReduce) {
        ctx.save();
        ctx.shadowColor = s.glowHue === 'cyan' ? t.cosmicCyan : t.accentStar;
        ctx.shadowBlur = 5 + blinkNear * 7;
      }

      ctx.fillStyle = t.textPrimary;
      ctx.globalAlpha = blinkNear;
      ctx.fillRect(px, py, s.size, s.size);

      if (s.glow && !prefersReduce) {
        ctx.restore();
      }
    }

    ctx.globalAlpha = 1;
  }

  function frame(now) {
    paintFrame(now);
    if (!prefersReduce) {
      rafId = requestAnimationFrame(frame);
    }
  }

  function onReduceChange() {
    prefersReduce =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    cancelAnimationFrame(rafId);
    rafId = 0;

    const now = performance.now();
    paintFrame(now);

    if (!prefersReduce) {
      rafId = requestAnimationFrame(frame);
    }
  }

  function onScrollParallax() {
    scrollY = window.scrollY;
  }

  const resizeObs =
    typeof ResizeObserver !== 'undefined'
      ? new ResizeObserver(() => {
          syncCanvasDimensions();
          paintFrame(performance.now());
        })
      : null;

  function onWinResize() {
    syncCanvasDimensions();
    paintFrame(performance.now());
  }

  if (resizeObs) {
    resizeObs.observe(root);
  }
  window.addEventListener('resize', onWinResize, { passive: true });
  window.addEventListener('scroll', onScrollParallax, { passive: true });

  syncCanvasDimensions();
  const bootNow = performance.now();
  paintFrame(bootNow);
  if (!prefersReduce) {
    rafId = requestAnimationFrame(frame);
  }

  if (reduceMq) {
    if (typeof reduceMq.addEventListener === 'function') {
      reduceMq.addEventListener('change', onReduceChange);
    } else {
      reduceMq.addListener(onReduceChange);
    }
  }

  return {
    destroy() {
      cancelAnimationFrame(rafId);
      rafId = 0;
      resizeObs?.disconnect();
      window.removeEventListener('resize', onWinResize);
      window.removeEventListener('scroll', onScrollParallax);
      if (reduceMq) {
        if (typeof reduceMq.removeEventListener === 'function') {
          reduceMq.removeEventListener('change', onReduceChange);
        } else {
          reduceMq.removeListener(onReduceChange);
        }
      }
    },
  };
}

function initFloatingNav() {
  const nav = document.querySelector('.floating-nav');
  if (!nav) return;

  const links = nav.querySelectorAll('.floating-nav__link[data-section]');
  const sectionOrder = ['hero', 'personagens', 'trailers', 'estreia'];

  function getThreshold() {
    const heroEl = document.getElementById('hero');
    if (heroEl) {
      return heroEl.offsetHeight * 0.6;
    }
    return Math.max(window.innerHeight * 0.6, 300);
  }

  function updateVisibility() {
    const threshold = getThreshold();
    if (window.scrollY > threshold) {
      nav.classList.add('visible');
    } else {
      nav.classList.remove('visible');
    }
  }

  function updateActiveFromScroll() {
    const probeY = window.scrollY + window.innerHeight * 0.25;
    let activeId = 'hero';

    for (const id of sectionOrder) {
      const el = document.getElementById(id);
      if (el && el.offsetTop <= probeY) {
        activeId = id;
      }
    }

    links.forEach((link) => {
      const sec = link.getAttribute('data-section');
      link.classList.toggle('floating-nav__link--active', sec === activeId);
    });
  }

  function onScrollOrResize() {
    updateVisibility();
    updateActiveFromScroll();
  }

  window.addEventListener('scroll', onScrollOrResize, { passive: true });
  window.addEventListener('resize', onScrollOrResize);
  onScrollOrResize();
}

function initMarioScrollAnimations() {
  if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') return;

  gsap.registerPlugin(ScrollTrigger);

  const tl = gsap.timeline({
    scrollTrigger: {
      trigger: '#hero',
      start: 'top top',
      end: 'bottom top',
      scrub: true,
    },
  });

  tl.to('.hero__mario', { y: '300vh', ease: 'none', duration: 1 }, 0);
  tl.to('.hero__mario', { opacity: 0, ease: 'none', duration: 0.35 }, 0.15);
}

function initYoshiScrollAnimations() {
  if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') return;

  gsap.registerPlugin(ScrollTrigger);

  // Mantém o espelhamento do CSS; o GSAP sobrescreve o transform ao animar y.
  gsap.set('.hero__yoshi', { scaleX: -1 });

  const tl = gsap.timeline({
    scrollTrigger: {
      trigger: '#hero',
      start: 'top top',
      end: 'bottom top',
      scrub: true,
    },
  });

  tl.to('.hero__yoshi', { y: '300vh', scaleX: -1, ease: 'none', duration: 1 }, 0);
  tl.to('.hero__yoshi', { opacity: 0, ease: 'none', duration: 0.5 }, 0.15);
}

function initPlanetZoomAnimation() {
  if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') return;

  gsap.registerPlugin(ScrollTrigger);

  const planet = document.querySelector('.hero__planet');
  if (!planet) return;

  // Mantém o translate(-50%, 50%) do CSS; o GSAP sobrescreve o transform ao animar scale.
  gsap.set(planet, {
    xPercent: -50,
    yPercent: 50,
    transformOrigin: '50% 50%',
  });

  const tl = gsap.timeline({
    scrollTrigger: {
      trigger: '#hero',
      start: 'top top',
      end: 'bottom top',
      scrub: true,
    },
  });

  tl.to(
    planet,
    {
      scale: 2,
      xPercent: -50,
      yPercent: 50,
      ease: 'none',
      duration: 1,
    },
    0
  );
}

function initHeroContentScrollAnimations() {
  if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') return;

  gsap.registerPlugin(ScrollTrigger);

  const tl = gsap.timeline({
    scrollTrigger: {
      trigger: '#hero',
      start: 'top top',
      end: 'bottom top',
      scrub: true,
      pin: '.hero__content-layer',
      pinSpacing: false,
    },
  });

  tl.to('.hero__content-layer', { opacity: 0, ease: 'none', duration: 0.5 }, 0.15);
  tl.to('.hero__scroll-indicator', { opacity: 0, ease: 'none', duration: 0.5 }, 0.5);
}

function initPersonagensParallax() {
  if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') return;

  gsap.registerPlugin(ScrollTrigger);

  const section = document.getElementById('personagens');
  if (!section) return;

  if (
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  ) {
    return;
  }

  const parallaxConfigs = [
    {
      selector: '.personagem--mario',
      from: { x: -14, y: -42 },
      to: { x: 22, y: 188 },
      scrub: 0.8,
    },
    {
      selector: '.personagem--luigi',
      from: { x: 18, y: -28 },
      to: { x: -32, y: 210 },
      scrub: 3.3,
    },
    {
      selector: '.personagem--peach',
      from: { x: -8, y: -50 },
      to: { x: 24, y: 164 },
      scrub: 1.05,
    },
    {
      selector: '.personagem--rosalina',
      from: { x: -20, y: -24 },
      to: { x: 36, y: 232 },
      scrub: 1.45,
    },
    {
      selector: '.personagem--yoshi',
      from: { x: 14, y: -38 },
      to: { x: -46, y: 176 },
      scrub: 0.65,
    },
    {
      selector: '.personagem--bowser-jr',
      from: { x: -16, y: -18 },
      to: { x: 30, y: 198 },
      scrub: 1.15,
    },
  ];

  ScrollTrigger.matchMedia({
    '(prefers-reduced-motion: no-preference) and (min-width: 768px)': function () {
      parallaxConfigs.forEach((cfg) => {
        const el = document.querySelector(cfg.selector);
        if (!el) return;

        gsap.fromTo(
          el,
          {
            x: cfg.from.x,
            y: cfg.from.y,
            force3D: true,
          },
          {
            x: cfg.to.x,
            y: cfg.to.y,
            ease: 'none',
            immediateRender: false,
            scrollTrigger: {
              trigger: section,
              start: 'top bottom',
              end: 'bottom top',
              scrub: cfg.scrub,
              invalidateOnRefresh: true,
            },
          }
        );
      });
    },
  });
}


function initPersonagensBg() {
  const container = document.getElementById('personagens-particles');
  const section = document.getElementById('personagens');
  if (!container || !section || typeof particlesJS !== 'function') return;

  const root = document.documentElement;

  function readParticleTokens() {
    const cs = getComputedStyle(root);
    return {
      dot: cs.getPropertyValue('--particles-dot').trim() || '#00f5ff',
      line: cs.getPropertyValue('--particles-line').trim() || '#00d9ff',
      accent: cs.getPropertyValue('--particles-accent').trim() || '#0096c7',
    };
  }

  const mobileMq =
    typeof window.matchMedia === 'function'
      ? window.matchMedia('(max-width: 767.98px)')
      : null;
  const reduceMq =
    typeof window.matchMedia === 'function'
      ? window.matchMedia('(prefers-reduced-motion: reduce)')
      : null;

  let isMobile = mobileMq ? mobileMq.matches : false;
  let prefersReduce = reduceMq ? reduceMq.matches : false;
  let inView = true;

  function getPJSIndex() {
    if (!window.pJSDom || !window.pJSDom.length) return -1;
    for (let i = window.pJSDom.length - 1; i >= 0; i--) {
      const entry = window.pJSDom[i];
      if (entry && entry.pJS && entry.pJS.canvas && entry.pJS.canvas.el) {
        if (container.contains(entry.pJS.canvas.el)) {
          return i;
        }
      }
    }
    return -1;
  }

  function getPJS() {
    const idx = getPJSIndex();
    return idx >= 0 ? window.pJSDom[idx].pJS : null;
  }

  function pauseParticles() {
    const pJS = getPJS();
    if (!pJS) return;
    cancelAnimationFrame(pJS.fn.drawAnimFrame);
  }

  function resumeParticles() {
    const pJS = getPJS();
    if (!pJS || prefersReduce) return;
    pJS.fn.vendors.draw();
  }

  function buildConfig() {
    const tokens = readParticleTokens();
    const particleCount = isMobile ? 80 : 140;
    const animate = !prefersReduce;

    return {
      particles: {
        number: {
          value: particleCount,
          density: {
            enable: true,
            value_area: 800,
          },
        },
        color: {
          value: tokens.dot,
        },
        shape: {
          type: 'circle',
          stroke: {
            width: 0.5,
            color: tokens.accent,
          },
          polygon: {
            nb_sides: 5,
          },
        },
        opacity: {
          value: 0.7,
          random: true,
          anim: {
            enable: animate,
            speed: 1,
            opacity_min: 0.3,
            sync: false,
          },
        },
        size: {
          value: 3,
          random: true,
          anim: {
            enable: animate,
            speed: 2,
            size_min: 1,
            sync: false,
          },
        },
        line_linked: {
          enable: animate,
          distance: 160,
          color: tokens.line,
          opacity: 0.4,
          width: 1.2,
        },
        move: {
          enable: animate,
          speed: 2,
          direction: 'none',
          random: true,
          straight: false,
          out_mode: 'bounce',
          bounce: false,
          attract: {
            enable: false,
            rotateX: 600,
            rotateY: 1200,
          },
        },
      },
      interactivity: {
        detect_on: 'canvas',
        events: {
          onhover: {
            enable: animate && !isMobile,
            mode: 'grab',
          },
          onclick: {
            // Desabilitado: push acumula partículas e degrada a sessão.
            enable: false,
            mode: 'push',
          },
          resize: true,
        },
        modes: {
          grab: {
            distance: 220,
            line_linked: {
              opacity: 0.8,
            },
          },
          push: {
            particles_nb: 4,
          },
        },
      },
      retina_detect: !isMobile,
    };
  }

  function destroyParticles() {
    // Evita pJS.fn.vendors.destroypJS(): em particles.js 2.0.0 ele faz pJSDom=null.
    const idx = getPJSIndex();
    if (idx >= 0) {
      const pJS = window.pJSDom[idx].pJS;
      if (pJS) {
        cancelAnimationFrame(pJS.fn.drawAnimFrame);
      }
      window.pJSDom.splice(idx, 1);
    }
    container.innerHTML = '';
  }

  function mountParticles() {
    destroyParticles();
    particlesJS('personagens-particles', buildConfig());
    // Com reduced-motion, move.enable=false já desenha um frame e para.
    if (!inView && !prefersReduce) {
      pauseParticles();
    }
  }

  mountParticles();

  if (typeof IntersectionObserver === 'function') {
    const io = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        inView = entry.isIntersecting;
        if (inView && !prefersReduce) {
          resumeParticles();
        } else {
          pauseParticles();
        }
      },
      { root: null, threshold: 0.05 }
    );
    io.observe(section);
  }

  function onBreakpointOrMotionChange() {
    const nextMobile = mobileMq ? mobileMq.matches : false;
    const nextReduce = reduceMq ? reduceMq.matches : false;
    if (nextMobile === isMobile && nextReduce === prefersReduce) return;
    isMobile = nextMobile;
    prefersReduce = nextReduce;
    mountParticles();
  }

  if (mobileMq) {
    if (typeof mobileMq.addEventListener === 'function') {
      mobileMq.addEventListener('change', onBreakpointOrMotionChange);
    } else {
      mobileMq.addListener(onBreakpointOrMotionChange);
    }
  }

  if (reduceMq) {
    if (typeof reduceMq.addEventListener === 'function') {
      reduceMq.addEventListener('change', onBreakpointOrMotionChange);
    } else {
      reduceMq.addListener(onBreakpointOrMotionChange);
    }
  }
}

function initCountdown() {
  const card = document.querySelector('.estreia__countdown-card[data-target-date]');
  if (!card) return;

  const targetAttr = card.getAttribute('data-target-date');
  const TARGET_DATE = new Date(targetAttr);
  if (Number.isNaN(TARGET_DATE.getTime())) return;

  const reduceMq =
    typeof window.matchMedia === 'function'
      ? window.matchMedia('(prefers-reduced-motion: reduce)')
      : null;

  function prefersReducedMotion() {
    return Boolean(reduceMq && reduceMq.matches);
  }

  function getTimeRemaining() {
    const total = TARGET_DATE - new Date();
    const clamped = Math.max(total, 0);

    return {
      total: clamped,
      days: Math.floor(clamped / (1000 * 60 * 60 * 24)),
      hours: Math.floor((clamped / (1000 * 60 * 60)) % 24),
      minutes: Math.floor((clamped / (1000 * 60)) % 60),
      seconds: Math.floor((clamped / 1000) % 60),
    };
  }

  function formatValue(n) {
    return String(n).padStart(2, '0');
  }

  function setStaticValue(cardEl, value) {
    const topVal = cardEl.querySelector('.flip-card__top .flip-card__value');
    const bottomVal = cardEl.querySelector('.flip-card__bottom .flip-card__value');
    if (topVal) topVal.textContent = value;
    if (bottomVal) bottomVal.textContent = value;
  }

  function playFlip(cardEl, oldVal, newVal) {
    cardEl
      .querySelectorAll('.flip-card__flip-top, .flip-card__flip-bottom')
      .forEach((n) => n.remove());

    if (prefersReducedMotion()) {
      setStaticValue(cardEl, newVal);
      return;
    }

    const topStatic = cardEl.querySelector('.flip-card__top .flip-card__value');
    const bottomStatic = cardEl.querySelector('.flip-card__bottom .flip-card__value');

    const top = document.createElement('div');
    top.className = 'flip-card__flip-top';
    top.innerHTML = `<span class="flip-card__value">${oldVal}</span>`;

    const bottom = document.createElement('div');
    bottom.className = 'flip-card__flip-bottom';
    bottom.innerHTML = `<span class="flip-card__value">${newVal}</span>`;

    // Topo estático já mostra o novo (coberto pelo flip-top com o valor antigo).
    // Fundo estático mantém o antigo até o flip-bottom começar a abrir.
    if (topStatic) topStatic.textContent = newVal;
    if (bottomStatic) bottomStatic.textContent = oldVal;

    cardEl.append(top, bottom);

    setTimeout(() => {
      if (bottomStatic) bottomStatic.textContent = newVal;
    }, 300);

    setTimeout(() => {
      top.remove();
      bottom.remove();
    }, 650);
  }

  function updateUnit(unitName, oldValue, newValue, animate) {
    if (oldValue === newValue && animate) return;

    const cardEl = card.querySelector(`[data-unit="${unitName}"] .flip-card`);
    if (!cardEl) return;

    const formatted = formatValue(newValue);

    if (!animate) {
      setStaticValue(cardEl, formatted);
      return;
    }

    playFlip(cardEl, formatValue(oldValue), formatted);
  }

  function onCountdownFinished() {
    if (card.classList.contains('is-finished')) return;
    card.classList.add('is-finished');
    card.setAttribute('aria-label', 'Estreou! Super Mario Galaxy: O Filme');

    if (!card.querySelector('.estreia__countdown-finished')) {
      const msg = document.createElement('p');
      msg.className = 'estreia__countdown-finished';
      msg.textContent = 'Estreou!';
      card.append(msg);
    }
  }

  let previous = null;
  let timerId = 0;

  function tick() {
    const current = getTimeRemaining();
    const animate = previous !== null;

    updateUnit('seconds', previous?.seconds, current.seconds, animate);
    updateUnit('minutes', previous?.minutes, current.minutes, animate);
    updateUnit('hours', previous?.hours, current.hours, animate);
    updateUnit('days', previous?.days, current.days, animate);

    previous = current;

    if (current.total <= 0) {
      clearInterval(timerId);
      onCountdownFinished();
    }
  }

  tick();
  timerId = setInterval(tick, 1000);
}

function initTrailersCarousel() {
  const carousel = document.querySelector('.trailers__carousel');
  if (!carousel) return;

  const slides = Array.from(carousel.querySelectorAll('.trailers__slide'));
  const dots = Array.from(carousel.querySelectorAll('.trailers__dot'));
  const prevBtn = carousel.querySelector('.trailers__arrow--prev');
  const nextBtn = carousel.querySelector('.trailers__arrow--next');
  if (!slides.length) return;

  let current = slides.findIndex((slide) => slide.getAttribute('aria-hidden') === 'false');
  if (current < 0) current = 0;

  function stopInactiveVideos(activeIndex) {
    slides.forEach((slide, index) => {
      if (index === activeIndex) return;
      const iframe = slide.querySelector('.trailers__iframe');
      if (!iframe?.src) return;
      // Reloading the iframe stops playback without needing the YouTube API.
      iframe.src = iframe.src;
    });
  }

  function goTo(index) {
    const next = ((index % slides.length) + slides.length) % slides.length;
    if (next === current) return;

    slides[current].setAttribute('aria-hidden', 'true');
    slides[next].setAttribute('aria-hidden', 'false');

    dots.forEach((dot, i) => {
      const active = i === next;
      dot.classList.toggle('trailers__dot--active', active);
      dot.setAttribute('aria-selected', active ? 'true' : 'false');
    });

    stopInactiveVideos(next);
    current = next;
  }

  prevBtn?.addEventListener('click', () => goTo(current - 1));
  nextBtn?.addEventListener('click', () => goTo(current + 1));

  dots.forEach((dot, i) => {
    dot.addEventListener('click', () => goTo(i));
  });

  carousel.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      goTo(current - 1);
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      goTo(current + 1);
    }
  });

  let touchStartX = 0;
  let touchStartY = 0;

  carousel.addEventListener(
    'touchstart',
    (event) => {
      const touch = event.changedTouches[0];
      touchStartX = touch.clientX;
      touchStartY = touch.clientY;
    },
    { passive: true },
  );

  carousel.addEventListener(
    'touchend',
    (event) => {
      const touch = event.changedTouches[0];
      const deltaX = touch.clientX - touchStartX;
      const deltaY = touch.clientY - touchStartY;
      if (Math.abs(deltaX) < 48 || Math.abs(deltaX) < Math.abs(deltaY)) return;
      goTo(current + (deltaX < 0 ? 1 : -1));
    },
    { passive: true },
  );
}

document.addEventListener('DOMContentLoaded', () => {
  initFloatingNav();
  initStarfield();
  initMarioScrollAnimations();
  initYoshiScrollAnimations();
  initHeroContentScrollAnimations();
  initPlanetZoomAnimation();
  initPersonagensBg();
  initPersonagensParallax();
  initCountdown();
  initTrailersCarousel();
});
