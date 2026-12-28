/* Форма «пришлём чек-лист»: email + этап, отправка в Web3Forms с запасным вариантом на почту. */
(() => {
  'use strict';

  const ENDPOINT = 'https://api.web3forms.com/submit';
  const ACCESS_KEY = '4f6eaf3a-407c-451c-8f2c-699de6478cec';
  const SUBJECT = 'Запрос чек-листа — RinFlip Studio';

  document.querySelectorAll('[data-lead-form]').forEach((form) => {
    const status = form.querySelector('[data-lead-status]');
    const submit = form.querySelector('button[type="submit"]');
    if (!status) return;

    const setStatus = (state, text) => {
      status.dataset.state = state;
      status.textContent = text;
    };

    form.addEventListener('submit', async (event) => {
      event.preventDefault();
      const data = new FormData(form);
      const email = String(data.get('email') || '').trim();
      const stage = String(data.get('stage') || '').trim();
      const consent = data.get('consent') === 'on';

      if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
        setStatus('error', 'Проверьте e-mail — кажется, в адресе опечатка.');
        form.querySelector('[name="email"]')?.focus();
        return;
      }
      if (!consent) {
        setStatus('error', 'Нужно согласие на обработку данных — без него не сможем ответить.');
        return;
      }

      const label = submit ? submit.textContent : '';
      if (submit) {
        submit.disabled = true;
        submit.textContent = 'Отправляем…';
      }
      setStatus('', '');

      try {
        const response = await fetch(ENDPOINT, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({
            access_key: ACCESS_KEY,
            subject: SUBJECT,
            from_name: 'RinFlip Studio',
            name: 'Запрос чек-листа',
            contact: email,
            message: `Просит чек-лист.\nПочта: ${email}\nЭтап: ${stage || 'не указан'}`,
            consent: 'yes',
            page: window.location.pathname,
            botcheck: '',
          }),
        });
        const result = await response.json().catch(() => ({}));
        if (!response.ok || !result.success) throw new Error(result.message || 'error');

        form.reset();
        setStatus('ok', 'Отправили запрос. Пришлём чек-лист и подборку на эту почту в течение дня. Если нужно быстрее — напишите в Telegram.');
        const chat = document.createElement('a');
        chat.href = 'https://t.me/flyzes_hg';
        chat.target = '_blank';
        chat.rel = 'noopener';
        chat.dataset.goal = 'telegram-followup';
        chat.textContent = 'Telegram';
        status.append(document.createTextNode(' '));
        status.append(chat);
        if (typeof window.rfReach === 'function') window.rfReach('lead-checklist');
      } catch (error) {
        const mailto =
          'mailto:rinflip_studio@mail.ru' +
          `?subject=${encodeURIComponent(SUBJECT)}` +
          `&body=${encodeURIComponent(`Прошу чек-лист.\nПочта: ${email}\nЭтап: ${stage}`)}`;
        status.dataset.state = 'error';
        status.textContent = 'Не удалось отправить автоматически. Напишите на почту: ';
        const link = document.createElement('a');
        link.href = mailto;
        link.textContent = 'открыть письмо';
        status.append(link);
      } finally {
        if (submit) {
          submit.disabled = false;
          submit.textContent = label || 'Прислать чек-лист';
        }
      }
    });
  });
})();
