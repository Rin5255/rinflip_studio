/* Свайп-галерея: прокрутка со снапом, точки, счётчик, перетаскивание мышью. */
(() => {
  'use strict';

  const galleries = document.querySelectorAll('[data-gallery]');
  if (!galleries.length) return;

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  galleries.forEach((root) => {
    const track = root.querySelector('[data-track]');
    const slides = Array.from(root.querySelectorAll('[data-slide]'));
    const dotsBox = root.querySelector('[data-dots]');
    const counter = root.querySelector('[data-count]');
    const prev = root.querySelector('[data-prev]');
    const next = root.querySelector('[data-next]');
    if (!track || slides.length === 0) return;

    let index = 0;
    let frame = 0;

    /* точки навигации строим из количества слайдов */
    const dots = slides.map((slide, i) => {
      const dot = document.createElement('button');
      dot.type = 'button';
      dot.className = 'swipe-dot';
      dot.setAttribute('aria-label', `Слайд ${i + 1}`);
      dot.addEventListener('click', () => goTo(i));
      dotsBox?.append(dot);
      return dot;
    });

    if (slides.length < 2) {
      root.classList.add('is-single');
      dotsBox?.remove();
      prev?.remove();
      next?.remove();
      return;
    }

    const slideStep = () => {
      const rect = slides[0].getBoundingClientRect();
      const gap = parseFloat(getComputedStyle(track).columnGap || '0') || 0;
      return rect.width + gap;
    };

    const goTo = (target) => {
      const i = Math.max(0, Math.min(slides.length - 1, target));
      index = i;
      const left = i * slideStep();
      if (typeof track.scrollTo === 'function') {
        track.scrollTo({ left, behavior: reduceMotion ? 'auto' : 'smooth' });
      } else {
        track.scrollLeft = left;
      }
      paint(i);
    };

    function paint(active) {
      dots.forEach((dot, i) => dot.classList.toggle('is-active', i === active));
      if (counter) counter.textContent = `${active + 1} / ${slides.length}`;
      if (prev) prev.disabled = active === 0;
      if (next) next.disabled = active === slides.length - 1;
    }

    /* определяем активный слайд по позиции прокрутки */
    const syncFromScroll = () => {
      frame = 0;
      const step = slideStep();
      if (!step) return;
      const current = Math.round(track.scrollLeft / step);
      const clamped = Math.max(0, Math.min(slides.length - 1, current));
      if (clamped !== index) {
        index = clamped;
        paint(clamped);
      } else if (counter && !counter.textContent) {
        paint(clamped);
      }
    };

    track.addEventListener(
      'scroll',
      () => {
        if (!frame) frame = window.requestAnimationFrame(syncFromScroll);
      },
      { passive: true },
    );

    prev?.addEventListener('click', () => goTo(index - 1));
    next?.addEventListener('click', () => goTo(index + 1));

    /* клавиатура */
    track.addEventListener('keydown', (event) => {
      if (event.key === 'ArrowRight') {
        event.preventDefault();
        goTo(index + 1);
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        goTo(index - 1);
      }
    });

    /* перетаскивание мышью: на тач-экранах работает нативный свайп */
    let dragging = false;
    let startX = 0;
    let startScroll = 0;
    let moved = false;

    track.addEventListener('pointerdown', (event) => {
      if (event.pointerType !== 'mouse' || event.button !== 0) return;
      dragging = true;
      moved = false;
      startX = event.clientX;
      startScroll = track.scrollLeft;
      track.classList.add('is-dragging');
      track.setPointerCapture?.(event.pointerId);
    });

    track.addEventListener('pointermove', (event) => {
      if (!dragging) return;
      const delta = event.clientX - startX;
      if (Math.abs(delta) > 4) moved = true;
      track.scrollLeft = startScroll - delta;
    });

    const endDrag = (event) => {
      if (!dragging) return;
      dragging = false;
      track.classList.remove('is-dragging');
      if (event?.pointerId !== undefined) track.releasePointerCapture?.(event.pointerId);
      if (moved) {
        const step = slideStep();
        goTo(Math.round(track.scrollLeft / step));
      }
    };

    track.addEventListener('pointerup', endDrag);
    track.addEventListener('pointercancel', endDrag);
    track.addEventListener('pointerleave', endDrag);

    /* клик по картинке после перетаскивания не должен считаться навигацией */
    track.addEventListener(
      'click',
      (event) => {
        if (moved) {
          event.preventDefault();
          event.stopPropagation();
          moved = false;
        }
      },
      true,
    );

    /* пересчёт при изменении ширины */
    let resizeFrame = 0;
    window.addEventListener(
      'resize',
      () => {
        if (resizeFrame) return;
        resizeFrame = window.requestAnimationFrame(() => {
          resizeFrame = 0;
          track.scrollLeft = index * slideStep();
        });
      },
      { passive: true },
    );

    paint(0);
  });
})();
