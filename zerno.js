/* «Зерно и Тесто» — демо кофейни и пекарни.
   Меню, предзаказ, бронь столика, статус «сейчас открыто». Без зависимостей. */
(function () {
  'use strict';

  var root = document.querySelector('.zn');
  if (!root) return;

  var dataEl = document.getElementById('zn-data');
  var MENU = dataEl ? JSON.parse(dataEl.textContent) : [];
  var byId = {};
  MENU.forEach(function (item) { byId[item.id] = item; });

  var CAT_LABEL = { coffee: 'Кофе и напитки', bakery: 'Выпечка', breakfast: 'Завтраки' };

  /* Часы работы в Казани (UTC+3) — в минутах от полуночи. */
  var PLACES = [
    {
      id: 'profsoyuz',
      name: 'Кофейня на Профсоюзной',
      short: 'Профсоюзная, 14',
      addr: 'ул. Профсоюзная, 14 · Вахитовский район',
      hoursText: 'Пн–Пт 7:30–21:00 · Сб–Вс 8:30–21:00',
      closeMin: 21 * 60,
      week: { open: 7 * 60 + 30, close: 21 * 60 },
      weekend: { open: 8 * 60 + 30, close: 21 * 60 }
    },
    {
      id: 'chistopol',
      name: 'Пекарня на Чистопольской',
      short: 'Чистопольская, 42',
      addr: 'ул. Чистопольская, 42 · Ново-Савиновский район',
      hoursText: 'Ежедневно 8:00–20:00',
      closeMin: 20 * 60,
      week: { open: 8 * 60, close: 20 * 60 },
      weekend: { open: 8 * 60, close: 20 * 60 }
    }
  ];

  var rubles = function (n) { return new Intl.NumberFormat('ru-RU').format(n) + ' ₽'; };
  var digits = function (s) { return (s || '').replace(/\D/g, ''); };

  /* ---------------- часы ---------------- */
  function kazanNow() {
    var now = new Date();
    var shifted = new Date(now.getTime() + 3 * 3600 * 1000);
    return {
      minutes: shifted.getUTCHours() * 60 + shifted.getUTCMinutes(),
      day: shifted.getUTCDay(), // 0 — воскресенье
      date: shifted
    };
  }
  function hhmm(min) {
    var h = Math.floor(min / 60);
    var m = min % 60;
    return h + ':' + (m < 10 ? '0' : '') + m;
  }
  function placeStatus(place) {
    var t = kazanNow();
    var weekend = t.day === 0 || t.day === 6;
    var span = weekend ? place.weekend : place.week;
    if (t.minutes >= span.open && t.minutes < span.close) {
      return { open: true, text: 'Сейчас открыто · до ' + hhmm(span.close) };
    }
    if (t.minutes < span.open) {
      return { open: false, text: 'Закрыто · откроемся в ' + hhmm(span.open) };
    }
    return { open: false, text: 'Закрыто · откроемся завтра в ' + hhmm(span.open) };
  }
  function renderStatuses() {
    PLACES.forEach(function (place) {
      var el = document.querySelector('[data-status="' + place.id + '"]');
      if (!el) return;
      var state = placeStatus(place);
      el.textContent = state.text;
      el.classList.toggle('is-closed', !state.open);
    });
  }

  /* ---------------- шапка ---------------- */
  var header = document.querySelector('[data-zn-head]');
  function onScroll() {
    if (!header) return;
    header.classList.toggle('is-stuck', window.scrollY > 8);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  var burger = document.querySelector('[data-burger]');
  var nav = document.querySelector('[data-zn-nav]');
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
    nav.addEventListener('click', function (e) {
      if (e.target.closest('a')) setNav(false);
    });
  }

  /* ---------------- фильтр меню ---------------- */
  var tabs = Array.prototype.slice.call(root.querySelectorAll('[data-filter]'));
  var cards = Array.prototype.slice.call(root.querySelectorAll('.zn-card'));

  function applyFilter(cat) {
    tabs.forEach(function (tab) {
      tab.setAttribute('aria-selected', tab.dataset.filter === cat ? 'true' : 'false');
    });
    cards.forEach(function (card) {
      var show = cat === 'all' || card.dataset.cat === cat;
      card.hidden = !show;
      if (show) {
        card.style.animation = 'none';
        void card.offsetWidth;
        card.style.animation = '';
      }
    });
  }
  tabs.forEach(function (tab) {
    tab.addEventListener('click', function () { applyFilter(tab.dataset.filter); });
  });
  applyFilter('all');

  /* ---------------- корзина ---------------- */
  var cart = {}; // id -> количество
  var cartCount = root.querySelector('[data-cart-count]');
  var cartLines = root.querySelector('[data-cart-lines]');
  var cartEmpty = root.querySelector('[data-cart-empty]');
  var cartTotal = root.querySelector('[data-cart-total]');
  var cartSubmit = root.querySelector('[data-cart-submit]');
  var cartError = root.querySelector('[data-cart-error]');
  var cartView = root.querySelector('[data-cart-view]');
  var cartDone = root.querySelector('[data-cart-done]');
  var cartDoneText = root.querySelector('[data-cart-done-text]');
  var cartSum = root.querySelector('[data-cart-sum]');
  var nameInput = root.querySelector('[data-name]');
  var phoneInput = root.querySelector('[data-phone]');

  function cartEntries() {
    return Object.keys(cart)
      .filter(function (id) { return cart[id] > 0 && byId[id]; })
      .map(function (id) { return { item: byId[id], qty: cart[id] }; });
  }
  function cartQty() {
    return cartEntries().reduce(function (sum, row) { return sum + row.qty; }, 0);
  }
  function cartSumValue() {
    return cartEntries().reduce(function (sum, row) { return sum + row.item.price * row.qty; }, 0);
  }

  function renderCart() {
    var entries = cartEntries();
    var qty = cartQty();

    if (cartCount) {
      cartCount.textContent = String(qty);
      cartCount.classList.toggle('is-on', qty > 0);
    }
    if (cartTotal) cartTotal.textContent = rubles(cartSumValue());
    if (cartEmpty) cartEmpty.hidden = entries.length > 0;
    if (cartSubmit) cartSubmit.disabled = entries.length === 0;
    if (cartSubmit) cartSubmit.style.opacity = entries.length === 0 ? '0.55' : '';

    if (!cartLines) return;
    cartLines.textContent = '';
    entries.forEach(function (row) {
      var li = document.createElement('li');
      li.className = 'zn-line';
      li.innerHTML =
        '<div class="zn-line-main"><b></b><span></span></div>' +
        '<div class="zn-qty"><button type="button" aria-label="Убрать одну порцию">−</button>' +
        '<span></span>' +
        '<button type="button" aria-label="Добавить одну порцию">+</button></div>';
      li.querySelector('b').textContent = row.item.name;
      li.querySelector('.zn-line-main span').textContent = row.item.amount + ' · ' + rubles(row.item.price);
      li.querySelector('.zn-qty span').textContent = String(row.qty);
      var buttons = li.querySelectorAll('.zn-qty button');
      buttons[0].addEventListener('click', function () { changeQty(row.item.id, -1); });
      buttons[1].addEventListener('click', function () { changeQty(row.item.id, 1); });
      cartLines.appendChild(li);
    });
  }

  function changeQty(id, delta) {
    cart[id] = (cart[id] || 0) + delta;
    if (cart[id] <= 0) delete cart[id];
    renderCart();
  }

  function addToCart(id) {
    if (!byId[id]) return;
    cart[id] = (cart[id] || 0) + 1;
    renderCart();
  }

  root.addEventListener('click', function (e) {
    var add = e.target.closest('[data-add]');
    if (!add) return;
    addToCart(add.dataset.add);
    var label = add.dataset.label || add.textContent;
    add.dataset.label = label;
    add.textContent = 'Добавлено';
    add.classList.add('is-added');
    window.clearTimeout(add._znTimer);
    add._znTimer = window.setTimeout(function () {
      add.textContent = label;
      add.classList.remove('is-added');
    }, 1200);
  });

  /* ---------------- модальные окна ---------------- */
  var lastFocus = null;

  function modalEl(name) { return root.querySelector('[data-modal="' + name + '"]'); }

  function openModal(name) {
    var modal = modalEl(name);
    if (!modal) return;
    lastFocus = document.activeElement;
    modal.hidden = false;
    document.documentElement.style.overflow = 'hidden';
    setNav(false);
    var field = modal.querySelector('input:not([type="radio"]), select, textarea');
    var focusable = field || modal.querySelector('.zn-btn, button:not(.zn-x)') || modal.querySelector('button');
    if (focusable) window.setTimeout(function () { focusable.focus(); }, 40);
    if (name === 'cart') renderCart();
  }

  function closeModal(modal) {
    if (!modal) return;
    modal.hidden = true;
    var anyOpen = root.querySelector('.zn-modal:not([hidden])');
    if (!anyOpen) document.documentElement.style.overflow = '';
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  root.addEventListener('click', function (e) {
    var opener = e.target.closest('[data-open]');
    if (opener) {
      e.preventDefault();
      openModal(opener.dataset.open);
      return;
    }
    var closer = e.target.closest('[data-close]');
    if (closer) {
      closeModal(closer.closest('.zn-modal'));
    }
  });

  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    var open = root.querySelector('.zn-modal:not([hidden])');
    if (open) closeModal(open);
    else setNav(false);
  });

  /* ---------------- подтверждение предзаказа ---------------- */
  function currentPoint() {
    var checked = root.querySelector('input[name="zn-point"]:checked');
    return checked ? checked.value : PLACES[0].id;
  }
  function pointById(id) {
    for (var i = 0; i < PLACES.length; i++) if (PLACES[i].id === id) return PLACES[i];
    return PLACES[0];
  }

  if (cartSubmit) {
    cartSubmit.addEventListener('click', function () {
      var entries = cartEntries();
      if (!entries.length) return;
      var name = nameInput ? nameInput.value.trim() : '';
      var phone = phoneInput ? phoneInput.value : '';
      if (!name || digits(phone).length < 10) {
        if (cartError) cartError.hidden = false;
        (name ? phoneInput : nameInput).focus();
        return;
      }
      if (cartError) cartError.hidden = true;

      var point = pointById(currentPoint());
      var total = cartSumValue();
      var order = 'ЗТ-' + String(Math.floor(1000 + Math.random() * 9000));

      if (cartDoneText) {
        cartDoneText.textContent =
          'Заказ ' + order + ' · ' + point.short + '. Соберём за 10–15 минут, позвоним на ' + phone.trim() + '.';
      }
      if (cartSum) {
        cartSum.textContent = '';
        entries.forEach(function (row) {
          var line = document.createElement('div');
          line.innerHTML = '<span></span><b></b>';
          line.querySelector('span').textContent = row.item.name + ' × ' + row.qty;
          line.querySelector('b').textContent = rubles(row.item.price * row.qty);
          cartSum.appendChild(line);
        });
        var totalLine = document.createElement('div');
        totalLine.innerHTML = '<span>Итого</span><b></b>';
        totalLine.querySelector('b').textContent = rubles(total);
        cartSum.appendChild(totalLine);
        var nameLine = document.createElement('div');
        nameLine.innerHTML = '<span>Кто забирает</span><b></b>';
        nameLine.querySelector('b').textContent = name;
        cartSum.appendChild(nameLine);
      }

      if (cartView) cartView.hidden = true;
      if (cartDone) cartDone.hidden = false;
      if (typeof window.rfReach === 'function') window.rfReach('demo-coffee-order');
    });
  }

  root.addEventListener('click', function (e) {
    if (!e.target.closest('[data-cart-reset]')) return;
    cart = {};
    if (cartView) cartView.hidden = false;
    if (cartDone) cartDone.hidden = true;
    if (nameInput) nameInput.value = '';
    if (phoneInput) phoneInput.value = '';
    renderCart();
    closeModal(modalEl('cart'));
  });

  /* ---------------- бронь столика ---------------- */
  var bookDate = root.querySelector('[data-book-date]');
  var bookTimes = root.querySelector('[data-book-times]');
  var bookGuests = root.querySelector('[data-book-guests]');
  var bookError = root.querySelector('[data-book-error]');
  var bookView = root.querySelector('[data-book-view]');
  var bookDone = root.querySelector('[data-book-done]');
  var bookDoneText = root.querySelector('[data-book-done-text]');
  var bookName = root.querySelector('[data-book-name]');
  var bookPhone = root.querySelector('[data-book-phone]');
  var bookSubmit = root.querySelector('[data-book-submit]');

  var guests = 2;
  var chosenTime = '';

  function isoDate(date) {
    return date.toISOString().slice(0, 10);
  }
  var today = kazanNow().date;
  if (bookDate) {
    bookDate.min = isoDate(today);
    var maxDate = new Date(today.getTime() + 30 * 24 * 3600 * 1000);
    bookDate.max = isoDate(maxDate);
    bookDate.value = isoDate(today);
  }

  var SLOTS = ['08:00', '09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00', '18:00', '19:00', '20:00'];
  if (bookTimes) {
    SLOTS.forEach(function (slot) {
      var button = document.createElement('button');
      button.type = 'button';
      button.textContent = slot;
      button.addEventListener('click', function () {
        chosenTime = slot;
        Array.prototype.forEach.call(bookTimes.children, function (child) {
          child.classList.toggle('is-on', child.textContent === slot);
        });
        if (bookError) bookError.hidden = true;
      });
      bookTimes.appendChild(button);
    });
  }

  function renderGuests() {
    if (bookGuests) bookGuests.textContent = String(guests);
  }
  root.querySelectorAll('[data-guests]').forEach(function (button) {
    button.addEventListener('click', function () {
      guests = Math.min(8, Math.max(1, guests + Number(button.dataset.guests)));
      renderGuests();
    });
  });
  renderGuests();

  function ruDate(iso) {
    var parts = (iso || '').split('-');
    if (parts.length !== 3) return '';
    var d = new Date(Date.UTC(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2])));
    var text = new Intl.DateTimeFormat('ru-RU', { day: 'numeric', month: 'long', timeZone: 'UTC' }).format(d);
    if (chosenTime) text += ', ' + chosenTime;
    return text;
  }

  function bookPoint() {
    var checked = root.querySelector('input[name="zn-book-point"]:checked');
    return checked ? checked.value : PLACES[0].id;
  }

  if (bookSubmit) {
    bookSubmit.addEventListener('click', function () {
      var name = bookName ? bookName.value.trim() : '';
      var phone = bookPhone ? bookPhone.value : '';
      if (!chosenTime || !name || digits(phone).length < 10) {
        if (bookError) bookError.hidden = false;
        return;
      }
      if (bookError) bookError.hidden = true;
      var point = pointById(bookPoint());
      if (bookDoneText) {
        bookDoneText.textContent =
          'Столик на ' + guests + ' · ' + ruDate(bookDate ? bookDate.value : '') + ' · ' + point.short +
          '. Держим 20 минут, телефон для связи — ' + phone.trim() + '.';
      }
      if (bookView) bookView.hidden = true;
      if (bookDone) bookDone.hidden = false;
      if (typeof window.rfReach === 'function') window.rfReach('demo-coffee-table');
    });
  }

  root.addEventListener('click', function (e) {
    if (!e.target.closest('[data-book-reset]')) return;
    chosenTime = '';
    if (bookTimes) {
      Array.prototype.forEach.call(bookTimes.children, function (child) { child.classList.remove('is-on'); });
    }
    if (bookName) bookName.value = '';
    if (bookPhone) bookPhone.value = '';
    guests = 2;
    renderGuests();
    if (bookView) bookView.hidden = false;
    if (bookDone) bookDone.hidden = true;
    closeModal(modalEl('book'));
  });

  /* ---------------- старт ---------------- */
  renderCart();
  renderStatuses();
  window.setInterval(renderStatuses, 60 * 1000);
})();
