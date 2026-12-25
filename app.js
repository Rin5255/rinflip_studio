/* Базовые сценарии: тема, мобильное меню, cookie и аналитика, снег, Фуглер. */
(() => {
  'use strict';

  const root = document.documentElement;
  const store = {
    get(key) {
      try { return localStorage.getItem(key); } catch (e) { return null; }
    },
    set(key, value) {
      try { localStorage.setItem(key, value); } catch (e) {}
    },
  };

  /* ---------- тема ---------- */
  const themeButton = document.querySelector('[data-theme-toggle]');
  const themeMeta = document.querySelector('meta[name="theme-color"]');
  const applyThemeLabel = () => {
    const isDark = root.dataset.theme === 'dark';
    if (themeMeta) themeMeta.setAttribute('content', isDark ? '#080d18' : '#f7f9fc');
    if (!themeButton) return;
    themeButton.setAttribute('aria-label', isDark ? 'Включить светлую тему' : 'Включить тёмную тему');
    themeButton.setAttribute('title', isDark ? 'Светлая тема' : 'Тёмная тема');
  };
  applyThemeLabel();
  if (themeButton) {
    themeButton.addEventListener('click', () => {
      const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
      root.dataset.theme = next;
      store.set('theme', next);
      applyThemeLabel();
    });
  }

  /* ---------- мобильное меню ---------- */
  const mobileNav = document.querySelector('[data-mobile-nav]');
  if (mobileNav) {
    mobileNav.addEventListener('click', (event) => {
      if (event.target.closest('a') && !event.target.closest('summary')) mobileNav.open = false;
    });
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') mobileNav.open = false;
    });
    document.addEventListener('click', (event) => {
      if (mobileNav.open && !mobileNav.contains(event.target)) mobileNav.open = false;
    });
    window.addEventListener('resize', () => {
      if (window.innerWidth > 900) mobileNav.open = false;
    });
  }

  /* ---------- cookie и Яндекс.Метрика ---------- */
  const notice = document.getElementById('cookie-notice');
  const metrikaId = Number(notice?.dataset?.metrika || 0);

  /* Аналитика включена по умолчанию: без данных невозможно понять, что на сайте
     работает. Отказ — кнопка в уведомлении: она выключает счётчик и стирает его cookie. */
  const disableMetrika = () => {
    window.__rfMetrikaOff = true;
    window.ym = function () {};
    document.cookie.split(';').forEach((item) => {
      const name = item.split('=')[0].trim();
      if (!name) return;
      if (name.indexOf('_ym') === 0 || ['yandexuid', 'yuidss', 'ymex', 'gdpr', 'mda'].includes(name)) {
        document.cookie = name + '=; Max-Age=0; path=/';
      }
    });
  };

  const loadMetrika = () => {
    if (window.__rfMetrika || window.__rfMetrikaOff || !metrikaId) return;
    window.__rfMetrika = true;
    window.ym =
      window.ym ||
      function () {
        (window.ym.a = window.ym.a || []).push(arguments);
      };
    window.ym.l = Number(new Date());
    const script = document.createElement('script');
    script.async = true;
    script.src = 'https://mc.yandex.ru/metrika/tag.js';
    script.onload = () => {
      window.ym(metrikaId, 'init', {
        clickmap: true,
        trackLinks: true,
        accurateTrackBounce: true,
        webvisor: true,
      });
    };
    document.head.appendChild(script);
  };

  const showNotice = () => notice && notice.classList.add('is-visible');
  const hideNotice = () => notice && notice.classList.remove('is-visible');

  if (notice) {
    const choice = store.get('cookie_consent');
    if (choice === 'no') {
      disableMetrika();
    } else {
      /* script async: не блокирует отрисовку, поэтому грузим сразу — короткие визиты
         тоже попадают в отчёт, а не теряются до события load */
      loadMetrika();
      if (!choice) showNotice();
    }

    notice.addEventListener('click', (event) => {
      const button = event.target.closest('[data-cookie]');
      if (!button) return;
      const value = button.getAttribute('data-cookie');
      store.set('cookie_consent', value);
      hideNotice();
      if (value === 'no') disableMetrika();
      else loadMetrika();
    });
  }

  document.querySelectorAll('[data-cookie-open]').forEach((button) => {
    button.addEventListener('click', () => {
      hideNotice();
      showNotice();
      notice?.querySelector('[data-cookie]')?.focus();
    });
  });

  /* ---------- снег ---------- */
  const snowLayer = document.getElementById('snow-layer');
  const snowCanvas = document.getElementById('snow-canvas');
  const snowToggle = document.querySelector('[data-snow-toggle]');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let snowRunning = false;
  let snowFrame = 0;
  let flakes = [];
  let ctx = null;
  let snowW = 0;
  let snowH = 0;

  const buildFlake = () => ({
    x: Math.random() * snowW,
    y: Math.random() * snowH,
    r: 0.8 + Math.random() * 1.8,
    vy: 0.25 + Math.random() * 0.7,
    vx: -0.18 + Math.random() * 0.36,
    a: 0.25 + Math.random() * 0.45,
    phase: Math.random() * Math.PI * 2,
  });

  let snowLast = 0;

  const paintSnow = (now = 0) => {
    if (!ctx) return;
    // 30 кадров в секунду достаточно: снежинки медленные, а нагрузка вдвое ниже
    if (now - snowLast < 33) {
      snowFrame = window.requestAnimationFrame(paintSnow);
      return;
    }
    snowLast = now;
    ctx.clearRect(0, 0, snowW, snowH);
    for (const flake of flakes) {
      flake.phase += 0.01;
      flake.y += flake.vy;
      flake.x += flake.vx + Math.sin(flake.phase) * 0.22;
      if (flake.y - flake.r > snowH) {
        flake.y = -flake.r;
        flake.x = Math.random() * snowW;
      }
      if (flake.x < -flake.r) flake.x = snowW + flake.r;
      if (flake.x > snowW + flake.r) flake.x = -flake.r;
      ctx.beginPath();
      ctx.arc(flake.x, flake.y, flake.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(163, 216, 250, ${flake.a})`;
      ctx.fill();
    }
    snowFrame = window.requestAnimationFrame(paintSnow);
  };

  const resizeSnow = () => {
    if (!snowCanvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    snowW = window.innerWidth;
    snowH = window.innerHeight;
    snowCanvas.width = Math.floor(snowW * dpr);
    snowCanvas.height = Math.floor(snowH * dpr);
    ctx = snowCanvas.getContext('2d');
    if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const count = Math.max(12, Math.min(34, Math.round(snowW / 40)));
    flakes = Array.from({ length: count }, buildFlake);
  };

  const startSnow = () => {
    if (!snowLayer || !snowCanvas || snowRunning || reduceMotion.matches) return;
    if (typeof window.requestAnimationFrame !== 'function') return;
    snowRunning = true;
    snowLayer.hidden = false;
    resizeSnow();
    snowFrame = window.requestAnimationFrame(paintSnow);
  };

  const stopSnow = () => {
    snowRunning = false;
    window.cancelAnimationFrame(snowFrame);
    if (snowLayer) snowLayer.hidden = true;
  };

  const syncSnowButton = () => {
    if (!snowToggle) return;
    const on = store.get('snow') !== 'off' && !reduceMotion.matches;
    snowToggle.setAttribute('aria-pressed', String(on));
    snowToggle.textContent = on ? 'Снег включён' : 'Снег выключен';
  };

  if (snowToggle) {
    syncSnowButton();
    snowToggle.addEventListener('click', () => {
      const on = store.get('snow') === 'off';
      store.set('snow', on ? 'on' : 'off');
      if (on) startSnow();
      else stopSnow();
      syncSnowButton();
    });
  }

  // снег идёт сразу, как только страница открылась; выключается кнопкой в футере
  // и остаётся выключенным, пока посетитель не включит его снова
  if (snowCanvas && store.get('snow') !== 'off') startSnow();

  let resizeTimer = 0;
  window.addEventListener('resize', () => {
    if (!snowRunning) return;
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(resizeSnow, 180);
  });

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      if (snowRunning) stopSnow();
    } else if (snowToggle && store.get('snow') !== 'off') {
      startSnow();
    }
  });

  reduceMotion.addEventListener?.('change', () => {
    if (reduceMotion.matches) stopSnow();
    else if (snowToggle && store.get('snow') !== 'off') startSnow();
    syncSnowButton();
  });

  /* ---------- Фуглер: прыгает, дышит и иногда выкидывает трюки ---------- */
  const fuggler = document.querySelector('[data-fuggler]');
  if (fuggler) {
    const motionPref = window.matchMedia('(prefers-reduced-motion: reduce)');
    const tricks = ['is-trick-spin', 'is-trick-squash', 'is-trick-sway'];
    let trickTimer = 0;

    const jump = () => {
      if (fuggler.classList.contains('is-jumping')) return;
      fuggler.classList.add('is-jumping');
      window.setTimeout(() => fuggler.classList.remove('is-jumping'), 650);
    };

    fuggler.addEventListener('click', jump);

    // оживляем талисман чуть позже — когда закончится интро и он появится
    const idleDelay = document.documentElement.dataset.intro === 'on' ? 2500 : 900;
    window.setTimeout(() => {
      if (!motionPref.matches) fuggler.classList.add('is-alive');
    }, idleDelay);

    const scheduleTrick = () => {
      window.clearTimeout(trickTimer);
      trickTimer = window.setTimeout(() => {
        const busy = document.hidden || motionPref.matches || fuggler.classList.contains('is-jumping');
        if (!busy) {
          const trick = tricks[Math.floor(Math.random() * tricks.length)];
          fuggler.classList.add(trick);
          window.setTimeout(() => fuggler.classList.remove(trick), 1500);
        }
        scheduleTrick();
      }, 6500 + Math.random() * 5500);
    };
    scheduleTrick();

    // на наведение талисман наклоняется к курсору
    if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
      fuggler.addEventListener('pointermove', (event) => {
        if (motionPref.matches) return;
        const rect = fuggler.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width - 0.5;
        const y = (event.clientY - rect.top) / rect.height - 0.5;
        fuggler.style.setProperty('--fuggler-tilt', `${(x * 10).toFixed(1)}deg`);
        fuggler.style.setProperty('--fuggler-lift', `${(y * -4).toFixed(1)}px`);
      });
      const resetTilt = () => {
        fuggler.style.setProperty('--fuggler-tilt', '0deg');
        fuggler.style.setProperty('--fuggler-lift', '0px');
      };
      fuggler.addEventListener('pointerleave', resetTilt);
      fuggler.addEventListener('pointercancel', resetTilt);
    }

    motionPref.addEventListener?.('change', () => {
      if (motionPref.matches) fuggler.classList.remove('is-alive', ...tricks);
      else fuggler.classList.add('is-alive');
    });
  }
})();

/* ---------- кнопка «наверх» ---------- */
(() => {
  const button = document.querySelector('[data-to-top]');
  if (!button) return;

  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  let frame = 0;

  const sync = () => {
    frame = 0;
    button.classList.toggle('is-on', window.scrollY > Math.min(720, window.innerHeight * 0.9));
  };

  window.addEventListener(
    'scroll',
    () => {
      if (!frame) frame = window.requestAnimationFrame(sync);
    },
    { passive: true },
  );

  button.addEventListener('click', () => {
    try {
      window.scrollTo({ top: 0, behavior: reduce.matches ? 'auto' : 'smooth' });
    } catch (e) {
      window.scrollTo(0, 0);
    }
  });

  sync();
})();

/* ---------- талисман на телефоне: показываем после первого экрана ---------- */
(() => {
  const guide = document.querySelector('.fugler-guide');
  if (!guide) return;
  const phone = window.matchMedia('(max-width: 720px)');
  if (!phone.matches) return;

  let frame = 0;
  const sync = () => {
    frame = 0;
    guide.classList.toggle('is-shown', window.scrollY > window.innerHeight * 0.6);
  };
  window.addEventListener(
    'scroll',
    () => {
      if (!frame) frame = window.requestAnimationFrame(sync);
    },
    { passive: true },
  );
  sync();
})();
