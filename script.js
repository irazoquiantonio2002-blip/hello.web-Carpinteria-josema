(() => {
  'use strict';

  /* ================= LOADER ================= */
  const loader = document.getElementById('loader');
  const MIN_LOAD_MS = 2200;
  const startTime = Date.now();

  function hideLoader(){
    const elapsed = Date.now() - startTime;
    const wait = Math.max(MIN_LOAD_MS - elapsed, 0);
    setTimeout(() => {
      document.body.classList.remove('no-scroll');
      loader.classList.add('ld-hide');
      setTimeout(() => loader.classList.add('ld-gone'), 1600);
    }, wait);
  }
  document.body.classList.add('no-scroll');
  if (document.readyState === 'complete') {
    hideLoader();
  } else {
    window.addEventListener('load', hideLoader);
    setTimeout(hideLoader, 4500); // safety net
  }

  /* ================= NAV: scrolled state + mobile menu ================= */
  const nav = document.getElementById('nav');
  const ham = document.getElementById('ham');
  const mob = document.getElementById('mob');

  function onScrollNav(){
    if (window.scrollY > 40) nav.classList.add('scrolled');
    else nav.classList.remove('scrolled');
  }
  onScrollNav();
  window.addEventListener('scroll', onScrollNav, { passive:true });

  function toggleMenu(open){
    const isOpen = open !== undefined ? open : !mob.classList.contains('open');
    mob.classList.toggle('open', isOpen);
    ham.classList.toggle('open', isOpen);
    ham.setAttribute('aria-expanded', String(isOpen));
  }
  ham.addEventListener('click', () => toggleMenu());
  mob.querySelectorAll('a').forEach(a => a.addEventListener('click', () => toggleMenu(false)));

  /* ================= SCROLL REVEAL ================= */
  const revEls = document.querySelectorAll('.rev');
  const revObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in');
        revObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.14, rootMargin: '0px 0px -60px 0px' });
  revEls.forEach(el => revObserver.observe(el));

  /* ================= COUNTERS ================= */
  function animateCount(el, target, prefix, suffix, duration = 1700){
    const start = performance.now();
    function tick(now){
      const p = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      const val = Math.round(target * eased);
      el.textContent = `${prefix}${val}${suffix}`;
      if (p < 1) requestAnimationFrame(tick);
      else el.textContent = `${prefix}${target}${suffix}`;
    }
    requestAnimationFrame(tick);
  }

  const countTargets = document.querySelectorAll('[data-count], [data-hero-count]');
  const countObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      const raw = el.getAttribute('data-count') ?? el.getAttribute('data-hero-count');
      const target = parseInt(raw, 10);
      if (!isNaN(target)) {
        const prefix = el.getAttribute('data-prefix') || '';
        const suffix = el.getAttribute('data-suffix') || '';
        animateCount(el, target, prefix, suffix);
      }
      countObserver.unobserve(el);
    });
  }, { threshold: 0.5 });
  countTargets.forEach(el => countObserver.observe(el));

  /* ================= TYPEWRITER ================= */
  const twEl = document.getElementById('twText');
  if (twEl) {
    const words = ['Puertas de madera', 'Clósets y vestidores', 'Muebles a medida', 'Reparaciones', 'Mantenimiento general'];
    let wi = 0, ci = 0, deleting = false;

    function typeLoop(){
      const word = words[wi];
      if (!deleting) {
        ci++;
        twEl.textContent = word.slice(0, ci);
        if (ci === word.length) {
          deleting = true;
          setTimeout(typeLoop, 1500);
          return;
        }
      } else {
        ci--;
        twEl.textContent = word.slice(0, ci);
        if (ci === 0) {
          deleting = false;
          wi = (wi + 1) % words.length;
        }
      }
      setTimeout(typeLoop, deleting ? 35 : 65);
    }
    setTimeout(typeLoop, 1600);
  }

  /* ================= PARTICLES ================= */
  function initParticles(canvasId, opts = {}){
    const canvas = document.getElementById(canvasId);
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const density = opts.density || 55;
    const color = opts.color || '200,146,63';
    let particles = [];
    let w, h, raf;

    function resize(){
      const rect = canvas.parentElement.getBoundingClientRect();
      w = canvas.width = rect.width;
      h = canvas.height = rect.height;
    }

    function makeParticles(){
      const count = Math.max(18, Math.round((w * h) / (1400 * 1000 / density)));
      particles = Array.from({ length: count }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        r: Math.random() * 2 + 0.6,
        vy: Math.random() * 0.35 + 0.08,
        vx: (Math.random() - 0.5) * 0.25,
        o: Math.random() * 0.5 + 0.15
      }));
    }

    function draw(){
      ctx.clearRect(0, 0, w, h);
      particles.forEach(p => {
        p.y -= p.vy;
        p.x += p.vx;
        if (p.y < -6) { p.y = h + 6; p.x = Math.random() * w; }
        if (p.x < -6) p.x = w + 6;
        if (p.x > w + 6) p.x = -6;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${color},${p.o})`;
        ctx.fill();
      });
      raf = requestAnimationFrame(draw);
    }

    let resizeTimer;
    window.addEventListener('resize', () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => { resize(); makeParticles(); }, 200);
    });

    resize();
    makeParticles();
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) draw();
  }

  initParticles('pcanvas', { density: 60, color: '232,197,128' });
  initParticles('pcanvasWhy', { density: 40, color: '200,146,63' });
  initParticles('pcanvasGaleria', { density: 40, color: '232,197,128' });

  /* ================= CONTACT FORM -> WHATSAPP ================= */
  const form = document.getElementById('cForm');
  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!form.checkValidity()) {
        form.reportValidity();
        return;
      }
      const nombre = form.nombre.value.trim();
      const telefono = form.telefono.value.trim();
      const tipo = form.tipo.value;
      const mensaje = form.mensaje.value.trim();

      let text = `Hola, mi nombre es ${nombre}.\n`;
      text += `Me interesa cotizar: ${tipo}.\n`;
      text += `Mi teléfono es ${telefono}.`;
      if (mensaje) text += `\nDetalles: ${mensaje}`;

      const url = `https://wa.me/529982237133?text=${encodeURIComponent(text)}`;
      window.open(url, '_blank', 'noopener,noreferrer');
    });
  }
})();
