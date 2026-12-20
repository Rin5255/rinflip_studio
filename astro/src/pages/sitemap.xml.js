import { ROUTES, SITE } from '../data/site.js';
import { offers } from '../data/offers.js';
import { BLOG } from '../data/blog.js';

export const prerender = true;

export const GET = () => {
  const lastmod = new Date().toISOString().slice(0, 10);
  const routes = [
    ...ROUTES,
    ...offers.map((offer) => ({
      path: `/offers/${offer.slug}/`,
      changefreq: 'monthly',
      priority: '0.6',
    })),
    ...BLOG.map((post) => ({
      path: `/blog/${post.slug}/`,
      changefreq: 'monthly',
      priority: '0.6',
    })),
  ];

  const urls = routes
    .map(
      (route) =>
        `  <url>\n    <loc>${SITE.url}${route.path}</loc>\n    <lastmod>${lastmod}</lastmod>\n    <changefreq>${route.changefreq}</changefreq>\n    <priority>${route.priority}</priority>\n  </url>`
    )
    .join('\n');

  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;

  return new Response(xml, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, max-age=3600',
    },
  });
};
