import { BLOG } from '../data/blog.js';
import { SITE } from '../data/site.js';

export const prerender = true;

const esc = (text) =>
  String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

/* Лента блога: поисковики и агрегаторы подхватывают новые статьи быстрее,
   чем при обычном обходе. Адрес — /rss.xml, ссылка отдаётся в <head>. */
export const GET = () => {
  const posts = [...BLOG].sort((a, b) => (a.date < b.date ? 1 : -1));

  const items = posts
    .map((post) => {
      const url = `${SITE.url}/blog/${post.slug}/`;
      return [
        '    <item>',
        `      <title>${esc(post.title)}</title>`,
        `      <link>${url}</link>`,
        `      <guid isPermaLink="true">${url}</guid>`,
        `      <category>${esc(post.kicker)}</category>`,
        `      <description>${esc(post.description)}</description>`,
        `      <pubDate>${new Date(post.date).toUTCString()}</pubDate>`,
        '    </item>',
      ].join('\n');
    })
    .join('\n');

  const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">',
    '  <channel>',
    `    <title>${esc(`${SITE.name} — блог`)}</title>`,
    `    <link>${SITE.url}/blog/</link>`,
    `    <atom:link href="${SITE.url}/rss.xml" rel="self" type="application/rss+xml" />`,
    `    <description>${esc('Статьи о счетах, картах, налогах и страховании для малого бизнеса — простыми словами.')}</description>`,
    '    <language>ru-RU</language>',
    `    <lastBuildDate>${new Date(posts[0]?.date || Date.now()).toUTCString()}</lastBuildDate>`,
    items,
    '  </channel>',
    '</rss>',
    '',
  ].join('\n');

  return new Response(xml, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, max-age=3600',
    },
  });
};
