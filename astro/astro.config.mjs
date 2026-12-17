import { defineConfig } from 'astro/config';

export default defineConfig({
  output: 'static',
  site: 'https://rinflipstudio.ru',
  trailingSlash: 'always',
  build: { format: 'directory' }
});
