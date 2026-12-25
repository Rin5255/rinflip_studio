/* Витрина этапов работы (раздел «Этапы работы» на странице «Сайты»).
   Переключает экраны стрелками, сегментами и свайпом, сама листает раз в 3 секунды.
   Останавливается на наведении, фокусе, скрытой вкладке и при «уменьшить движение». */
(() => {
  const root = document.querySelector('[data-stages]');
  if (!root) return;

  const slides = Array.from(root.querySelectorAll('[data-slide]'));
  const copies = Array.from(root.querySelectorAll('.stage-copy-item'));
  const segs = Array.from(root.querySelectorAll('[data-stage-jump]'));
  const bars = segs.map((seg) => seg.querySelector('i'));
  const stage = root.querySelector('.stage');
  const view = root.querySelector('[data-stage-view]');
  const prevBtn = root.querySelector('[data-stage-prev]');
  const nextBtn = root.querySelector('[data-stage-next]');
  const playBtn = root.querySelector('[data-stage-play]');
  const playIcon = playBtn ? playBtn.querySelector('path') : null;
  const total = slides.length;
  if (!total) return;

  const DURATION = 3000;
  const motionPref = window.matchMedia('(prefers-reduced-motion: reduce)');

  let index = 0;
  let playing = !motionPref.matches;
  let hovered = false;
  let visible = true;
  let elapsed = 0;
  let last = 0;
  let frame = 0;

  const paintProgress = (value) => {
    const clamped = Math.max(0, Math.min(1, value));
    bars.forEach((bar, i) => {
      if (!bar) return;
      const part = i < index ? 1 : i === index ? clamped : 0;
      bar.style.transform = `scaleX(${part})`;
    });
  };

  const show = (next) => {
    index = (next + total) % total;
    slides.forEach((slide, i) => {
      const active = i === index;
      slide.classList.toggle('is-active', active);
      slide.setAttribute('aria-hidden', active ? 'false' : 'true');
    });
    copies.forEach((copy, i) => {
      const active = i === index;
      copy.classList.toggle('is-active', active);
      copy.setAttribute('aria-hidden', active ? 'false' : 'true');
    });
    segs.forEach((seg, i) => seg.setAttribute('aria-current', i === index ? 'true' : 'false'));
    elapsed = 0;
    paintProgress(playing ? 0 : 1);
  };

  const loop = (now) => {
    const delta = last ? Math.min(now - last, 140) : 0;
    last = now;
    if (playing && !hovered && visible && !document.hidden) {
      elapsed += delta;
      if (elapsed >= DURATION) show(index + 1);
    }
    paintProgress(playing ? elapsed / DURATION : 1);
    frame = window.requestAnimationFrame(loop);
  };

  const syncLoop = () => {
    const need = visible && !document.hidden;
    if (need && !frame) {
      last = 0;
      frame = window.requestAnimationFrame(loop);
    } else if (!need && frame) {
      window.cancelAnimationFrame(frame);
      frame = 0;
      last = 0;
    }
  };

  const setPlaying = (on) => {
    playing = on;
    if (on) elapsed = 0;
    if (playBtn) {
      playBtn.setAttribute('aria-pressed', on ? 'false' : 'true');
      playBtn.setAttribute('aria-label', on ? 'Пауза' : 'Включить показ');
    }
    if (playIcon) playIcon.setAttribute('d', on ? 'M9 6v12M15 6v12' : 'M8 5l12 7-12 7z');
    paintProgress(on ? 0 : 1);
  };

  if (prevBtn) prevBtn.addEventListener('click', () => show(index - 1));
  if (nextBtn) nextBtn.addEventListener('click', () => show(index + 1));
  segs.forEach((seg, i) => seg.addEventListener('click', () => show(i)));
  if (playBtn) {
    playBtn.addEventListener('click', () => {
      setPlaying(!playing);
      syncLoop();
    });
  }

  if (view) {
    view.addEventListener('keydown', (event) => {
      if (event.key === 'ArrowRight') {
        event.preventDefault();
        show(index + 1);
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        show(index - 1);
      } else if (event.key === 'Home') {
        event.preventDefault();
        show(0);
      } else if (event.key === 'End') {
        event.preventDefault();
        show(total - 1);
      }
    });

    let startX = 0;
    let startY = 0;
    let tracking = false;
    view.addEventListener('pointerdown', (event) => {
      if (event.pointerType === 'mouse' && event.button !== 0) return;
      tracking = true;
      startX = event.clientX;
      startY = event.clientY;
    });
    view.addEventListener('pointerup', (event) => {
      if (!tracking) return;
      tracking = false;
      const dx = event.clientX - startX;
      const dy = event.clientY - startY;
      if (Math.abs(dx) < 44 || Math.abs(dx) < Math.abs(dy)) return;
      show(dx < 0 ? index + 1 : index - 1);
    });
    view.addEventListener('pointercancel', () => {
      tracking = false;
    });
  }

  if (stage) {
    stage.addEventListener('pointerenter', () => {
      hovered = true;
    });
    stage.addEventListener('pointerleave', () => {
      hovered = false;
    });
    stage.addEventListener('focusin', () => {
      hovered = true;
    });
    stage.addEventListener('focusout', (event) => {
      if (!stage.contains(event.relatedTarget)) hovered = false;
    });
  }

  document.addEventListener('visibilitychange', () => {
    syncLoop();
  });

  const onMotionChange = () => {
    if (motionPref.matches) {
      setPlaying(false);
    } else if (!playing) {
      setPlaying(true);
    }
  };
  if (motionPref.addEventListener) motionPref.addEventListener('change', onMotionChange);
  else if (motionPref.addListener) motionPref.addListener(onMotionChange);

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        visible = entries[0].isIntersecting;
        syncLoop();
      },
      { threshold: 0.2 }
    );
    observer.observe(root);
  } else {
    syncLoop();
  }

  setPlaying(playing);
  syncLoop();
})();
