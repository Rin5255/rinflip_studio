(() => {
  let metricStarted = false;
  window.initYandexMetrika = function () {
    if (metricStarted || window.disableYaCounter114885905) return;
    metricStarted = true;
    (function (m, e, t, r, i, k, a) {
      m[i] = m[i] || function () { (m[i].a = m[i].a || []).push(arguments); };
      m[i].l = 1 * new Date();
      for (let j = 0; j < document.scripts.length; j++) {
        if (document.scripts[j].src === r) return;
      }
      k = e.createElement(t);
      a = e.getElementsByTagName(t)[0];
      k.async = 1;
      k.src = r;
      a.parentNode.insertBefore(k, a);
    })(window, document, 'script', 'https://mc.yandex.ru/metrika/tag.js?id=114885905', 'ym');
    window.ym(114885905, 'init', {
      ssr: true, webvisor: true, clickmap: true, ecommerce: 'dataLayer',
      referrer: document.referrer, url: location.href,
      accurateTrackBounce: true, trackLinks: true
    });
  };

  let consent = null;
  try { consent = localStorage.getItem('cookie_consent'); } catch (_) {}
  if (consent === 'yes') window.initYandexMetrika();
  if (consent === 'no') window.disableYaCounter114885905 = true;

  const cookie = document.getElementById('site-cookie');
  if (cookie && !consent) window.setTimeout(() => cookie.classList.add('is-visible'), 1800);

  document.addEventListener('click', (event) => {
    const choice = event.target.closest('[data-cookie]');
    if (choice) {
      const value = choice.dataset.cookie;
      try { localStorage.setItem('cookie_consent', value); } catch (_) {}
      if (value === 'yes') window.initYandexMetrika();
      else window.disableYaCounter114885905 = true;
      if (cookie) {
        cookie.classList.remove('is-visible');
        cookie.setAttribute('aria-hidden', 'true');
      }
    }
    const themeButton = event.target.closest('[data-theme-toggle]');
    if (themeButton) {
      const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
      document.documentElement.dataset.theme = next;
      try { localStorage.setItem('theme', next); } catch (_) {}
    }
    const copyButton = event.target.closest('[data-copy-code]');
    if (copyButton) {
      const code = copyButton.dataset.copyCode || '';
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(code).then(() => {
          copyButton.textContent = 'Скопировано';
          window.setTimeout(() => { copyButton.textContent = 'Скопировать промокод'; }, 1600);
        }).catch(() => {});
      }
    }
  });

  document.querySelectorAll('[data-current-year]').forEach((node) => {
    node.textContent = String(new Date().getFullYear());
  });
})();
