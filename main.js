{
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const root = document.documentElement;

  /* ---------- Texto que se escribe solo bajo el nombre ---------- */
  const typed = document.querySelector('.typed-word');
  if (typed && !reduceMotion) {
    // Las palabras vienen del HTML (data-words), así sirven para la versión en español y en inglés
    const words = (typed.closest('.typed').dataset.words || 'frontend,backend,full-stack').split(',');
    let w = 0, i = words[0].length, deleting = true;
    const tick = () => {
      typed.textContent = words[w].slice(0, i);
      let delay = deleting ? 55 : 95;
      if (deleting && i === 0) { deleting = false; w = (w + 1) % words.length; delay = 300; }
      else if (!deleting && i === words[w].length) { deleting = true; delay = 2000; }
      i += deleting ? -1 : 1;
      setTimeout(tick, delay);
    };
    setTimeout(tick, 2400);
  }

  /* ---------- Cruceta de dibujo que sigue al ratón ---------- */
  const room = document.getElementById('room');
  if (room && finePointer && !reduceMotion) {
    const label = room.querySelector('.ch-label');
    room.addEventListener('pointerenter', () => room.classList.add('is-hover'));
    room.addEventListener('pointerleave', () => room.classList.remove('is-hover'));
    room.addEventListener('pointermove', e => {
      const r = room.getBoundingClientRect();
      const x = e.clientX - r.left, y = e.clientY - r.top;
      room.style.setProperty('--cx', `${x}px`);
      room.style.setProperty('--cy', `${y}px`);
      // 1 cuadro de 24 px = 10 cm en el "plano"
      label.textContent = `x ${(x / 24 * 0.1).toFixed(2)} m · y ${(y / 24 * 0.1).toFixed(2)} m`;
    });
  }

  /* ---------- Botones magnéticos ---------- */
  if (finePointer && !reduceMotion) {
    document.querySelectorAll('.magnetic').forEach(el => {
      el.addEventListener('pointermove', e => {
        const r = el.getBoundingClientRect();
        const dx = (e.clientX - r.left - r.width / 2) * 0.25;
        const dy = (e.clientY - r.top - r.height / 2) * 0.35;
        el.style.transform = `translate(${dx}px, ${dy}px)`;
      });
      el.addEventListener('pointerleave', () => { el.style.transform = ''; });
    });
  }

  /* ---------- Cinta de tecnologías infinita ---------- */
  // Las dos cintas avanzan a la misma velocidad aunque tengan distinta longitud
  if (!reduceMotion) {
    const speed = 50; // píxeles por segundo
    const tracks = document.querySelectorAll('.marquee-track');
    tracks.forEach(t => { t.innerHTML += t.innerHTML; });
    // Se recalcula cada vez que cambia el ancho de una cinta (por ejemplo, al terminar de cargar la tipografía)
    const setSpeed = t => t.style.setProperty('--dur', `${(t.scrollWidth / 2) / speed}s`);
    const speedObserver = new ResizeObserver(entries => entries.forEach(e => setSpeed(e.target)));
    tracks.forEach(t => { setSpeed(t); speedObserver.observe(t); });
  }

  /* ---------- Proyectos: reparto sin huecos ---------- */
  const projects = document.querySelectorAll('.project');
  function layoutProjects() {
    const visible = [...projects];
    const n = visible.length;
    const w = window.innerWidth;
    const perRow = w > 960 ? 3 : w > 640 ? 2 : 1;
    visible.forEach((p, i) => {
      let span = 6 / perRow;
      if (perRow === 3) {
        const rest = n % 3;
        if (n === 1) span = 6;
        else if (rest === 2 && i < 2) span = 3;          // 5 → 2 + 3
        else if (rest === 1 && i < 4) span = 3;          // 4 → 2 + 2, 7 → 2 + 2 + 3
      } else if (perRow === 2 && n % 2 === 1 && i === n - 1) {
        span = 6;                                         // la última ocupa toda la fila
      }
      p.style.setProperty('--span', span);
    });
  }
  layoutProjects();
  window.addEventListener('resize', layoutProjects);

  /* ---------- Aparición al hacer scroll ---------- */
  document.querySelectorAll('.project-list, .c-grid, .services, .about-text, .edu-list, .lang-list').forEach(group => {
    [...group.children].forEach((el, i) => el.style.setProperty('--d', `${(i % 6) * 0.08}s`));
  });


  const animated = document.querySelectorAll('.draw, .line, .reveal');
  const onReveal = el => el.classList.add('in');
  if (reduceMotion || !('IntersectionObserver' in window)) {
    animated.forEach(onReveal);
  } else {
    const revealObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) { onReveal(entry.target); revealObserver.unobserve(entry.target); }
      });
    }, { rootMargin: '0px 0px -10% 0px', threshold: 0.1 });
    animated.forEach(el => revealObserver.observe(el));
  }

  /* ---------- Enlace activo en el menú ---------- */
  const navLinks = [...document.querySelectorAll('.topbar nav a')];
  const sections = navLinks.map(a => document.querySelector(a.getAttribute('href'))).filter(Boolean);
  if ('IntersectionObserver' in window) {
    const navObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        navLinks.forEach(a => a.classList.toggle('is-active', a.getAttribute('href') === `#${entry.target.id}`));
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach(s => navObserver.observe(s));
  }

  /* ---------- Scroll: progreso, parallax, retrato y línea de tiempo ---------- */
  const topbar = document.querySelector('.topbar');
  const parallax = document.querySelectorAll('[data-parallax]');
  const ring = document.querySelector('.portrait-ring');
  const hero = document.querySelector('.hero');
  const timeline = document.getElementById('timeline');
  const tlItems = timeline ? [...timeline.querySelectorAll('.tl-item')] : [];
  let ticking = false;

  function onScroll() {
    const y = window.scrollY;
    const vh = window.innerHeight;
    const max = root.scrollHeight - vh;
    root.style.setProperty('--p', max > 0 ? (y / max).toFixed(4) : 0);
    topbar?.classList.toggle('is-scrolled', y > 8);

    if (!reduceMotion && hero && y < hero.offsetHeight * 1.2) {
      parallax.forEach(el => { el.style.transform = `translate3d(0, ${y * parseFloat(el.dataset.parallax)}px, 0)`; });
      if (ring) ring.style.setProperty('--spin', `${y * 0.3}deg`);
    }

    if (timeline) {
      const r = timeline.getBoundingClientRect();
      const mark = vh * 0.6; // la línea se rellena hasta el 60 % de la pantalla
      const progress = Math.min(1, Math.max(0, (mark - r.top) / r.height));
      timeline.style.setProperty('--tl', reduceMotion ? 1 : progress.toFixed(3));
      tlItems.forEach(item => item.classList.toggle('passed', reduceMotion || item.getBoundingClientRect().top + 10 < mark));
    }
    ticking = false;
  }
  window.addEventListener('scroll', () => { if (!ticking) { requestAnimationFrame(onScroll); ticking = true; } }, { passive: true });
  window.addEventListener('resize', onScroll);
  onScroll();

  /* ---------- Menú móvil ---------- */
  const menuBtn = document.querySelector('.menu-toggle');
  if (menuBtn) {
    const bar = document.querySelector('.topbar');
    const en = document.documentElement.lang === 'en';
    const labels = en ? ['Open menu', 'Close menu'] : ['Abrir menú', 'Cerrar menú'];
    const setMenu = open => {
      bar.classList.toggle('menu-open', open);
      menuBtn.setAttribute('aria-expanded', String(open));
      menuBtn.setAttribute('aria-label', labels[open ? 1 : 0]);
    };
    menuBtn.addEventListener('click', () => setMenu(!bar.classList.contains('menu-open')));
    document.querySelectorAll('#site-nav a').forEach(a => a.addEventListener('click', () => setMenu(false)));
    document.addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });
  }

  /* ---------- Año del pie ---------- */
  const year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();
}
