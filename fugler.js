/* Фуглер-помощник: облёт экрана и подсказки по текущей странице.
   Всё начинается только по нажатию — сам он не выпрыгивает. */
(() => {
  'use strict';

  const root = document.querySelector('[data-fugler-guide]');
  if (!root) return;

  const toggle = root.querySelector('[data-fg-toggle]');
  const bubble = root.querySelector('[data-fg-bubble]');
  const textEl = root.querySelector('[data-fg-text]');
  const linkEl = root.querySelector('[data-fg-link]');
  const nextBtn = root.querySelector('[data-fg-next]');
  const closeBtn = root.querySelector('[data-fg-close]');
  if (!toggle || !bubble || !textEl) return;

  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- подсказки ---------- */
  const HINTS = {
    '/': [
      { text: 'Не знаете, с чего начать? Ответьте на четыре вопроса — покажу 2–3 счёта, которые подойдут вашему делу.', href: '/offers/calc/', label: 'Калькулятор подбора' },
      { text: 'Хотите сравнить условия, а не держать их в голове? Все предложения собраны в одной таблице.', href: '/offers/compare/', label: 'Сравнить условия' },
      { text: 'Планируете ИП? В чек-листе — что подготовить, чтобы не ходить в банк дважды.', href: '/checklist/', label: 'Чек-лист документов' },
      { text: 'Нужен сайт с заявками и оплатой? В портфолио два живых демо — их можно потыкать прямо в браузере.', href: '/works/', label: 'Посмотреть демо' },
    ],
    '/offers/': [
      { text: 'Много вариантов — это нормально. Сначала сузим круг: калькулятор учитывает оборот, форму бизнеса и то, что для вас важнее.', href: '/offers/calc/', label: 'Открыть калькулятор' },
      { text: 'Присмотрели два-три? Откройте таблицу сравнения: что входит, кому подходит и что нужно сделать.', href: '/offers/compare/', label: 'Сравнить' },
      { text: 'Собрались оформлять, но не уверены в документах? Начните с чек-листа.', href: '/checklist/', label: 'Чек-лист' },
    ],
    '/offers/calc/': [
      { text: 'Отвечайте по порядку — подбор пересчитывается сразу, кнопка «Показать варианты» просто подтверждает.', },
      { text: 'Если бизнеса ещё нет, выбирайте «Только планирую» — тогда в подбор попадут варианты с регистрацией.', },
      { text: 'Под каждым банком написано, почему он в списке. Это рекомендация, а не оферта — итоговые условия подтверждает банк.', },
    ],
    '/offers/compare/': [
      { text: 'Начните с фильтра по категории — лишние строки сразу уйдут.', },
      { text: 'Колонка «Что нужно сделать» — это условия банка, а не наши требования. Так вы заранее видите, сколько шагов.', },
      { text: 'Название открывает страницу с полными условиями и обязательной пометкой «Реклама».', },
    ],
    '/blog/': [
      { text: 'Если выбираете счёт — начните со статьи про то, из чего складывается его стоимость.', href: '/blog/skolko-stoit-rko/', label: 'Статья о стоимости счёта' },
      { text: 'В конце каждой статьи — подходящие предложения и ссылка на калькулятор, чтобы не искать вручную.', href: '/offers/calc/', label: 'Калькулятор' },
    ],
    '/checklist/': [
      { text: 'Отправьте почту — пришлём этот список файлом и 2–3 банка под ваш случай. Обычно отвечаем в течение дня.', },
      { text: 'Документы лучше PDF: фото с бликами и обрезанными углами банки часто возвращают на доработку.', },
      { text: 'Скан паспорта — все страницы с отметками, включая регистрацию. Так меньше поводов для вопросов.', },
    ],
    '/site/': [
      { text: 'Посмотрите демо: там настоящие формы, каталог и адаптив — не картинки.', href: '/works/', label: 'Открыть демо' },
      { text: 'Опишите задачу в форме внизу страницы: пара предложений о бизнесе и цели — и ответ будет точнее.', href: '/contacts/', label: 'Написать' },
    ],
    '/works/': [
      { text: 'Демо живые: пройдите путь клиента целиком — каталог, товар, оформление заказа.', },
      { text: 'Понравилось демо? Напишите, какое — обсудим, что взять в основу вашего сайта.', href: '/contacts/', label: 'Обсудить сайт' },
    ],
    '/contacts/': [
      { text: 'Двух-трёх предложений достаточно: чем занимаетесь и что нужно сделать.', },
      { text: 'Нужен ответ быстрее — напишите в Telegram, я подскажу, куда смотреть.', href: 'https://t.me/flyzes_hg', label: 'Telegram' },
    ],
  };

  const FALLBACK = [
    { text: 'Я Фуглер, талисман студии. Сижу в углу и подсказываю, где что лежит.', },
    { text: 'Каталог предложений — в разделе «Предложения», подбор счёта — в калькуляторе.', href: '/offers/calc/', label: 'Калькулятор' },
    { text: 'Остались вопросы — форма на странице контактов или Telegram.', href: '/contacts/', label: 'Контакты' },
  ];

  const OFFER_HINT = [
    { text: 'Здесь условия банка и обязательная пометка «Реклама». Внимательно прочитайте, что нужно сделать для начисления.', },
    { text: 'Хотите сравнить с другими вариантами — откройте таблицу сравнения.', href: '/offers/compare/', label: 'Сравнить' },
    { text: 'Не уверены, подходит ли — пройдите калькулятор, он учтёт оборот и форму бизнеса.', href: '/offers/calc/', label: 'Калькулятор' },
  ];

  const normalise = (path) => {
    let p = path.replace(/index\.html$/, '');
    if (p.length > 1) p = p.replace(/\/+$/, '') + '/';
    return p;
  };

  const pagePath = normalise(window.location.pathname);
  const isOfferPage = /^\/offers\/[^/]+\/$/.test(pagePath) && !/^\/offers\/(calc|compare)\//.test(pagePath);
  const tips = HINTS[pagePath] || (isOfferPage ? OFFER_HINT : FALLBACK);

  let index = 0;
  let open = false;

  /* ---------- отрисовка подсказки ---------- */
  const renderTip = () => {
    const tip = tips[index % tips.length];
    textEl.textContent = tip.text;
    if (tip.href) {
      linkEl.hidden = false;
      linkEl.href = tip.href;
      linkEl.textContent = tip.label || 'Открыть';
      if (tip.href.startsWith('http')) {
        linkEl.target = '_blank';
        linkEl.rel = 'noopener';
      } else {
        linkEl.removeAttribute('target');
        linkEl.removeAttribute('rel');
      }
    } else {
      linkEl.hidden = true;
      linkEl.removeAttribute('href');
    }
    nextBtn.hidden = tips.length < 2;
  };

  /* ---------- полёт ---------- */
  const sparks = () => {
    if (reduce) return;
    for (let i = 0; i < 12; i += 1) {
      const dot = document.createElement('span');
      dot.className = 'fg-spark';
      dot.style.setProperty('--sx', `${(Math.random() - 0.5) * 380}px`);
      dot.style.setProperty('--sy', `${-60 - Math.random() * 260}px`);
      root.append(dot);
      const anim = dot.animate(
        [
          { transform: 'translate(-50%, -50%) scale(1)', opacity: 0.95 },
          { transform: 'translate(calc(-50% + var(--sx)), calc(-50% + var(--sy))) scale(0.15)', opacity: 0 },
        ],
        { duration: 900 + Math.random() * 700, delay: 90 + i * 80, easing: 'cubic-bezier(0.22, 0.61, 0.36, 1)', fill: 'forwards' },
      );
      anim.onfinish = () => dot.remove();
    }
  };

  const fly = () => {
    if (reduce || typeof toggle.animate !== 'function') return;
    const vw = Math.min(window.innerWidth, 1600);
    const vh = window.innerHeight;
    const left = -Math.min(vw * 0.58, 720);
    const up = -Math.min(vh * 0.52, 460);

    toggle.classList.add('is-flying');
    sparks();

    const anim = toggle.animate(
      [
        { transform: 'translate3d(0, 0, 0) rotate(0deg) scale(1)', offset: 0 },
        { transform: `translate3d(${left * 0.34}px, ${up * 0.92}px, 0) rotate(-14deg) scale(0.9)`, offset: 0.22 },
        { transform: `translate3d(${left * 0.92}px, ${up * 0.44}px, 0) rotate(12deg) scale(0.82)`, offset: 0.45 },
        { transform: `translate3d(${left * 0.62}px, ${-up * 0.42}px, 0) rotate(-9deg) scale(0.9)`, offset: 0.68 },
        { transform: `translate3d(${left * 0.16}px, ${-up * 0.2}px, 0) rotate(5deg) scale(0.96)`, offset: 0.86 },
        { transform: 'translate3d(0, 0, 0) rotate(0deg) scale(1)', offset: 1 },
      ],
      { duration: 2200, easing: 'cubic-bezier(0.45, 0.05, 0.55, 0.95)' },
    );
    anim.onfinish = () => toggle.classList.remove('is-flying');
  };

  /* ---------- открыть / закрыть ---------- */
  const openGuide = (fromKeyboard) => {
    open = true;
    renderTip();
    bubble.hidden = false;
    bubble.classList.remove('is-out');
    toggle.setAttribute('aria-expanded', 'true');
    root.classList.add('is-open');
    fly();
    if (fromKeyboard) closeBtn.focus({ preventScroll: true });
  };

  const closeGuide = (refocus) => {
    open = false;
    bubble.hidden = true;
    toggle.setAttribute('aria-expanded', 'false');
    root.classList.remove('is-open');
    if (refocus) toggle.focus({ preventScroll: true });
  };

  toggle.addEventListener('click', (event) => {
    if (open) {
      closeGuide(false);
      return;
    }
    openGuide(event.detail === 0);
  });

  closeBtn.addEventListener('click', () => closeGuide(true));

  nextBtn.addEventListener('click', () => {
    index += 1;
    renderTip();
    bubble.classList.remove('is-tip'); 
    // перезапуск лёгкой анимации смены текста
    void bubble.offsetWidth;
    bubble.classList.add('is-tip');
  });

  linkEl.addEventListener('click', () => {
    if (typeof window.rfReach === 'function') window.rfReach('fugler-cta');
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && open) closeGuide(true);
  });

  document.addEventListener('click', (event) => {
    if (!open) return;
    if (root.contains(event.target)) return;
    closeGuide(false);
  });

  /* ---------- поднять над плашкой cookie на мобильных ---------- */
  const cookie = document.getElementById('cookie-notice');
  if (cookie) {
    const sync = () => root.classList.toggle('is-cookie-open', cookie.classList.contains('is-visible'));
    const observer = new MutationObserver(sync);
    observer.observe(cookie, { attributes: true, attributeFilter: ['class'] });
    sync();
  }
})();
