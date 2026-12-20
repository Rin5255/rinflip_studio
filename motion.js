/* Анимации интерфейса: появление блоков при прокрутке, прогресс чтения,
   «сжатие» шапки, параллакс, наклон карточек и счётчики чисел. */
(() => {
  'use strict';

  const root = document.documentElement;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const supportsIo = 'IntersectionObserver' in window;

  /* ---------- прогресс чтения ---------- */
  const progress = document.createElement('div');
  progress.className = 'read-progress';
  progress.setAttribute('aria-hidden', 'true');
  progress.innerHTML = '<span></span>';
  document.body.append(progress);
  const progressBar = progress.firstElementChild;

  /* ---------- шапка при прокрутке ---------- */
  const header = document.querySelector('.site-header');

  let scrollFrame = 0;
  const onScroll = () => {
    scrollFrame = 0;
    const y = window.scrollY || 0;

    if (header) header.classList.toggle('is-scrolled', y > 10);

    if (progressBar) {
      const height = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = height > 0 ? Math.min(1, Math.max(0, y / height)) : 0;
      progressBar.style.transform = `scaleX(${ratio})`;
    }

    document.querySelectorAll('[data-parallax]').forEach((el) => {
      const factor = parseFloat(el.dataset.parallax || '0.1') || 0.1;
      const rect = el.getBoundingClientRect();
      const offset = (rect.top + rect.height / 2 - window.innerHeight / 2) * -factor;
      el.style.setProperty('--parallax-y', `${offset.toFixed(1)}px`);
    });
  };

  window.addEventListener(
    'scroll',
    () => {
      if (!scrollFrame) scrollFrame = window.requestAnimationFrame(onScroll);
    },
    { passive: true },
  );
  window.addEventListener('resize', onScroll, { passive: true });
  onScroll();

  /* ---------- каскадное появление блоков ---------- */
  const revealItems = Array.from(document.querySelectorAll('[data-reveal]'));

  if (revealItems.length) {
    // задержка по порядку внутри одного родителя — получается «волна»
    const groups = new Map();
    revealItems.forEach((el) => {
      const parent = el.parentElement || document.body;
      if (!groups.has(parent)) groups.set(parent, []);
      groups.get(parent).push(el);
    });
    groups.forEach((list) => {
      list.forEach((el, i) => {
        el.style.setProperty('--reveal-delay', `${Math.min(i * 70, 420)}ms`);
      });
    });

    if (supportsIo && !reduceMotion) {
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            entry.target.classList.add('is-in');
            observer.unobserve(entry.target);
          });
        },
        { threshold: 0.12, rootMargin: '0px 0px -6% 0px' },
      );
      revealItems.forEach((el) => observer.observe(el));
    } else {
      revealItems.forEach((el) => el.classList.add('is-in'));
    }
  }

  /* ---------- счётчики чисел ---------- */
  const counters = Array.from(document.querySelectorAll('[data-count]'));

  const animateCount = (el) => {
    const target = parseFloat(el.dataset.count || '0');
    const decimals = parseInt(el.dataset.decimals || '0', 10);
    const prefix = el.dataset.prefix || '';
    const suffix = el.dataset.suffix || '';
    const format = (value) =>
      prefix +
      value.toLocaleString('ru-RU', {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
      }) +
      suffix;

    if (reduceMotion || !target) {
      el.textContent = format(target);
      return;
    }

    const duration = 900;
    const start = performance.now();
    const step = (now) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      el.textContent = format(target * eased);
      if (t < 1) window.requestAnimationFrame(step);
    };
    window.requestAnimationFrame(step);
  };

  counters.forEach((el) => {
    if (!supportsIo || reduceMotion) {
      animateCount(el);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          animateCount(entry.target);
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.4 },
    );
    observer.observe(el);
  });

  /* ---------- наклон карточек под курсором ---------- */
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (finePointer && !reduceMotion) {
    document.querySelectorAll('[data-tilt]').forEach((card) => {
      const strength = parseFloat(card.dataset.tilt || '6') || 6;
      let raf = 0;

      const reset = () => {
        card.style.transform = '';
        card.classList.remove('is-tilting');
      };

      card.addEventListener('pointermove', (event) => {
        if (raf) return;
        raf = window.requestAnimationFrame(() => {
          raf = 0;
          const rect = card.getBoundingClientRect();
          const x = (event.clientX - rect.left) / rect.width - 0.5;
          const y = (event.clientY - rect.top) / rect.height - 0.5;
          card.classList.add('is-tilting');
          card.style.transform = `perspective(900px) rotateY(${(x * strength).toFixed(2)}deg) rotateX(${(-y * strength).toFixed(2)}deg) translateY(-4px)`;
        });
      });

      card.addEventListener('pointerleave', reset);
      card.addEventListener('pointercancel', reset);
    });
  }

  /* ---------- появление «снежинки» в герое ---------- */
  const heroScene = document.querySelector('[data-hero-scene]');
  if (heroScene) {
    window.requestAnimationFrame(() => heroScene.classList.add('is-ready'));
  }
})();
