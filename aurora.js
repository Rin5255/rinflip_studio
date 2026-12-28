/* «Aurora» — демо бренда свечей ручной работы.
   Конфигуратор аромата и объёма, набор из нескольких свечей, оформление заказа.
   Без зависимостей: только DOM и localStorage не используем — состояние живёт в памяти страницы. */
(function () {
  'use strict';

  var root = document.querySelector('.au');
  if (!root) return;

  var rubles = function (n) { return new Intl.NumberFormat('ru-RU').format(Math.round(n)) + ' ₽'; };
  var digits = function (s) { return (s || '').replace(/\D/g, ''); };

  /* ---------------- данные из разметки ---------------- */
  var SCENTS = {};
  Array.prototype.forEach.call(root.querySelectorAll('[data-scent]'), function (el) {
    SCENTS[el.dataset.scent] = {
      name: el.dataset.scentLabel || '',
      extra: Number(el.dataset.extra || 0)
    };
  });
  var SIZE_PRICE = {};
  var SIZE_LABEL = {};
  Array.prototype.forEach.call(root.querySelectorAll('[data-size]'), function (el) {
    SIZE_PRICE[el.dataset.size] = Number(el.dataset.price || 0);
    var label = el.querySelector('b');
    SIZE_LABEL[el.dataset.size] = label ? label.textContent.trim() : el.dataset.size + ' мл';
  });

  var EXTRAS = {};
  Array.prototype.forEach.call(root.querySelectorAll('[data-extra-input]'), function (input) {
    EXTRAS[input.dataset.extraInput] = Number(input.dataset.extraPrice || 0);
  });

  /* ---------------- состояние ---------------- */
  var state = {
    scent: (root.querySelector('[data-scent][aria-pressed="true"]') || root.querySelector('[data-scent]') || {}).dataset
      ? (root.querySelector('[data-scent][aria-pressed="true"]') || root.querySelector('[data-scent]')).dataset.scent
      : 'north',
    size: (root.querySelector('[data-size][aria-pressed="true"]') || root.querySelector('[data-size]') || {}).dataset
      ? (root.querySelector('[data-size][aria-pressed="true"]') || root.querySelector('[data-size]')).dataset.size
      : '200',
    gift: false,
    card: false,
    cart: []
  };

  var el = {
    sumRows: root.querySelector('[data-sum-rows]'),
    sumTotal: root.querySelector('[data-sum-total]'),
    grand: root.querySelector('[data-grand]'),
    grandWrap: root.querySelector('[data-grand-wrap]'),
    countLabel: root.querySelector('[data-count-label]'),
    cartBox: root.querySelector('[data-cart]'),
    headerCount: root.querySelector('[data-cart-count]'),
    addBtn: root.querySelector('[data-add]'),
    checkoutBtn: root.querySelector('[data-checkout]'),
    modal: root.querySelector('[data-modal="cart"]'),
    cartView: root.querySelector('[data-cart-view]'),
    cartDone: root.querySelector('[data-cart-done]'),
    cartDoneText: root.querySelector('[data-cart-done-text]'),
    cartLines: root.querySelector('[data-cart-lines]'),
    cartEmpty: root.querySelector('[data-cart-empty]'),
    cartSum: root.querySelector('[data-cart-sum]'),
    cartTotal: root.querySelector('[data-cart-total]'),
    cartError: root.querySelector('[data-cart-error]'),
    cartSubmit: root.querySelector('[data-cart-submit]'),
    nameInput: root.querySelector('.au-modal [data-name]'),
    phoneInput: root.querySelector('.au-modal [data-phone]')
  };

  function unitPrice() {
    var price = SIZE_PRICE[state.size] || 0;
    price += (SCENTS[state.scent] && SCENTS[state.scent].extra) || 0;
    if (state.gift) price += EXTRAS.gift || 0;
    if (state.card) price += EXTRAS.card || 0;
    return price;
  }

  function cartCount() {
    return state.cart.reduce(function (sum, item) { return sum + item.qty; }, 0);
  }
  function cartSum() {
    return state.cart.reduce(function (sum, item) { return sum + item.price * item.qty; }, 0);
  }

  /* ---------------- отрисовка ---------------- */
  function renderSummary() {
    if (el.sumRows) {
      var scent = SCENTS[state.scent] || { name: '', extra: 0 };
      var rows = [
        ['Аромат', scent.name + (scent.extra ? ' · +' + rubles(scent.extra) : '')],
        ['Объём', SIZE_LABEL[state.size] + ' · ' + rubles(SIZE_PRICE[state.size] || 0)]
      ];
      if (state.gift) rows.push(['Подарочная упаковка', '+' + rubles(EXTRAS.gift || 0)]);
      if (state.card) rows.push(['Открытка от руки', '+' + rubles(EXTRAS.card || 0)]);

      el.sumRows.innerHTML = rows
        .map(function (row) {
          return '<div class="au-sum-row"><span>' + row[0] + '</span><b>' + row[1] + '</b></div>';
        })
        .join('');
    }

    if (el.sumTotal) {
      el.sumTotal.textContent = rubles(unitPrice());
      el.sumTotal.classList.add('is-bump');
      window.setTimeout(function () { el.sumTotal.classList.remove('is-bump'); }, 240);
    }
  }

  function lineMarkup(item, index) {
    return (
      '<li class="au-line">' +
        '<span class="au-line-main"><b>' + item.title + '</b><span>' + item.sub + '</span></span>' +
        '<span class="au-qty">' +
          '<button type="button" data-minus="' + index + '" aria-label="Убрать одну свечу">−</button>' +
          '<span>' + item.qty + '</span>' +
          '<button type="button" data-plus="' + index + '" aria-label="Добавить ещё одну">+</button>' +
        '</span>' +
        '<span class="au-line-price">' + rubles(item.price * item.qty) + '</span>' +
        '<button class="au-remove" type="button" data-remove="' + index + '" aria-label="Убрать из набора">×</button>' +
      '</li>'
    );
  }

  function renderCart() {
    var count = cartCount();
    var total = cartSum();

    if (el.headerCount) {
      el.headerCount.textContent = String(count);
      el.headerCount.classList.toggle('is-on', count > 0);
    }

    if (el.cartBox) {
      el.cartBox.innerHTML = state.cart.map(lineMarkup).join('');
    }
    if (el.cartLines) {
      el.cartLines.innerHTML = state.cart.map(lineMarkup).join('');
    }
    if (el.cartEmpty) el.cartEmpty.hidden = count > 0;
    if (el.cartTotal) el.cartTotal.textContent = rubles(total);
    if (el.grandWrap) el.grandWrap.hidden = count === 0;
    if (el.checkoutBtn) el.checkoutBtn.hidden = count === 0;
    if (el.grand) el.grand.textContent = rubles(total);
    if (el.countLabel) el.countLabel.textContent = String(count);
  }

  function render() {
    renderSummary();
    renderCart();
  }

  /* ---------------- выбор в конфигураторе ---------------- */
  function setPressed(selector, key, value) {
    Array.prototype.forEach.call(root.querySelectorAll(selector), function (node) {
      node.setAttribute('aria-pressed', String(node.dataset[key] === String(value)));
    });
  }

  Array.prototype.forEach.call(root.querySelectorAll('[data-scent]'), function (btn) {
    btn.addEventListener('click', function () {
      state.scent = btn.dataset.scent;
      setPressed('[data-scent]', 'scent', state.scent);
      renderSummary();
    });
  });

  Array.prototype.forEach.call(root.querySelectorAll('[data-size]'), function (btn) {
    btn.addEventListener('click', function () {
      state.size = btn.dataset.size;
      setPressed('[data-size]', 'size', state.size);
      renderSummary();
    });
  });

  Array.prototype.forEach.call(root.querySelectorAll('[data-extra-input]'), function (input) {
    input.addEventListener('change', function () {
      state[input.dataset.extraInput] = input.checked;
      renderSummary();
    });
  });

  /* ---------------- набор ---------------- */
  function addItem(key, title, sub, price) {
    var found = null;
    state.cart.forEach(function (item) { if (item.key === key) found = item; });
    if (found) found.qty += 1;
    else state.cart.push({ key: key, title: title, sub: sub, price: price, qty: 1 });
    renderCart();
  }

  function addFromBuilder() {
    var scent = SCENTS[state.scent] || { name: '' };
    var parts = [];
    if (state.gift) parts.push('упаковка');
    if (state.card) parts.push('открытка');
    var key = [state.scent, state.size, state.gift ? 'g' : '', state.card ? 'c' : ''].join('-');
    addItem(
      key,
      'Свеча ' + SIZE_LABEL[state.size] + ' · ' + scent.name,
      parts.length ? 'с ' + parts.join(' и ') : 'без упаковки',
      unitPrice()
    );
  }

  if (el.addBtn) {
    el.addBtn.addEventListener('click', function () {
      addFromBuilder();
      if (window.rfReach) window.rfReach('demo-candle-add');
    });
  }

  root.addEventListener('click', function (event) {
    var quick = event.target.closest('[data-quick]');
    if (quick) {
      var pair = quick.dataset.quick.split(':');
      var scentId = pair[0];
      var sizeId = pair[1] || '200';
      var scent = SCENTS[scentId] || { name: '' };
      addItem(
        scentId + '-' + sizeId + '--',
        'Свеча ' + (SIZE_LABEL[sizeId] || sizeId + ' мл') + ' · ' + scent.name,
        'без упаковки',
        (SIZE_PRICE[sizeId] || 0) + (scent.extra || 0)
      );
      var label = quick.dataset.label || quick.textContent;
      quick.dataset.label = label;
      quick.textContent = 'Добавлено';
      quick.classList.add('is-added');
      window.clearTimeout(quick._auTimer);
      quick._auTimer = window.setTimeout(function () {
        quick.textContent = label;
        quick.classList.remove('is-added');
      }, 1200);
      if (window.rfReach) window.rfReach('demo-candle-add');
      return;
    }

    var plus = event.target.closest('[data-plus]');
    if (plus) {
      state.cart[Number(plus.dataset.plus)].qty += 1;
      renderCart();
      return;
    }
    var minus = event.target.closest('[data-minus]');
    if (minus) {
      var index = Number(minus.dataset.minus);
      state.cart[index].qty -= 1;
      if (state.cart[index].qty <= 0) state.cart.splice(index, 1);
      renderCart();
      return;
    }
    var remove = event.target.closest('[data-remove]');
    if (remove) {
      state.cart.splice(Number(remove.dataset.remove), 1);
      renderCart();
      return;
    }
    if (event.target.closest('[data-cart-reset]')) {
      state.cart = [];
      if (el.nameInput) el.nameInput.value = '';
      if (el.phoneInput) el.phoneInput.value = '';
      if (el.cartView) el.cartView.hidden = false;
      if (el.cartDone) el.cartDone.hidden = true;
      renderCart();
      closeModal(el.modal);
    }
  });

  /* ---------------- шапка и меню ---------------- */
  var header = root.querySelector('[data-au-head]');
  function onScroll() {
    if (header) header.classList.toggle('is-stuck', window.scrollY > 8);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  var burger = root.querySelector('[data-burger]');
  var nav = root.querySelector('[data-au-nav]');
  function setNav(open) {
    if (!burger || !nav) return;
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    nav.classList.toggle('is-open', open);
  }
  if (burger) {
    burger.addEventListener('click', function () {
      setNav(burger.getAttribute('aria-expanded') !== 'true');
    });
  }
  if (nav) {
    nav.addEventListener('click', function (event) {
      if (event.target.closest('a')) setNav(false);
    });
  }

  /* ---------------- модальное окно ---------------- */
  var lastFocus = null;

  function openModal(modal) {
    if (!modal) return;
    lastFocus = document.activeElement;
    modal.hidden = false;
    document.documentElement.style.overflow = 'hidden';
    setNav(false);
    if (el.cartView) el.cartView.hidden = false;
    if (el.cartDone) el.cartDone.hidden = true;
    renderCart();
    var field = modal.querySelector('input');
    if (field) window.setTimeout(function () { field.focus(); }, 60);
  }

  function closeModal(modal) {
    if (!modal) return;
    modal.hidden = true;
    document.documentElement.style.overflow = '';
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  root.addEventListener('click', function (event) {
    var opener = event.target.closest('[data-open]');
    if (opener) {
      event.preventDefault();
      openModal(root.querySelector('[data-modal="' + opener.dataset.open + '"]'));
      return;
    }
    var closer = event.target.closest('[data-close]');
    if (closer) closeModal(closer.closest('.au-modal'));
  });

  document.addEventListener('keydown', function (event) {
    if (event.key !== 'Escape') return;
    var open = root.querySelector('.au-modal:not([hidden])');
    if (open) closeModal(open);
    else setNav(false);
  });

  /* ---------------- подтверждение ---------------- */
  if (el.cartSubmit) {
    el.cartSubmit.addEventListener('click', function () {
      if (!state.cart.length) return;
      var name = el.nameInput ? el.nameInput.value.trim() : '';
      var phone = el.phoneInput ? el.phoneInput.value : '';
      if (!name || digits(phone).length < 10) {
        if (el.cartError) el.cartError.hidden = false;
        if (!name && el.nameInput) el.nameInput.focus();
        else if (el.phoneInput) el.phoneInput.focus();
        return;
      }
      if (el.cartError) el.cartError.hidden = true;

      var order = 'AU-' + String(Math.floor(1000 + Math.random() * 9000));
      if (el.cartDoneText) {
        el.cartDoneText.textContent =
          'Заказ ' + order + ' · доставка 2–4 дня. Позвоним на ' + phone.trim() + ' и подтвердим состав набора.';
      }
      if (el.cartSum) {
        el.cartSum.innerHTML = '';
        state.cart.forEach(function (item) {
          var line = document.createElement('div');
          var left = document.createElement('span');
          var right = document.createElement('b');
          left.textContent = item.title + ' × ' + item.qty;
          right.textContent = rubles(item.price * item.qty);
          line.appendChild(left);
          line.appendChild(right);
          el.cartSum.appendChild(line);
        });
        var totalLine = document.createElement('div');
        var totalLeft = document.createElement('span');
        var totalRight = document.createElement('b');
        totalLeft.textContent = 'Итого';
        totalRight.textContent = rubles(cartSum());
        totalLine.appendChild(totalLeft);
        totalLine.appendChild(totalRight);
        el.cartSum.appendChild(totalLine);
        var nameLine = document.createElement('div');
        var nameLeft = document.createElement('span');
        var nameRight = document.createElement('b');
        nameLeft.textContent = 'Получатель';
        nameRight.textContent = name;
        nameLine.appendChild(nameLeft);
        nameLine.appendChild(nameRight);
        el.cartSum.appendChild(nameLine);
      }

      if (el.cartView) el.cartView.hidden = true;
      if (el.cartDone) el.cartDone.hidden = false;
      if (window.rfReach) window.rfReach('demo-candle-order');
    });
  }

  render();
})();
