// Общие настройки сайта: контакты, интеграции, оператор, навигация.
// Меняя контакт или ключ формы здесь, вы меняете их на всех страницах сразу.

export const SITE = {
  name: 'RinFlip Studio',
  tagline: 'Сервисы для бизнеса',
  url: 'https://rinflipstudio.ru',
  lang: 'ru',
  description:
    'Подбор банковских и платежных решений для бизнеса: РКО, регистрация ИП, интернет-эквайринг, страхование и сайты с приемом оплаты.',
  contacts: {
    telegram: 'https://t.me/flyzes_hg',
    telegramLabel: '@flyzes_hg',
    email: 'rinflip_studio@mail.ru',
  },
  // Подтверждение прав в поисковых кабинетах. Вставьте код из Яндекс.Вебмастера
  // или Google Search Console — и мета-тег появится на всех страницах сразу.
  // Пустая строка = тег не выводится (сейчас поисковики не подтверждены).
  verification: {
    yandex: '',
    google: '',
  },
  // Отправка заявок. Ключ Web3Forms публичный по своей природе —
  // в личном кабинете сервиса стоит ограничить домен отправки.
  form: {
    endpoint: 'https://api.web3forms.com/submit',
    key: '4f6eaf3a-407c-451c-8f2c-699de6478cec',
    subject: 'Заявка с сайта RinFlip Studio',
    mortgageSubject: 'Заявка на страхование ипотеки — RinFlip Studio',
  },
  metrika: {
    id: 115286351,
    counterVar: 'disableYaCounter115286351',
  },
  operator: {
    name: 'Магсумов Риналь Русланович',
    status: 'самозанятый',
    inn: '164514332838',
    email: 'rinflip_studio@mail.ru',
    policyDate: '3 декабря 2026 г.',
  },
};

// Основная навигация. Первый уровень — по разделам сайта.
export const NAV = [
  { href: '/', label: 'Главная' },
  { href: '/offers/', label: 'Предложения' },
  { href: '/site/', label: 'Сайты' },
  { href: '/works/', label: 'Работы' },
  { href: '/faq/', label: 'Вопросы' },
  { href: '/contacts/', label: 'Контакты' },
];

/* Решения под конкретный запрос — лендинги, которые ведут к офферам.
   Отдельный список, чтобы не смешивать их с подразделами каталога. */
export const SOLUTIONS = [
  {
    href: '/rko-dlya-ip/',
    label: 'Счёт для ИП',
    text: 'Документы, тариф и что проверить до заявки в банк.',
  },
  {
    href: '/registraciya-ip/',
    label: 'Регистрация ИП',
    text: 'Три рабочих дня, документы и выбор налогового режима.',
  },
  {
    href: '/priem-oplaty-na-sayte/',
    label: 'Приём оплаты',
    text: 'Эквайринг и СБП: комиссии, сроки и подключение.',
  },
];

// Подразделы каталога — используются в шапке каталога и в мобильном меню.
export const CATALOG_NAV = [
  { href: '/offers/', label: 'Все предложения' },
  { href: '/offers/calc/', label: 'Калькулятор подбора' },
  { href: '/offers/compare/', label: 'Сравнение условий' },
  { href: '/offers/banks/', label: 'Банки и счета' },
  { href: '/offers/mobile/', label: 'Мобильная связь' },
  { href: '/offers/insurance/', label: 'Страхование' },
  { href: '/offers/subscriptions/', label: 'Подписки' },
];

// Все статические маршруты — для sitemap.xml и внутренних проверок.
export const ROUTES = [
  { path: '/', changefreq: 'weekly', priority: '1.0' },
  { path: '/offers/', changefreq: 'weekly', priority: '0.9' },
  { path: '/offers/banks/', changefreq: 'weekly', priority: '0.8' },
  { path: '/offers/mobile/', changefreq: 'monthly', priority: '0.7' },
  { path: '/offers/insurance/', changefreq: 'monthly', priority: '0.8' },
  { path: '/offers/subscriptions/', changefreq: 'monthly', priority: '0.7' },
  { path: '/rko-dlya-ip/', changefreq: 'monthly', priority: '0.8' },
  { path: '/registraciya-ip/', changefreq: 'monthly', priority: '0.8' },
  { path: '/priem-oplaty-na-sayte/', changefreq: 'monthly', priority: '0.8' },
  { path: '/offers/calc/', changefreq: 'monthly', priority: '0.9' },
  { path: '/offers/compare/', changefreq: 'monthly', priority: '0.8' },
  { path: '/checklist/', changefreq: 'monthly', priority: '0.7' },
  { path: '/blog/', changefreq: 'weekly', priority: '0.7' },
  { path: '/site/', changefreq: 'monthly', priority: '0.9' },
  { path: '/works/', changefreq: 'monthly', priority: '0.7' },
  { path: '/faq/', changefreq: 'monthly', priority: '0.6' },
  { path: '/contacts/', changefreq: 'yearly', priority: '0.6' },
  { path: '/privacy/', changefreq: 'yearly', priority: '0.3' },
];
