#!/usr/bin/env node
/**
 * Genera las listas de <script> de las páginas y las páginas por curso
 * (games/<curso>/<juego>.html) a partir de lo que hay en js/.
 *
 *   npm run build            reescribe lo que haya cambiado
 *   node scripts/build.js --check   falla si algo está desactualizado (lo usa npm test)
 *
 * Añadir un motor  = crear js/engines/XEngine.js (se detecta solo).
 * Añadir un juego  = crear js/games/id.game.js   (se detecta solo).
 */
const fs = require('fs'), vm = require('vm'), path = require('path');
const { CSS, ROOT, read, engines, gameFiles, DATA, GAME_DATA, REGISTRY, engineFile, sets } = require('./lib/manifest');
const CHECK = process.argv.includes('--check');

const pages = {
  'index.html': [...sets.list, 'js/app.js'],
  'juegos.html': [...sets.list, 'js/app.js'],
  'contenido.html': [...sets.list, 'js/data/upcoming.js', 'js/contenido.js'],
  'juego.html': sets.play
};

const courses = {}, areas = {}, games = {};
const ctx = { GameRegistry: { add: g => { games[g.id] = g; } } };
vm.createContext(ctx);
vm.runInContext(read('js/data/courses.js') + ';this.COURSES_=COURSES;', ctx);
vm.runInContext(read('js/data/areas.js') + ';this.AREAS_=AREAS;', ctx);
ctx.COURSES_.forEach(c => { courses[c.id] = c; });
Object.assign(areas, ctx.AREAS_);
gameFiles.forEach(f => vm.runInContext(read(f), ctx, { filename: f }));

const changed = [];
function write(file, content) {
  const abs = path.join(ROOT, file);
  const current = fs.existsSync(abs) ? fs.readFileSync(abs, 'utf8') : null;
  if (current === content) return;
  changed.push(file);
  if (!CHECK) { fs.mkdirSync(path.dirname(abs), { recursive: true }); fs.writeFileSync(abs, content); }
}

const cssTag = (src, prefix) => `  <link rel="stylesheet" href="${prefix}${src}">`;
const tag = (src, prefix) => `  <script src="${prefix}${src}" defer></script>`;


// --- compartir y móvil: Open Graph, iconos y manifiesto (la URL pública sale de "homepage" en package.json)
const SITE = String(JSON.parse(read('package.json')).homepage || '').replace(/\/?$/, '/');
const SHARE_PAGES = ['index.html', 'juegos.html', 'contenido.html'];
const attr = s => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
function withShareMeta(file, html) {
  const title = (html.match(/<title>([\s\S]*?)<\/title>/) || [])[1] || 'ColeJuegos';
  const desc = (html.match(/<meta name="description" content="([^"]*)"/) || [])[1] || '';
  const url = SITE + (file === 'index.html' ? '' : file);
  const lines = [
    `<meta property="og:type" content="website">`,
    `<meta property="og:site_name" content="ColeJuegos">`,
    `<meta property="og:locale" content="es_ES">`,
    `<meta property="og:title" content="${title}">`,
    `<meta property="og:description" content="${desc}">`,
    `<meta property="og:url" content="${attr(url)}">`,
    `<meta property="og:image" content="${attr(SITE)}img/og.png">`,
    `<meta property="og:image:width" content="1200">`,
    `<meta property="og:image:height" content="630">`,
    `<meta name="twitter:card" content="summary_large_image">`,
    `<link rel="canonical" href="${attr(url)}">`,
    `<link rel="manifest" href="manifest.webmanifest">`,
    `<link rel="apple-touch-icon" href="img/apple-touch-icon.png">`
  ];
  const block = `  <!-- build:meta -->\n${lines.map(l => '  ' + l).join('\n')}\n  <!-- /build:meta -->\n`;
  if (html.includes('<!-- build:meta -->')) return html.replace(/ {2}<!-- build:meta -->[\s\S]*?<!-- \/build:meta -->\n/, block);
  return html.replace(/ {2}<link rel="icon"/, block + '  <link rel="icon"');
}

// --- páginas raíz: reemplaza el bloque de <script src> existente
for (const [file, scripts] of Object.entries(pages)) {
  let html = read(file);
  const styleBlock = `  <!-- build:styles -->\n${CSS.map(c => cssTag(c, '')).join('\n')}\n  <!-- /build:styles -->`;
  if (html.includes('<!-- build:styles -->')) html = html.replace(/ {2}<!-- build:styles -->[\s\S]*?<!-- \/build:styles -->/, styleBlock);
  else html = html.replace(/ {2}<link rel="stylesheet" href="css\/styles\.css">/, styleBlock);
  if (SHARE_PAGES.includes(file)) html = withShareMeta(file, html);
  const block = `  <!-- build:scripts -->\n${scripts.map(s => tag(s, '')).join('\n')}\n  <!-- /build:scripts -->`;
  let out;
  if (html.includes('<!-- build:scripts -->')) out = html.replace(/ {2}<!-- build:scripts -->[\s\S]*?<!-- \/build:scripts -->/, block);
  else {
    const first = html.indexOf('  <script src=');
    const lastTag = html.lastIndexOf('<script src=');
    const end = html.indexOf('</script>', lastTag) + '</script>'.length;
    out = html.slice(0, first) + block + html.slice(end);
  }
  write(file, out);
}

// --- páginas por curso
const levelDir = id => id.replace('inf', 'i');
const esc = s => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const expected = new Set();
for (const game of Object.values(games)) {
  for (const courseId of game.courses) {
    const file = `games/${levelDir(courseId)}/${game.id}.html`;
    expected.add(file);
    const area = areas[game.area];
    const needed = engineFile(game.mode);
    const scripts = [...DATA, ...GAME_DATA, 'js/core.js', 'js/engines/GameEngine.js', needed, REGISTRY, `js/games/${game.id}.game.js`];
    write(file, `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(game.title)} · ${esc(courses[courseId].name)} · ColeJuegos</title>
  <meta name="description" content="${esc(game.learn)}">
  <meta name="theme-color" content="${area.color}">
  <link rel="icon" href="../../img/favicon.svg" type="image/svg+xml">
${CSS.map(c => cssTag(c, '../../')).join('\n')}
</head>
<body class="page-game">
  <a class="skip-link" href="#game-app">Saltar al juego</a>
  <main id="game-app"></main>

${scripts.map(s => tag(s, '../../')).join('\n')}

  <script defer>
    document.addEventListener('DOMContentLoaded', () => {
      GameRegistry.startGame('${game.id}', '${courseId}');
    });
  </script>
</body>
</html>
`);
  }
}
// páginas por curso obsoletas
for (const dir of fs.readdirSync(path.join(ROOT, 'games'))) {
  for (const f of fs.readdirSync(path.join(ROOT, 'games', dir)).filter(f => f.endsWith('.html'))) {
    const rel = `games/${dir}/${f}`;
    if (!expected.has(rel)) { changed.push(`${rel} (sobra)`); if (!CHECK) fs.unlinkSync(path.join(ROOT, rel)); }
  }
}


// --- archivos del sitio: manifiesto PWA, 404, robots y sitemap
write('manifest.webmanifest', JSON.stringify({
  name: 'ColeJuegos', short_name: 'ColeJuegos', lang: 'es',
  description: 'Juegos para aprender, curso a curso, en Infantil y Primaria.',
  start_url: './', scope: './', display: 'standalone', orientation: 'any',
  background_color: '#FFF7EA', theme_color: '#FFF7EA',
  icons: [
    { src: 'img/icon-192.png', sizes: '192x192', type: 'image/png' },
    { src: 'img/icon-512.png', sizes: '512x512', type: 'image/png' },
    { src: 'img/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }
  ]
}, null, 2) + '\n');
write('404.html', `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Página no encontrada · ColeJuegos</title>
  <meta name="robots" content="noindex">
  <style>
    body { margin: 0; min-height: 100vh; display: grid; place-items: center; padding: 24px; box-sizing: border-box; background: #FFF7EA; color: #28243D; font-family: system-ui, sans-serif; text-align: center; }
    h1 { font-size: 1.8rem; margin: 12px 0; }
    a { display: inline-block; margin-top: 16px; padding: 14px 24px; border: 3px solid #28243D; border-radius: 16px; background: #FFC93C; color: #28243D; font-weight: 800; text-decoration: none; }
  </style>
</head>
<body>
  <main>
    <div style="font-size:4rem" aria-hidden="true">🎒</div>
    <h1>Esta página no existe</h1>
    <p>Puede que el enlace esté mal escrito.</p>
    <a href="${attr(SITE)}">Ir a ColeJuegos</a>
  </main>
</body>
</html>
`);
write('robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${SITE}sitemap.xml\n`);
const sitemapUrls = [SITE, SITE + 'juegos.html', SITE + 'contenido.html', ...[...expected].sort().map(f => SITE + f)];
write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${sitemapUrls.map(u => `  <url><loc>${attr(u)}</loc></url>`).join('\n')}\n</urlset>\n`);

if (CHECK) {
  if (changed.length) { console.error(`✗ Desactualizado: ${changed.length} archivo(s). Ejecuta: npm run build\n  ` + changed.slice(0, 8).join('\n  ')); process.exit(1); }
  console.log('✓ Páginas y listas de scripts al día');
} else console.log(changed.length ? `Actualizados ${changed.length} archivo(s)` : 'Todo al día');
