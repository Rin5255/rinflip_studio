/* Калькулятор подбора: считает, какие офферы подходят под ответы, и объясняет почему. */
(() => {
  'use strict';

  const form = document.querySelector('[data-calc-form]');
  const results = document.querySelector('[data-calc-results]');
  const dataNode = document.getElementById('calc-data');
  if (!form || !results || !dataNode) return;

  let data;
  try {
    data = JSON.parse(dataNode.textContent || '{}');
  } catch (e) {
    return;
  }
  const offers = (data.offers || []).filter((offer) => offer.meta);

  const labels = {
    need: Object.fromEntries((data.options?.need || []).map((o) => [o.id, o.label])),
    entity: Object.fromEntries((data.options?.entity || []).map((o) => [o.id, o.label])),
    turnover: Object.fromEntries((data.options?.turnover || []).map((o) => [o.id, o.label])),
    priority: Object.fromEntries((data.options?.priority || []).map((o) => [o.id, o.label])),
  };

  const esc = (value) =>
    String(value).replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));

  const read = () => {
    const get = (name) => {
      const checked = form.querySelector(`input[name="${name}"]:checked`);
      return checked ? checked.value : '';
    };
    return { need: get('need'), entity: get('entity'), turnover: get('turnover'), priority: get('priority') };
  };

  // Подходит ли оффер под потребность и форму бизнеса
  const fits = (offer, answers) => {
    const meta = offer.meta;
    const needs = meta.needs || [];
    if (!needs.includes(answers.need)) return false;
    // регистрация нужна только тем, у кого бизнеса ещё нет
    if (answers.need === 'registration' && answers.entity !== 'none') return false;
    // счёт, карта для бизнеса и эквайринг невозможны без зарегистрированного бизнеса
    if (answers.entity === 'none' && ['account', 'business-card', 'acquiring'].includes(answers.need)) {
      return false;
    }
    if (meta.entity && !meta.entity.includes(answers.entity)) return false;
    return true;
  };

  const score = (offer, answers) => {
    const meta = offer.meta;
    let total = 0;
    const why = [];

    if (answers.priority === 'zero' && meta.zero) {
      total += 4;
      why.push('обслуживание без платы');
    }
    if (answers.priority === 'speed') {
      total += meta.speed || 0;
      if ((meta.speed || 0) >= 3) why.push('быстрое открытие и помощь с документами');
    }
    if (answers.priority === 'registration' && (meta.needs || []).includes('registration')) {
      total += 4;
      why.push('регистрация бизнеса под ключ');
    }
    if (answers.priority === 'extras') {
      if (meta.acquiring) { total += 2; why.push('есть эквайринг'); }
      if (meta.cards) { total += 2; why.push('есть карта'); }
    }
    if (answers.turnover === 'high' && meta.zero) total += 1;
    if (answers.turnover === 'low' && (meta.needs || []).includes('registration')) total += 1;
    if ((meta.priorityBoost || 0) && answers.priority === meta.priorityBoost) total += 3;

    return { total, why };
  };

  const render = () => {
    const answers = read();
    const matched = offers
      .filter((offer) => fits(offer, answers))
      .map((offer) => ({ offer, ...score(offer, answers) }))
      .sort((a, b) => b.total - a.total || a.offer.name.localeCompare(b.offer.name, 'ru'))
      .slice(0, 3);

    const summary = [
      labels.need[answers.need],
      labels.entity[answers.entity],
      `оборот ${labels.turnover[answers.turnover]}`,
      `важнее: ${labels.priority[answers.priority]}`,
    ].join(' · ');

    if (!matched.length) {
      results.innerHTML = `
        <h2>Подходящие варианты</h2>
        <p class="calc-empty">Под эти параметры готового предложения нет — напишите нам, подберём вручную:</p>
        <p><a class="button button-small" href="/contacts/">Написать нам</a></p>`;
      return;
    }

    const cards = matched
      .map(({ offer, why }, index) => {
        const reasons = (why.length ? why : offer.meta.reasons || []).slice(0, 3);
        const logo = offer.logo
          ? `<img class="offer-logo" src="/${esc(offer.logo)}" alt="" width="48" height="48" loading="lazy" decoding="async">`
          : `<span class="offer-logo offer-logo--text${offer.logoText ? ' offer-logo--brand' : ''}" aria-hidden="true">${esc(offer.logoText || offer.name.slice(0, 1))}</span>`;
        const badges = (offer.badges || []).map((badge) => `<span class="pill">${esc(badge)}</span>`).join('');
        const external = offer.external ? ' target="_blank" rel="sponsored noopener"' : '';
        const arrow = offer.external ? ' <span aria-hidden="true">↗</span>' : '';
        return `
          <article class="calc-card" data-calc-match style="--i:${index}">
            <div class="calc-card-head">
              ${logo}
              <div>
                <span class="calc-rank">Вариант ${index + 1}</span>
                <h3><a href="/offers/${esc(offer.slug)}/">${esc(offer.name)}</a></h3>
                <div class="pill-row">${badges}</div>
              </div>
            </div>
            <ul class="feature-list">
              ${reasons.map((reason) => `<li>${esc(reason)}</li>`).join('')}
            </ul>
            <div class="calc-card-actions">
              <a class="button button-small" href="${esc(offer.ctaHref)}"${external} data-goal="calc-cta" data-offer="${esc(offer.slug)}">${esc(offer.cta)}${arrow}</a>
              <a class="calc-more" href="/offers/${esc(offer.slug)}/">Условия <span aria-hidden="true">→</span></a>
            </div>
          </article>`;
      })
      .join('');

    results.innerHTML = `
      <h2>Подходящие варианты</h2>
      <p class="calc-answers">${esc(summary)}</p>
      <div class="calc-list">${cards}</div>
      <p class="calc-disclaimer">Подбор — рекомендация, а не оферта. Тарифы и требования банк может менять; итоговые условия смотрите на странице предложения.</p>`;
  };

  form.addEventListener('change', render);
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    render();
    if (window.matchMedia('(max-width: 900px)').matches) {
      results.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });
  render();

  // Фиксируем событие выбора в аналитике, если счётчик подключён
  document.addEventListener('click', (event) => {
    const target = event.target.closest('[data-goal]');
    if (!target) return;
    if (typeof window.ym === 'function') {
      try { window.ym(window.__rfMetrikaId || 114885905, 'reachGoal', target.dataset.goal, { offer: target.dataset.offer || '' }); } catch (e) {}
    }
  });
})();
