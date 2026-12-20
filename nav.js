/* Навигация: «линза» переезжает под курсор, а без курсора — к активному пункту. */
(() => {
  'use strict';

  const nav = document.querySelector('[data-main-nav]');
  if (!nav) return;

  const lens = nav.querySelector('[data-nav-lens]');
  if (!lens) return;

  const links = Array.from(nav.querySelectorAll('a'));
  if (!links.length) return;

  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  const active = links.find((link) => link.getAttribute('aria-current') === 'page') || null;
  let current = null;

  // на мобильных капсула скрыта: у неё нулевая ширина — тогда ничего не двигаем
  const visible = () => nav.getBoundingClientRect().width > 0;

  const place = (link, instant) => {
    if (!link) {
      lens.classList.remove('is-on');
      current = null;
      return;
    }
    if (!visible()) return;

    const navBox = nav.getBoundingClientRect();
    const box = link.getBoundingClientRect();

    if (instant || reduce.matches) lens.style.transition = 'opacity 0.15s linear';
    else lens.style.removeProperty('transition');

    lens.style.width = `${Math.round(box.width)}px`;
    lens.style.transform = `translateX(${Math.round(box.left - navBox.left)}px)`;
    lens.classList.add('is-on');
    current = link;
  };

  const restore = () => place(active || null, false);

  links.forEach((link) => {
    link.addEventListener('pointerenter', () => place(link, false));
    link.addEventListener('focus', () => place(link, false));
  });

  nav.addEventListener('pointerleave', restore);
  nav.addEventListener('focusout', (event) => {
    if (!nav.contains(event.relatedTarget)) restore();
  });

  window.addEventListener(
    'resize',
    () => {
      // при смене ширины браузер сам подгоняет раскладку — просто пересчитываем позицию
      if (current) place(current, true);
      else restore();
    },
    { passive: true },
  );

  document.fonts?.ready?.then(() => place(current || active, true));

  // первый показ — без анимации, чтобы линза не «приезжала» из угла.
  // если активного пункта нет (служебные страницы) — линза просто скрыта до наведения
  place(active, true);
  window.requestAnimationFrame(() => {
    if (!lens.classList.contains('is-on')) place(active, true);
  });
})();
