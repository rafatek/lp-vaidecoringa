/* ==========================================================================
   Vai de Coringa — Motion Engine ("Peso de Insígnia" · v2.1)
   - Assinatura da Coroa ≤ 0.8s
   - Mask reveals, barra dourada de progresso, mobile sticky pós-hero
   - Scroll-scrub contínuo na linha de "Como funciona"
   - Scroll-scrub contínuo na Linha Descendente de Funções (desenha + acende nós)
   - Parallax oposto no mosaico do Hero + frame de entrada no bloco escuro
   - Shift horizontal no Ticker ligado ao scroll
   - Fallback nativo 100% funcional se GSAP não carregar
   ========================================================================== */

(() => {
  const prefersReduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function initHeaderAndProgress() {
    const header = document.getElementById('site-header');
    const bar = document.getElementById('scroll-progress');
    const hero = document.getElementById('topo');
    const sticky = document.getElementById('mobile-sticky');

    let ticking = false;
    function onScroll() {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        const y = window.scrollY;
        const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
        const pct = Math.min(1, Math.max(0, y / max));

        if (header) header.classList.toggle('is-scrolled', y > 20);
        if (bar) bar.style.transform = `scaleX(${pct})`;

        if (sticky && hero) {
          const heroBottom = hero.getBoundingClientRect().bottom;
          sticky.classList.toggle('is-visible', heroBottom < 80);
        }

        ticking = false;
      });
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  function initHeroEntrance() {
    const crown = document.getElementById('hero-crown');
    const heroTitle = document.getElementById('hero-title');

    requestAnimationFrame(() => {
      if (crown) crown.classList.add('is-formed');
      if (heroTitle) {
        heroTitle.querySelectorAll('.mask-line').forEach((line, i) => {
          setTimeout(() => line.classList.add('in'), 90 + i * 115);
        });
        heroTitle.classList.add('is-drawn');
      }

      document.querySelectorAll('.hero-enter').forEach((el, idx) => {
        if (!el.style.getPropertyValue('--delay')) {
          el.style.setProperty('--delay', `${110 + idx * 70}ms`);
        }
        el.classList.add('in');
      });

      document.querySelectorAll('.hero-media-frame, .hero-media-inset').forEach((el) => {
        el.classList.add('in');
      });
    });
  }

  function initReveals() {
    const targets = document.querySelectorAll(
      '[data-reveal], main section .mask-line, .dark-band .mask-line, .final-cta .mask-line'
    );
    if (prefersReduced() || !('IntersectionObserver' in window)) {
      targets.forEach((el) => el.classList.add('in'));
      return;
    }

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('in');
          io.unobserve(entry.target);
        });
      },
      { threshold: 0.14, rootMargin: '0px 0px -6% 0px' }
    );

    targets.forEach((el) => io.observe(el));
  }

  function initHowScrollytelling() {
    const grid = document.getElementById('how-grid');
    const steps = Array.from(document.querySelectorAll('.how-step'));
    const panels = Array.from(document.querySelectorAll('.app-panel'));
    const railFill = document.getElementById('how-rail-fill');
    if (!steps.length || !panels.length) return;

    function setActive(index) {
      const clamped = Math.max(0, Math.min(steps.length - 1, index));
      steps.forEach((s, i) => {
        const active = i === clamped;
        s.classList.toggle('is-active', active);
        s.setAttribute('aria-pressed', String(active));
      });
      panels.forEach((p, i) => {
        p.classList.toggle('is-active', i === clamped);
        p.setAttribute('aria-hidden', String(i !== clamped));
      });
    }

    steps.forEach((btn, idx) => {
      btn.addEventListener('click', () => {
        setActive(idx);
        if (railFill && !window.ScrollTrigger) {
          railFill.style.transform = `scaleY(${(idx + 1) / steps.length})`;
        }
      });
    });

    if ('IntersectionObserver' in window && !prefersReduced()) {
      const stepObserver = new IntersectionObserver(
        (entries) => {
          if (window.innerWidth <= 980) return;
          let best = null;
          entries.forEach((entry) => {
            if (entry.isIntersecting && (!best || entry.intersectionRatio > best.intersectionRatio)) {
              best = entry;
            }
          });
          if (best) {
            const idx = steps.indexOf(best.target);
            if (idx >= 0) setActive(idx);
          }
        },
        { threshold: [0.4, 0.7], rootMargin: '-22% 0px -32% 0px' }
      );
      steps.forEach((s) => stepObserver.observe(s));
    }

    // Fallback nativo de preenchimento da linha vertical
    if (grid && railFill && (!window.gsap || !window.ScrollTrigger) && !prefersReduced()) {
      window.addEventListener(
        'scroll',
        () => {
          const rect = grid.getBoundingClientRect();
          const vh = window.innerHeight;
          const progress = Math.min(1, Math.max(0, (vh * 0.72 - rect.top) / Math.max(1, rect.height - 80)));
          railFill.style.transform = `scaleY(${Math.max(0.08, progress)})`;
        },
        { passive: true }
      );
    }

    setActive(0);
  }

  /* Linha descendente de funções (#funcoes) — desenha o trilho e acende cada função */
  function initRolesTimeline() {
    const timeline = document.getElementById('roles-timeline');
    const railFill = document.getElementById('roles-rail-fill');
    const nodes = Array.from(document.querySelectorAll('[data-role-node]'));
    if (!timeline || !nodes.length) return;

    if (prefersReduced()) {
      nodes.forEach((n) => n.classList.add('is-lit'));
      if (railFill) railFill.style.transform = 'scaleY(1)';
      return;
    }

    function updateNative() {
      const rect = timeline.getBoundingClientRect();
      const triggerY = window.innerHeight * 0.72;
      const progress = Math.min(1, Math.max(0, (triggerY - rect.top) / Math.max(1, rect.height)));
      if (railFill && !(window.gsap && window.ScrollTrigger)) {
        railFill.style.transform = `scaleY(${progress})`;
      }

      nodes.forEach((node) => {
        const nr = node.getBoundingClientRect();
        if (nr.top < window.innerHeight * 0.78) {
          node.classList.add('is-lit');
        }
      });
    }

    let raf = false;
    const onScroll = () => {
      if (raf) return;
      raf = true;
      requestAnimationFrame(() => {
        updateNative();
        raf = false;
      });
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    updateNative();
  }

  function initActiveNav() {
    const links = Array.from(document.querySelectorAll('.nav-links a[href^="#"]'));
    if (!links.length || !('IntersectionObserver' in window)) return;

    const map = new Map();
    links.forEach((a) => {
      const id = a.getAttribute('href').slice(1);
      const sec = document.getElementById(id);
      if (sec) map.set(sec, a);
    });

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          links.forEach((a) => a.classList.remove('is-active'));
          const activeLink = map.get(entry.target);
          if (activeLink) activeLink.classList.add('is-active');
        });
      },
      { threshold: 0.25, rootMargin: '-25% 0px -55% 0px' }
    );

    map.forEach((_, sec) => io.observe(sec));
  }

  function initGsapEnhancements() {
    if (prefersReduced()) return;
    if (!window.gsap || !window.ScrollTrigger) return;

    const { gsap, ScrollTrigger } = window;
    gsap.registerPlugin(ScrollTrigger);

    // 1. Parallax oposto no mosaico do Hero
    const hero = document.getElementById('topo');
    gsap.utils.toArray('[data-hero-parallax]').forEach((img) => {
      const amt = Number(img.dataset.heroParallax) || 20;
      gsap.to(img, {
        y: amt,
        ease: 'none',
        scrollTrigger: {
          trigger: hero,
          start: 'top top',
          end: 'bottom top',
          scrub: 0.55,
        },
      });
    });

    // 2. Shift horizontal sutil no Ticker acompanhando o scroll
    const tickerShift = document.getElementById('ticker-shift');
    const ticker = document.getElementById('ticker');
    if (tickerShift && ticker) {
      gsap.fromTo(
        tickerShift,
        { x: 48 },
        {
          x: -96,
          ease: 'none',
          scrollTrigger: {
            trigger: ticker,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 0.7,
          },
        }
      );
    }

    // 3. Linha vertical contínua em "Como funciona"
    const howRail = document.getElementById('how-rail-fill');
    const howGrid = document.getElementById('how-grid');
    if (howRail && howGrid) {
      gsap.fromTo(
        howRail,
        { scaleY: 0.08 },
        {
          scaleY: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: howGrid,
            start: 'top 72%',
            end: 'bottom 68%',
            scrub: 0.45,
          },
        }
      );
    }

    // 4. Linha descendente contínua em "Funções"
    const rolesRail = document.getElementById('roles-rail-fill');
    const rolesTimeline = document.getElementById('roles-timeline');
    if (rolesRail && rolesTimeline) {
      gsap.fromTo(
        rolesRail,
        { scaleY: 0 },
        {
          scaleY: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: rolesTimeline,
            start: 'top 74%',
            end: 'bottom 70%',
            scrub: 0.45,
          },
        }
      );
    }

    // 5. Enquadramento cinematográfico sutil do bloco escuro ao entrar na tela
    const darkBand = document.querySelector('.dark-band');
    if (darkBand) {
      gsap.fromTo(
        darkBand,
        { scale: 0.965 },
        {
          scale: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: darkBand,
            start: 'top bottom',
            end: 'top 42%',
            scrub: 0.5,
          },
        }
      );
    }

    // 6. Parallax vertical sutil nas fotos editoriais inferiores
    gsap.utils.toArray('[data-parallax]').forEach((img) => {
      const amount = Number(img.dataset.parallax) || 24;
      gsap.fromTo(
        img,
        { y: -amount, scale: 1.08 },
        {
          y: amount,
          scale: 1.08,
          ease: 'none',
          scrollTrigger: {
            trigger: img.parentElement,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 0.6,
          },
        }
      );
    });

    // 7. Parallax suave nas marcas d'água da Coroa
    gsap.utils.toArray('.crown-watermark').forEach((wm) => {
      gsap.to(wm, {
        y: -52,
        ease: 'none',
        scrollTrigger: {
          trigger: wm.parentElement,
          start: 'top bottom',
          end: 'bottom top',
          scrub: 0.85,
        },
      });
    });
  }

  window.CoringaMotion = {
    init() {
      initHeaderAndProgress();
      initHeroEntrance();
      initReveals();
      initHowScrollytelling();
      initRolesTimeline();
      initActiveNav();
      initGsapEnhancements();
    },
  };
})();
