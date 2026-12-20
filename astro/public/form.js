/* Заявки: валидация, сценарий страхования ипотеки и отправка в Web3Forms. */
(() => {
  'use strict';

  const forms = document.querySelectorAll('[data-contact-form]');
  if (!forms.length) return;

  const params = new URLSearchParams(window.location.search);
  const topicParam = params.get('topic');
  const mortgageParam = params.get('mortgage');

  const endpoint = 'https://api.web3forms.com/submit';

  const TELEGRAM_URL = 'https://t.me/flyzes_hg';

  // После успешной отправки: предложить продублировать заявку в Telegram
  const offerTelegramFollowUp = (statusNode) => {
    if (!statusNode || statusNode.querySelector('.form-followup')) return;
    const line = document.createElement('span');
    line.className = 'form-followup';
    line.append(document.createTextNode('Хотите ответ быстрее — продублируйте в Telegram: '));
    const link = document.createElement('a');
    link.href = TELEGRAM_URL;
    link.target = '_blank';
    link.rel = 'noopener';
    link.dataset.goal = 'telegram-followup';
    link.textContent = 'открыть чат';
    line.append(link);
    statusNode.append(line);
  };

  forms.forEach((form) => {
    const accessKey = form.dataset.key || '';
    const subject = form.dataset.subject || 'Заявка с сайта RinFlip Studio';
    const mortgageSubject = form.dataset.mortgageSubject || 'Заявка на страхование ипотеки';
    const status = form.querySelector('[data-status]');
    const submit = form.querySelector('[data-submit]');
    const toggle = form.querySelector('[data-mortgage-toggle]');
    const fields = form.querySelector('[data-mortgage-fields]');
    const topicField = form.querySelector('[data-topic-field]');

    const setStatus = (state, text = '') => {
      if (!status) return;
      status.dataset.state = state;
      status.replaceChildren();
      if (text) status.textContent = text;
    };

    const syncMortgage = () => {
      if (!toggle || !fields) return;
      const enabled = toggle.checked;
      fields.hidden = !enabled;
      fields.querySelectorAll('input, select').forEach((field) => {
        field.disabled = !enabled;
      });
    };

    if (toggle && mortgageParam === '1') toggle.checked = true;
    syncMortgage();
    if (toggle) toggle.addEventListener('change', syncMortgage);

    if (topicField && topicParam) {
      topicField.value = topicParam.slice(0, 1000);
    }

    form.addEventListener('submit', async (event) => {
      event.preventDefault();

      if (!form.checkValidity()) {
        form.reportValidity();
        return;
      }

      const data = Object.fromEntries(new FormData(form).entries());
      if (String(data.botcheck || '').trim()) return; // ловушка для ботов

      const mortgage = data.mortgage_insurance === 'yes';
      const bank = String(data.mortgage_bank || '').trim();
      const mortgageType = String(data.mortgage_type || '').trim();

      if (mortgage && !bank && !mortgageType) {
        setStatus('error', 'Для страхования ипотеки укажите банк или выберите, что нужно застраховать.');
        form.querySelector('[name="mortgage_bank"]')?.focus();
        return;
      }

      const mortgageDetails = mortgage
        ? [
            'Страхование ипотеки: да',
            `Банк: ${bank || 'не указан'}`,
            `Что застраховать: ${mortgageType || 'не указано'}`,
            `Остаток кредита: ${String(data.mortgage_balance || '').trim() || 'не указан'}`,
            `Окончание полиса: ${String(data.mortgage_policy_end || '').trim() || 'не указано'}`,
          ].join('\n')
        : '';

      const message = [String(data.message || '').trim(), mortgageDetails].filter(Boolean).join('\n\n');

      const buttonLabel = submit ? submit.textContent : '';
      if (submit) {
        submit.disabled = true;
        submit.textContent = 'Отправляем…';
      }
      setStatus('', '');

      try {
        const response = await fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({
            access_key: accessKey,
            subject: mortgage ? mortgageSubject : subject,
            from_name: 'RinFlip Studio',
            name: String(data.name || '').trim(),
            contact: String(data.contact || '').trim(),
            message: message || 'Без описания',
            consent: data.consent === 'yes' ? 'yes' : 'no',
            page: window.location.pathname,
            botcheck: '',
          }),
        });

        const result = await response.json().catch(() => ({}));
        if (!response.ok || !result.success) throw new Error(result.message || 'Не удалось отправить заявку');

        form.reset();
        syncMortgage();
        setStatus('ok', 'Заявка отправлена. Свяжемся с вами в ближайшее время.');
        offerTelegramFollowUp(status);
        if (typeof window.rfReach === 'function') window.rfReach('form-send');
      } catch (error) {
        const body = [
          `Имя: ${String(data.name || '').trim()}`,
          `Контакт: ${String(data.contact || '').trim()}`,
          `Задача: ${message || 'без описания'}`,
        ].join('\n');
        const mailto =
          'mailto:rinflip_studio@mail.ru' +
          `?subject=${encodeURIComponent(mortgage ? mortgageSubject : subject)}` +
          `&body=${encodeURIComponent(body)}`;

        if (status) {
          status.dataset.state = 'error';
          status.textContent = 'Не удалось отправить автоматически. Напишите нам на почту: ';
          const link = document.createElement('a');
          link.href = mailto;
          link.textContent = 'открыть письмо';
          status.append(link);
          status.append(document.createTextNode(' или в Telegram: '));
          const tg = document.createElement('a');
          tg.href = 'https://t.me/flyzes_hg';
          tg.target = '_blank';
          tg.rel = 'noopener';
          tg.textContent = '@flyzes_hg';
          status.append(tg);
        }
      } finally {
        if (submit) {
          submit.disabled = false;
          submit.textContent = buttonLabel || 'Отправить заявку';
        }
      }
    });
  });
})();
