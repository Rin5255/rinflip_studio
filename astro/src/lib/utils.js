// Мелкие помощники форматирования.

/** Русские формы множественного числа: plural(3, ['предложение','предложения','предложений']). */
export const plural = (n, forms) => {
  const num = Math.abs(n) % 100;
  const last = num % 10;
  if (num > 10 && num < 20) return forms[2];
  if (last > 1 && last < 5) return forms[1];
  if (last === 1) return forms[0];
  return forms[2];
};

export const countLabel = (n, forms = ['предложение', 'предложения', 'предложений']) =>
  `${n} ${plural(n, forms)}`;

export const mailto = (email, subject, body = '') =>
  `mailto:${email}?subject=${encodeURIComponent(subject)}${body ? `&body=${encodeURIComponent(body)}` : ''}`;

export const telegramTopic = (label) => `https://t.me/flyzes_hg?text=${encodeURIComponent(label)}`;

/** Простая транслитерация латиницы в кириллицу: «ozon» тоже находит «Ozon». */
const TRANSLIT_MAP = {
  a: 'а', b: 'б', c: 'ц', d: 'д', e: 'е', f: 'ф', g: 'г', h: 'х', i: 'и', j: 'дж',
  k: 'к', l: 'л', m: 'м', n: 'н', o: 'о', p: 'п', q: 'к', r: 'р', s: 'с', t: 'т',
  u: 'у', v: 'в', w: 'в', x: 'кс', y: 'й', z: 'з',
};

export const translit = (value) =>
  String(value)
    .toLowerCase()
    .replace(/[a-z]/g, (letter) => TRANSLIT_MAP[letter] || letter);
