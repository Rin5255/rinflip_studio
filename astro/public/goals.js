/* Цели Яндекс.Метрики: клики по партнёрским ссылкам и отправка формы.
   Счётчик подключается только после согласия на cookie, поэтому проверяем наличие функции. */
(() => {
  'use strict';

  const ID = 114885905;
  window.__rfMetrikaId = ID;

  const reach = (goal, params) => {
    if (typeof window.ym !== 'function') return;
    try { window.ym(ID, 'reachGoal', goal, params || undefined); } catch (e) {}
  };
  window.rfReach = reach;

  document.addEventListener('click', (event) => {
    const link = event.target.closest('a[data-goal]');
    if (!link) return;
    reach(link.dataset.goal, { offer: link.dataset.offer || link.getAttribute('href') || '' });
  });
})();
