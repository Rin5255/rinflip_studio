import { defineConfig } from 'astro/config';

export default defineConfig({
  output: 'static',
  site: 'https://rinflipstudio.ru',
  trailingSlash: 'always',
  build: { format: 'directory', assets: 'assets' },
  prefetch: { prefetchAll: true, defaultStrategy: 'hover' },
  // dev/preview слушают любые хосты — удобно для локальных туннелей и превью
  server: { allowedHosts: true },
  preview: { allowedHosts: true }
});
