// Build the GitHub Pages site into site/ (run `npm run build` first; it needs kanbanmd.html).
//   npm run build:site  -> site/ (landing page, the app, the project board, the demo board, screenshots)
// Serve it with `python3 -m http.server` inside site/. Every link is relative, so the site works at any base path.
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';

const REPO = 'https://github.com/ashikahmad/Kanban.md';
const OUT = 'site';

if (!existsSync('kanbanmd.html')) throw new Error('build:site: kanbanmd.html is missing; run `npm run build` first');

rmSync(OUT, { recursive: true, force: true });
mkdirSync(`${OUT}/app`, { recursive: true });

writeFileSync(`${OUT}/index.html`, readFileSync('site-src/index.html', 'utf8').replaceAll('@REPO@', REPO));
// The app, installable as a PWA: a manifest, icons and an offline service worker (site-src/app, site-src/icons).
// Only the hosted copy gets them; kanbanmd.html itself stays one plain file that also works from disk and from `kanbanmd serve`.
const app = readFileSync('kanbanmd.html', 'utf8');
const pwaHead = '<link rel="manifest" href="manifest.webmanifest">' // theme-color: set by the page to match its header
  + '<link rel="apple-touch-icon" href="icons/apple-touch-icon.png"><meta name="apple-mobile-web-app-title" content="Kanban.md">';
const pwaBody = "<script>if('serviceWorker'in navigator)addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(e=>console.warn('No offline copy:',e)))</script>";
if (!app.includes('</head>') || !app.includes('</body>')) throw new Error('build:site: kanbanmd.html has no </head> or </body>');
writeFileSync(`${OUT}/app/index.html`, app.replace('</head>', pwaHead + '</head>').replace(/<\/body>(?![\s\S]*<\/body>)/, pwaBody + '</body>'));
cpSync('site-src/app/manifest.webmanifest', `${OUT}/app/manifest.webmanifest`);
cpSync('site-src/icons', `${OUT}/app/icons`, { recursive: true });
const version = createHash('sha256').update(app).update(readFileSync('site-src/app/manifest.webmanifest')).digest('hex').slice(0, 12);
writeFileSync(`${OUT}/app/sw.js`, readFileSync('site-src/app/sw.js', 'utf8').replaceAll('@VERSION@', version));
for (const f of ['kanban.md', 'archive.md']) cpSync(`board/${f}`, `${OUT}/board/${f}`);
cpSync('docs/examples', `${OUT}/examples`, { recursive: true }); // one folder per example board
for (const f of ['board-light', 'board-dark', 'board-light-narrow', 'board-dark-narrow']) cpSync(`docs/images/${f}.jpg`, `${OUT}/images/${f}.jpg`);
writeFileSync(`${OUT}/.nojekyll`, '');
console.log(`Built ${OUT}/ (landing page, installable app, board, examples)`);
