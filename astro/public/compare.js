/* Фильтр таблицы сравнения по категориям. */
(() => {
  'use strict';
  const root = document.querySelector('[data-compare]');
  if (!root) return;
  const buttons = Array.from(root.querySelectorAll('[data-compare-filter]'));
  const rows = Array.from(root.querySelectorAll('[data-compare-row]'));
  if (!buttons.length || !rows.length) return;

  const apply = (category) => {
    rows.forEach((row) => {
      const match = category === 'all' || row.dataset.category === category;
      row.hidden = !match;
    });
    buttons.forEach((button) => {
      button.setAttribute('aria-pressed', String(button.dataset.compareFilter === category));
    });
  };

  buttons.forEach((button) => {
    button.addEventListener('click', () => apply(button.dataset.compareFilter || 'all'));
  });
})();
