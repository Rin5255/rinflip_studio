/* Фильтр и поиск в каталоге: работает без перезагрузки и без сторонних библиотек. */
(() => {
  'use strict';

  const root = document.querySelector('[data-catalog]');
  if (!root) return;

  const cards = Array.from(root.querySelectorAll('[data-offer-card]'));
  if (!cards.length) return;

  const search = root.querySelector('[data-catalog-search]');
  const buttons = Array.from(root.querySelectorAll('[data-filter]'));
  const resetButton = root.querySelector('[data-filter-reset]');
  const count = root.querySelector('[data-catalog-count]');
  const empty = root.querySelector('[data-catalog-empty]');
  const groups = Array.from(root.querySelectorAll('[data-group]'));

  const plural = (n, forms) => {
    const mod100 = Math.abs(n) % 100;
    const mod10 = mod100 % 10;
    if (mod100 > 10 && mod100 < 20) return forms[2];
    if (mod10 > 1 && mod10 < 5) return forms[1];
    if (mod10 === 1) return forms[0];
    return forms[2];
  };

  let activeCategory = 'all';

  const normalize = (value) =>
    String(value || '')
      .toLowerCase()
      .replace(/ё/g, 'е')
      .replace(/\s+/g, ' ')
      .trim();

  const apply = () => {
    const query = normalize(search ? search.value : '');
    let visible = 0;

    cards.forEach((card) => {
      const categories = normalize(card.dataset.category).split(' ');
      const haystack = normalize(card.dataset.search);
      const byCategory = activeCategory === 'all' || categories.includes(activeCategory);
      const byQuery = !query || haystack.includes(query);
      const show = byCategory && byQuery;
      card.hidden = !show;
      if (show) visible += 1;
    });

    groups.forEach((group) => {
      const hasVisible = group.querySelector('[data-offer-card]:not([hidden])');
      group.hidden = !hasVisible;
    });

    if (count) {
      count.textContent = visible
        ? `${visible} ${plural(visible, ['предложение', 'предложения', 'предложений'])}`
        : 'Ничего не найдено';
    }
    if (empty) empty.hidden = visible > 0;
    if (resetButton) resetButton.hidden = activeCategory === 'all' && !query;

    buttons.forEach((button) => {
      const isActive = button.dataset.filter === activeCategory;
      button.setAttribute('aria-pressed', String(isActive));
    });
  };

  buttons.forEach((button) => {
    button.addEventListener('click', () => {
      const value = button.dataset.filter;
      activeCategory = activeCategory === value ? 'all' : value;
      apply();
    });
  });

  if (search) {
    search.addEventListener('input', apply);
    search.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') {
        search.value = '';
        apply();
      }
    });
    const form = search.closest('form');
    if (form) form.addEventListener('submit', (event) => event.preventDefault());
  }

  if (resetButton) {
    resetButton.addEventListener('click', () => {
      activeCategory = 'all';
      if (search) search.value = '';
      apply();
    });
  }

  apply();
})();
