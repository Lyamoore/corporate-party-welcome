(() => {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ===== 1. СНЕЖИНКИ ===== */
  const initSnow = () => {
    if (prefersReducedMotion) return;
    const canvas = document.getElementById('snow-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    const isMobile = window.innerWidth < 760;
    const COUNT = isMobile ? 28 : 52;
    let width, height, particles;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = canvas.width = window.innerWidth * dpr;
      height = canvas.height = window.innerHeight * dpr;
      canvas.style.width = window.innerWidth + 'px';
      canvas.style.height = window.innerHeight + 'px';
    };

    const spawn = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      particles = Array.from({ length: COUNT }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        r: (Math.random() * 1.6 + 0.5) * dpr,
        vy: (Math.random() * 0.4 + 0.2) * dpr,
        vx: (Math.random() - 0.5) * 0.3 * dpr,
        o: Math.random() * 0.45 + 0.2,
        wobble: Math.random() * Math.PI * 2,
        ws: Math.random() * 0.012 + 0.004
      }));
    };

    const draw = () => {
      ctx.clearRect(0, 0, width, height);
      for (const p of particles) {
        p.y += p.vy;
        p.wobble += p.ws;
        p.x += p.vx + Math.sin(p.wobble) * 0.25;
        if (p.y > height + 8) { p.y = -8; p.x = Math.random() * width; }
        if (p.x > width + 8) p.x = -8;
        if (p.x < -8) p.x = width + 8;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255,255,255,${p.o})`;
        ctx.fill();
      }
      requestAnimationFrame(draw);
    };

    resize();
    spawn();
    draw();
    window.addEventListener('resize', () => { resize(); spawn(); }, { passive: true });
  };

  /* ===== 2. ПОЯВЛЕНИЕ ПРИ СКРОЛЛЕ ===== */
  const initReveal = () => {
    const items = document.querySelectorAll('.reveal');
    if (!items.length) return;

    if (prefersReducedMotion) {
      items.forEach(el => el.classList.add('is-visible'));
      return;
    }

    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry, i) => {
        if (entry.isIntersecting) {
          setTimeout(() => entry.target.classList.add('is-visible'), i * 80);
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.14, rootMargin: '0px 0px -40px 0px' });

    items.forEach(el => io.observe(el));
  };

  /* ===== 3. ЛАЙТБОКС ===== */
  const initLightbox = () => {
    const gallery = document.getElementById('dresscode-gallery');
    const lb = document.getElementById('lightbox');
    const img = document.getElementById('lightbox-img');
    const closeBtn = document.getElementById('lightbox-close');
    if (!gallery || !lb || !img || !closeBtn) return;

    const open = (src) => {
      img.src = src;
      img.alt = 'Увеличенное изображение дресс-кода';
      lb.classList.add('is-open');
      document.body.style.overflow = 'hidden';
    };
    const close = () => {
      lb.classList.remove('is-open');
      img.src = '';
      document.body.style.overflow = '';
    };

    gallery.addEventListener('click', (e) => {
      const btn = e.target.closest('.gallery__item');
      if (btn) open(btn.dataset.img);
    });
    closeBtn.addEventListener('click', close);
    lb.addEventListener('click', (e) => { if (e.target === lb) close(); });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && lb.classList.contains('is-open')) close();
    });
  };

  /* ===== 4. МУЗЫКА (две кнопки синхронно, промо скроллит) ===== */
const initMusic = () => {
  const buttons = document.querySelectorAll('.js-music-btn');
  const audio = document.getElementById('bg-music');
  if (!buttons.length || !audio) return;

  let playing = false;
  let userStopped = false;

  const setState = (state) => {
    playing = state;
    buttons.forEach(btn => {
      btn.classList.toggle('is-playing', state);
      btn.setAttribute('aria-label', state ? 'Выключить музыку' : 'Включить музыку');
      btn.title = state ? 'Выключить музыку' : 'Включить музыку';
    });
  };

  const play = async () => {
    try {
      await audio.play();
      setState(true);
      return true;
    } catch (err) {
      console.warn('Музыка недоступна:', err);
      setState(false);
      return false;
    }
  };

  buttons.forEach(btn => {
    btn.addEventListener('click', async () => {
      if (playing) {
        audio.pause();
        setState(false);
        userStopped = true;
      } else {
        userStopped = false;
        const ok = await play();
        const target = btn.dataset.scroll;
        if (ok && target) {
          const el = document.getElementById(target);
          if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }
    });
  });

  // Одноразовый автозапуск при первом действии пользователя.
  // Пропускаем, если клик пришёлся на кнопку музыки (её обработает toggle).
  const tryOnce = (e) => {
    if (e.target && e.target.closest && e.target.closest('.js-music-btn')) return;
    if (!playing && !userStopped) play();
    document.removeEventListener('pointerdown', tryOnce);
    document.removeEventListener('keydown', tryOnce);
  };
  document.addEventListener('pointerdown', tryOnce);
  document.addEventListener('keydown', tryOnce);
};

/* ===== 5. ТЁПЛОЕ СВЕЧЕНИЕ ЗА КУРСОРОМ (только десктоп) ===== */
const initCursorGlow = () => {
  if (prefersReducedMotion) return;
  if (window.matchMedia('(pointer: coarse)').matches) return;
  const glow = document.getElementById('cursor-glow');
  if (!glow) return;

  document.addEventListener('mousemove', (e) => {
    glow.style.transform = `translate(${e.clientX}px, ${e.clientY}px) translate(-50%, -50%)`;
    glow.style.opacity = '1';
  }, { passive: true });

  document.addEventListener('mouseleave', () => {
    glow.style.opacity = '0';
  });
};

/* ===== 6. БЕГУЩАЯ СТРОКА (без пустот на широких экранах) ===== */
let marqueeOriginal = null;
const initMarquee = () => {
  const track = document.querySelector('.marquee__track');
  if (!track) return;
  if (!marqueeOriginal) marqueeOriginal = Array.from(track.children);
  if (!marqueeOriginal.length) return;

  // Докрашиваем копии, пока одна «половина» ленты не станет шире вьюпорта.
  // translateX(-50%) сдвигает на половину — значит, полоса всегда должна
  // быть минимум в 2 раза шире окна, чтобы не было разрыва.
  let safety = 0;
  while (track.offsetWidth < window.innerWidth * 2 && safety < 60) {
    marqueeOriginal.forEach(n => track.appendChild(n.cloneNode(true)));
    safety++;
  }

  // Скорость ~30 px/сек — комфортно и празднично
  const halfWidth = track.offsetWidth / 2;
  track.style.animationDuration = Math.max(20, halfWidth / 30) + 's';
  let resizeTimer;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(initMarquee, 300);
  }, { passive: true });
};

  /* ===== ЗАПУСК ===== */
  const init = () => {
    initSnow();
    initReveal();
    initLightbox();
    initMusic();
    initCursorGlow();
    initMarquee();
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();