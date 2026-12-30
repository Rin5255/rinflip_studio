/* Главная: интро со снежинкой и интерактивный подбор сервиса. */
(() => {
  'use strict';

  const root = document.documentElement;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const scene = document.querySelector('[data-hero-scene]');

  const revealScene = () => {
    if (scene) scene.classList.add('is-ready');
  };

  /* ---------- интро ---------- */
  const intro = document.getElementById('intro');
  const introFlake = document.getElementById('intro-flake');
  const perch = document.querySelector('[data-hero-perch]');
  let introDone = false;

  const finishIntro = () => {
    if (introDone) return;
    introDone = true;
    root.classList.add('intro-done');
    root.classList.remove('intro-on');
    root.dataset.intro = 'off';
    revealScene();
    try {
      localStorage.setItem('rf-intro-at', String(Date.now()));
    } catch (error) {
      /* приватный режим — не критично */
    }
    if (intro && intro.parentNode) {
      // заставка не исчезает рывком: растворяется, пока герой уже проявляется
      intro.classList.add('is-leaving');
      window.setTimeout(() => intro.remove(), 380);
    }
  };

  const startIntro = () => {
    if (!intro || !introFlake || !perch || reduceMotion.matches || typeof introFlake.animate !== 'function') {
      finishIntro();
      return;
    }

    const flakeBox = introFlake.getBoundingClientRect();
    const perchBox = perch.getBoundingClientRect();
    const size = flakeBox.width || 240;
    const centerX = window.innerWidth / 2;
    const centerY = window.innerHeight / 2;
    const startX = centerX - size / 2;
    const startY = centerY - size / 2;
    const targetX = perchBox.left + perchBox.width / 2 - size / 2;
    const targetY = perchBox.top + perchBox.height / 2 - size / 2;
    const scale = perchBox.width ? perchBox.width / size : 0.6;

    const controller = new AbortController();
    const skip = () => {
      controller.abort();
      try {
        animation.cancel();
      } catch (error) {}
      finishIntro();
    };

    // дуга полёта: снежинка уходит по кривой, а не по прямой
    const midX = (startX + targetX) / 2 + (targetX > startX ? 40 : -40);
    const midY = (startY + targetY) / 2 - 60;

    const animation = introFlake.animate(
      [
        { transform: `translate(${startX}px, ${startY}px) scale(.55) rotate(-40deg)`, opacity: 0, offset: 0 },
        { transform: `translate(${startX}px, ${startY}px) scale(1) rotate(70deg)`, opacity: 1, offset: 0.11 },
        { transform: `translate(${startX}px, ${startY}px) scale(1.04) rotate(250deg)`, opacity: 1, offset: 0.4 },
        { transform: `translate(${midX}px, ${midY}px) scale(.92) rotate(340deg)`, opacity: 1, offset: 0.66 },
        {
          transform: `translate(${targetX}px, ${targetY}px) scale(${scale * 1.07}) rotate(470deg)`,
          opacity: 1,
          offset: 0.9,
        },
        {
          transform: `translate(${targetX}px, ${targetY}px) scale(${scale}) rotate(495deg)`,
          opacity: 1,
          offset: 1,
        },
      ],
      { duration: 1600, delay: 120, easing: 'cubic-bezier(.5,.05,.2,1)', fill: 'both' }
    );

    ['wheel', 'touchstart', 'keydown', 'pointerdown'].forEach((type) =>
      window.addEventListener(type, skip, { passive: true, signal: controller.signal })
    );

    const complete = () => {
      controller.abort();
      finishIntro();
    };

    animation.finished.then(complete, complete);
  };

  if (root.dataset.intro === 'on' && !reduceMotion.matches) {
    // кадр, чтобы шрифты/размеры успели посчитаться
    window.requestAnimationFrame(() => window.requestAnimationFrame(startIntro));
  } else {
    finishIntro();
  }

  /* ---------- подбор сервиса ---------- */
  const quizRoot = document.querySelector('[data-quiz]');
  const quizData = document.getElementById('quiz-data');
  if (!quizRoot || !quizData) return;

  let data;
  try {
    data = JSON.parse(quizData.textContent || '{}');
  } catch (error) {
    return;
  }
  if (!data || !Array.isArray(data.steps) || !data.steps.length) return;

  const questionEl = quizRoot.querySelector('[data-quiz-question]');
  const optionsEl = quizRoot.querySelector('[data-quiz-options]');
  const labelEl = quizRoot.querySelector('[data-quiz-label]');
  const barEl = quizRoot.querySelector('[data-quiz-bar]');
  const backButton = quizRoot.querySelector('[data-quiz-back]');
  const restartButton = quizRoot.querySelector('[data-quiz-restart]');

  const state = { step: 0, answers: {} };
  const total = data.steps.length;

  const setProgress = (value, label) => {
    if (barEl) barEl.style.width = `${value}%`;
    if (labelEl) labelEl.textContent = label;
  };

  const makeButton = (label, onClick) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'quiz-option';
    button.textContent = label;
    button.addEventListener('click', onClick);
    return button;
  };

  const renderStep = () => {
    const step = data.steps[state.step];
    if (!step || !optionsEl) return;

    quizRoot.classList.remove('is-result');
    setProgress(Math.round((state.step / total) * 100), `Шаг ${state.step + 1} из ${total}`);
    if (questionEl) questionEl.textContent = step.question;
    if (backButton) backButton.hidden = state.step === 0;
    if (restartButton) restartButton.hidden = true;

    optionsEl.replaceChildren();
    step.options.forEach((option) => {
      const button = makeButton(option.label, () => {
        state.answers[step.id] = option.id;
        if (state.step + 1 < total) {
          state.step += 1;
          renderStep();
        } else {
          renderResult();
        }
      });
      button.setAttribute('aria-pressed', String(state.answers[step.id] === option.id));
      optionsEl.append(button);
    });
  };

  const renderResult = () => {
    if (!optionsEl) return;
    const result = data.results[state.answers.need] || data.results.rko;
    const stageNote = data.notes[state.answers.stage];
    const formatNote = data.notes[state.answers.format];

    quizRoot.classList.add('is-result');
    setProgress(100, 'Готово');
    if (questionEl) questionEl.textContent = result.title;
    if (backButton) backButton.hidden = false;
    if (restartButton) restartButton.hidden = false;

    optionsEl.replaceChildren();
    const wrapper = document.createElement('div');
    wrapper.className = 'quiz-result';

    const text = document.createElement('p');
    text.textContent = result.text;
    wrapper.append(text);

    [stageNote, formatNote].filter(Boolean).forEach((note) => {
      const hint = document.createElement('p');
      hint.className = 'quiz-hint';
      hint.textContent = note;
      wrapper.append(hint);
    });

    const actions = document.createElement('div');
    actions.className = 'hero-actions';

    const primary = document.createElement('a');
    primary.className = 'button button-small';
    primary.href = result.primary.href;
    primary.textContent = result.primary.label;
    actions.append(primary);

    const contact = document.createElement('a');
    contact.className = 'button button-secondary button-small';
    if (state.answers.format === 'call') {
      contact.href = `https://t.me/flyzes_hg?text=${encodeURIComponent(result.topic)}`;
      contact.target = '_blank';
      contact.rel = 'noopener';
      contact.textContent = 'Написать в Telegram';
    } else {
      contact.href = `/contacts/?topic=${encodeURIComponent(result.topic)}#form`;
      contact.textContent = 'Оставить заявку';
    }
    actions.append(contact);

    wrapper.append(actions);
    optionsEl.append(wrapper);
  };

  if (backButton) {
    backButton.addEventListener('click', () => {
      if (quizRoot.classList.contains('is-result')) {
        renderStep();
        return;
      }
      state.step = Math.max(0, state.step - 1);
      renderStep();
    });
  }

  if (restartButton) {
    restartButton.addEventListener('click', () => {
      state.step = 0;
      state.answers = {};
      renderStep();
    });
  }

  renderStep();
})();
