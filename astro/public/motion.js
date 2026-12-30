/* Анимации интерфейса: появление блоков при прокрутке,
   «сжатие» шапки, наклон карточек и счётчики чисел. */
(() => {
  'use strict';

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const supportsIo = 'IntersectionObserver' in window;

  /* ---------- шапка при прокрутке ---------- */
  const header = document.querySelector('.site-header');

  let scrollFrame = 0;

  const onScroll = () => {
    scrollFrame = 0;
    const y = window.scrollY || 0;
    if (header) header.classList.toggle('is-scrolled', y > 10);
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

  /* ---------- «жидкое стекло»: линза в навигации ---------- */
  const mainNav = document.querySelector('[data-main-nav]');
  const navLens = mainNav && mainNav.querySelector('.nav-lens');

  if (mainNav && navLens) {
    const navLinks = Array.from(mainNav.querySelectorAll('a'));
    const activeLink = mainNav.querySelector('a[aria-current="page"]');
    let current = null;

    const place = (link) => {
      if (!link) {
        navLens.style.opacity = '0';
        current = null;
        return;
      }
      const navRect = mainNav.getBoundingClientRect();
      const linkRect = link.getBoundingClientRect();
      navLens.style.width = `${linkRect.width}px`;
      navLens.style.transform = `translate3d(${linkRect.left - navRect.left - mainNav.clientLeft}px, 0, 0)`;
      navLens.style.opacity = '1';
      if (current && current !== link) {
        navLens.classList.remove('is-move');
        void navLens.offsetWidth; // перезапуск анимации на каждом переходе
        navLens.classList.add('is-move');
      }
      current = link;
    };

    // до загрузки шрифтов ширины пунктов другие — прилипаем к ним один раз молча
    place(activeLink);
    navLens.style.transition = 'none';
    requestAnimationFrame(() => {
      place(activeLink);
      navLens.style.transition = '';
    });
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => place(current || activeLink));
    }

    navLinks.forEach((link) => {
      link.addEventListener('pointerenter', () => place(link));
      link.addEventListener('focus', () => place(link));
    });
    mainNav.addEventListener('pointerleave', () => place(activeLink));
    mainNav.addEventListener('focusout', (event) => {
      if (!mainNav.contains(event.relatedTarget)) place(activeLink);
    });
    window.addEventListener('resize', () => place(current || activeLink), { passive: true });
  }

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
      // порядок как у глаза: сверху вниз, слева направо
      const ordered = list.slice().sort((a, b) => {
        const ra = a.getBoundingClientRect();
        const rb = b.getBoundingClientRect();
        return Math.abs(ra.top - rb.top) > 12 ? ra.top - rb.top : ra.left - rb.left;
      });
      ordered.forEach((el, i) => {
        // волна: шаг 80 мс, но не больше 480 мс на группу
        el.style.setProperty('--reveal-delay', `${Math.min(i * 80, 480)}ms`);
      });
    });

    if (supportsIo && !reduceMotion) {
      const pending = new Set(revealItems);
      const revealNow = (el) => {
        if (!pending.has(el)) return;
        pending.delete(el);
        el.classList.add('is-in');
        observer.unobserve(el);
      };

      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) revealNow(entry.target);
          });
        },
        { threshold: 0, rootMargin: '0px 0px -8% 0px' },
      );
      revealItems.forEach((el) => observer.observe(el));
      window.__rfMotion = true;

      /* страховка от быстрой прокрутки: если блок проскочил между кадрами
         наблюдателя, показываем его сразу — иначе он останется невидимым */
      const sweep = () => {
        if (!pending.size) return;
        const limit = window.innerHeight * 0.92;
        pending.forEach((el) => {
          if (el.getBoundingClientRect().top < limit) revealNow(el);
        });
      };

      let sweepFrame = 0;
      const onScrollSweep = () => {
        if (sweepFrame) return;
        sweepFrame = window.requestAnimationFrame(() => {
          sweepFrame = 0;
          sweep();
        });
      };

      window.addEventListener('scroll', onScrollSweep, { passive: true });
      window.addEventListener('resize', onScrollSweep, { passive: true });
      window.addEventListener('load', sweep, { once: true });
      sweep();
    } else {
      revealItems.forEach((el) => el.classList.add('is-in'));
      window.__rfMotion = true;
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
