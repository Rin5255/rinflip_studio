import { execFileSync } from 'node:child_process';
import { ROUTES, SITE } from '../data/site.js';
import { offers } from '../data/offers.js';
import { BLOG } from '../data/blog.js';

export const prerender = true;

/* Дата последнего коммита, который трогал файл. Формат — YYYY-MM-DD.
   Если git недоступен (сборка из архива), дату просто не пишем. */
const gitDate = (file) => {
  try {
    const out = execFileSync('git', ['log', '-1', '--format=%cs', '--', file], {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    }).trim();
    return /^\d{4}-\d{2}-\d{2}$/.test(out) ? out : '';
  } catch {
    return '';
  }
};

const lastOf = (dates) => dates.filter(Boolean).sort().pop() || '';

/* какие данные влияют на страницу — те файлы и смотрим */
const dataFor = (path) => {
  if (path === '/') return ['src/data/offers.js', 'src/data/works.js', 'src/data/faq.js'];
  if (path.startsWith('/offers')) return ['src/data/offers.js'];
  if (path.startsWith('/works')) return ['src/data/works.js'];
  if (path.startsWith('/blog')) return ['src/data/blog.js'];
  return [];
};

const pageFile = (path) =>
  path === '/' ? 'src/pages/index.astro' : `src/pages${path}index.astro`;

const entry = (path, changefreq, priority, lastmod) => {
  const lines = [`    <loc>${SITE.url}${path}</loc>`];
  if (lastmod) lines.push(`    <lastmod>${lastmod}</lastmod>`);
  lines.push(`    <changefreq>${changefreq}</changefreq>`, `    <priority>${priority}</priority>`);
  return `  <url>\n${lines.join('\n')}\n  </url>`;
};

export const GET = () => {
  const staticUrls = ROUTES.map((route) =>
    entry(
      route.path,
      route.changefreq,
      route.priority,
      lastOf([gitDate(pageFile(route.path)), ...dataFor(route.path).map(gitDate)]),
    ),
  );

  const offerUrls = offers.map((offer) =>
    entry(
      `/offers/${offer.slug}/`,
      'monthly',
      '0.6',
      lastOf([gitDate('src/data/offers.js'), gitDate('src/pages/offers/[slug].astro')]),
    ),
  );

  /* у статей своя дата публикации — она и есть дата последней правки текста */
  const blogUrls = BLOG.map((post) =>
    entry(`/blog/${post.slug}/`, 'monthly', '0.6', post.date),
  );

  const urls = [...staticUrls, ...offerUrls, ...blogUrls].join('\n');

  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;

  return new Response(xml, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, max-age=3600',
    },
  });
};
