import fs from 'node:fs';
import path from 'node:path';

const distDir = path.resolve(process.cwd(), 'dist');
const indexHtmlPath = path.join(distDir, 'index.html');
const fallbackHtmlPath = path.join(distDir, '404.html');
const nojekyllPath = path.join(distDir, '.nojekyll');

if (!fs.existsSync(indexHtmlPath)) {
  console.error(`Не найден файл сборки: ${indexHtmlPath}`);
  process.exit(1);
}

let html = fs.readFileSync(indexHtmlPath, 'utf8');

// Добавляем viewport-fit=cover и 100dvh в статический HTML для корректной работы на мобильных браузерах
html = html.replace(
  /<meta\s+name="viewport"\s+content="[^"]*"\s*\/?>/i,
  '<meta name="viewport" content="width=device-width, initial-scale=1, shrink-to-fit=no, viewport-fit=cover" />',
);

html = html.replace(
  /<style id="expo-reset">[\s\S]*?<\/style>/i,
  `<style id="expo-reset">
      html,
      body {
        height: 100%;
        height: 100dvh;
        max-height: 100dvh;
        margin: 0;
        padding: 0;
        overflow: hidden;
      }
      #root {
        display: flex;
        flex-direction: column;
        width: 100%;
        height: 100%;
        height: 100dvh;
        max-height: 100dvh;
        min-height: 0;
        flex: 1;
        overflow: hidden;
      }
    </style>`,
);

fs.writeFileSync(indexHtmlPath, html, 'utf8');

// GitHub Pages с Jekyll игнорирует каталоги _expo и assets/node_modules
fs.writeFileSync(nojekyllPath, '', 'utf8');

// SPA fallback для прямого открытия и обновления вложенных маршрутов на GitHub Pages
fs.copyFileSync(indexHtmlPath, fallbackHtmlPath);

console.log('GitHub Pages bundle prepared: dist/index.html, dist/.nojekyll and dist/404.html');
