// Публикация собранного сайта в корень репозитория (GitHub Pages legacy: ветка test, путь /).
// Использование: npm run publish:root   → сборка + копирование dist/* в корень репозитория.
import { cp, readdir, rm } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const dist = path.resolve(here, '..', 'dist');
const root = path.resolve(here, '..', '..');

if (!existsSync(dist)) {
  console.error('Нет папки dist. Сначала: npm run build');
  process.exit(1);
}

const copy = async (from, to) => {
  await cp(from, to, { recursive: true, force: true });
};

// Собранные стили и скрипты имеют хеш в имени: старые версии удаляем, чтобы не копился мусор.
const assetsDir = path.join(root, 'assets');
if (existsSync(assetsDir)) await rm(assetsDir, { recursive: true, force: true });

// Обновляем только то, что есть в сборке; исходники (astro/) и служебные файлы не трогаем.
const entries = await readdir(dist, { withFileTypes: true });
let copied = 0;
for (const entry of entries) {
  const full = path.join(dist, entry.name);
  if (entry.name === 'astro' || entry.name === '.git') continue;
  await copy(full, path.join(root, entry.name));
  copied += 1;
}

// Медиа в корне: если файла больше нет в сборке (переехал в webp, переименован) — убираем,
// иначе на Pages остаётся мусор от прошлых публикаций.
const mediaExt = new Set(['.png', '.jpg', '.jpeg', '.gif', '.webp', '.avif', '.svg', '.ico']);
const rootFiles = await readdir(root, { withFileTypes: true });
let pruned = [];
for (const file of rootFiles) {
  if (!file.isFile()) continue;
  if (!mediaExt.has(path.extname(file.name).toLowerCase())) continue;
  if (existsSync(path.join(dist, file.name))) continue;
  await rm(path.join(root, file.name), { force: true });
  pruned.push(file.name);
}
if (pruned.length) console.log(`Удалены устаревшие медиа в корне: ${pruned.join(', ')}`);

console.log(`Опубликовано в корень репозитория: ${copied} элементов`);
console.log('Дальше: git add -A && git commit && git push — GitHub Pages пересоберёт сайт.');
