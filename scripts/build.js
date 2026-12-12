#!/usr/bin/env node
/**
 * Genera las listas de <script> de las páginas y las páginas por curso
 * (cursos/<curso>/<juego>.html) a partir de lo que hay en js/.
 *
 *   npm run build            reescribe lo que haya cambiado
 *   node scripts/build.js --check   falla si algo está desactualizado (lo usa npm test)
 *
 * Añadir un motor  = crear js/engines/XEngine.js (se detecta solo).
 * Añadir un juego  = crear js/games/id.game.js   (se detecta solo).
 */
const fs = require('fs'), vm = require('vm'), path = require('path');
const { CSS, ROOT, read, engines, gameFiles, DATA, GAME_DATA, REGISTRY, CATALOG_INDEX, INDEX_FIELDS, engineFile, sets } = require('./lib/manifest');
const CHECK = process.argv.includes('--check');

const pages = {
  'index.html': [...sets.index, 'js/app.js'],
  'juegos.html': [...sets.list, 'js/app.js'],
  'contenido.html': [...sets.index, 'js/contenido.js'],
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
const generated = {};   // contenido de cada página generada (para el lastmod del sitemap)
function write(file, content) {
  generated[file] = content;
  const abs = path.join(ROOT, file);
  const current = fs.existsSync(abs) ? fs.readFileSync(abs, 'utf8') : null;
  if (current === content) return;
  changed.push(file);
  if (!CHECK) { fs.mkdirSync(path.dirname(abs), { recursive: true }); fs.writeFileSync(abs, content); }
}

// --- índice ligero de juegos para la portada y el catálogo (sin fichas curriculares ni textos SEO)
const indexEntries = Object.values(games).sort((a, b) => a.id.localeCompare(b.id))
  .map(g => '  ' + JSON.stringify(Object.fromEntries(INDEX_FIELDS.map(k => [k, g[k]]))));
write(CATALOG_INDEX, `/* GENERADO por scripts/build.js a partir de js/games/*.game.js (no editar).
   Índice ligero para la portada y el catálogo; la ficha completa se carga al abrir ⓘ (Cole.openCurriculum). */
GameRegistry.addIndex([
${indexEntries.join(',\n')}
]);
`);

const tag = (src, prefix) => `  <script src="${prefix}${src}" defer></script>`;


// --- compartir y móvil: Open Graph, iconos y manifiesto (la URL pública sale de "homepage" en package.json)
const SITE = String(JSON.parse(read('package.json')).homepage || '').replace(/\/?$/, '/');
const SHARE_PAGES = ['index.html', 'juegos.html', 'contenido.html'];
const CONFIG = JSON.parse(read('package.json')).config || {};

// --- estilos: todas las hojas en un solo archivo (una petición en lugar de ~35), con versión para la caché
const BUNDLE = 'css/colejuegos.css';
const bundle = `/* GENERADO por scripts/build.js a partir de css/** (no editar: edita las hojas de origen) */\n` +
  CSS.map(c => `\n/* ---- ${c} ---- */\n${read(c).trim()}\n`).join('');
write(BUNDLE, bundle);
const cssVersion = require('crypto').createHash('sha1').update(bundle).digest('hex').slice(0, 8);
const styles = prefix => `  <link rel="stylesheet" href="${prefix}${BUNDLE}?v=${cssVersion}">`;

// --- estadísticas sin cookies y páginas legales (scripts/lib/legal.js)
const { analyticsSnippet, legalPages, aboutPage } = require('./lib/legal');
const analytics = analyticsSnippet(CONFIG);
const withAnalytics = html => {
  if (!analytics) return html;
  const block = `  <!-- build:analytics -->\n${analytics}\n  <!-- /build:analytics -->\n`;
  if (html.includes('<!-- build:analytics -->')) return html.replace(/ {2}<!-- build:analytics -->[\s\S]*?<!-- \/build:analytics -->\n/, block);
  return html.replace('</head>', block + '</head>');
};

const { createSeo, siteGraph } = require('./lib/seo');
// imagen para compartir de cada ficha y curso (la dibuja scripts/og.js): solo si está al día
const ogByPage = new Map();
const { GUIDES, reviewNotice } = require('./lib/guias');
const seo = createSeo({ SITE, config: CONFIG, courses, areas, games, guides: GUIDES, styles, analytics, ogImage: p => ogByPage.get(p) || null });
{
  const { ogSpecs, hashOf, STATE } = require('./lib/og');
  const state = fs.existsSync(path.join(ROOT, STATE)) ? JSON.parse(read(STATE)) : {};
  const stale = [];
  for (const spec of ogSpecs({ courses, areas, games, paths: seo.paths })) {
    if (state[spec.out] === hashOf(spec) && fs.existsSync(path.join(ROOT, spec.out))) ogByPage.set(spec.page, spec.out);
    else stale.push(spec.out);
  }
  if (stale.length) {
    changed.push(`${stale.length} imagen(es) para compartir desactualizadas (${stale[0]}…): ejecuta npm run og`);
    if (!CHECK) console.warn(`⚠ ${stale.length} imagen(es) para compartir sin dibujar o desactualizadas: ejecuta npm run og (usan img/og.png mientras tanto)`);
  }
}

// --- portada y catálogo con su contenido en el HTML (scripts/lib/catalog.js)
vm.runInContext(read('js/data/upcoming.js') + ';this.UPCOMING_=UPCOMING_GAMES;', ctx);
const catalog = require('./lib/catalog').createCatalog({ courses, areas, games, upcoming: ctx.UPCOMING_, paths: seo.paths });
const FILLS = {
  'index.html': { courses: catalog.homeCourses(), areas: catalog.homeAreas() },
  'contenido.html': {
    available: catalog.catalogAvailable(), coverage: catalog.catalogCoverage(), upcoming: catalog.catalogUpcoming(),
    'stat-games': catalog.stats.games, 'stat-games2': catalog.stats.games, 'stat-courses': catalog.stats.courses,
    'stat-areas': catalog.stats.areas, 'stat-upcoming': catalog.catalogUpcomingStat()
  }
};
const fill = (html, name, content) => {
  const re = new RegExp(`<!-- build:${name} -->[\\s\\S]*?<!-- /build:${name} -->`);
  if (!re.test(html)) throw new Error(`falta la marca build:${name}`);
  return html.replace(re, () => `<!-- build:${name} -->${content}<!-- /build:${name} -->`);
};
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
  // portada: datos estructurados del sitio
  if (file === 'index.html') lines.push(`<script type="application/ld+json">${JSON.stringify({
    '@context': 'https://schema.org',
    '@graph': siteGraph(SITE, CONFIG, { description: desc, audience: { '@type': 'EducationalAudience', educationalRole: 'student' } })
  }).replace(/</g, '\\u003c')}</script>`);
  const block = `  <!-- build:meta -->\n${lines.map(l => '  ' + l).join('\n')}\n  <!-- /build:meta -->\n`;
  if (html.includes('<!-- build:meta -->')) return html.replace(/ {2}<!-- build:meta -->[\s\S]*?<!-- \/build:meta -->\n/, block);
  return html.replace(/ {2}<link rel="icon"/, block + '  <link rel="icon"');
}

// --- páginas raíz: reemplaza el bloque de <script src> existente
for (const [file, scripts] of Object.entries(pages)) {
  let html = read(file);
  const styleBlock = `  <!-- build:styles -->\n${styles('')}\n  <!-- /build:styles -->`;
  if (html.includes('<!-- build:styles -->')) html = html.replace(/ {2}<!-- build:styles -->[\s\S]*?<!-- \/build:styles -->/, styleBlock);
  else html = html.replace(/ {2}<link rel="stylesheet" href="css\/styles\.css">/, styleBlock);
  for (const [name, content] of Object.entries(FILLS[file] || {})) html = fill(html, name, content);
  if (SHARE_PAGES.includes(file)) html = withShareMeta(file, html);
  html = withAnalytics(html);
  // enlaces rastreables a las páginas de cada curso, en el pie
  if (html.includes('<!-- build:sitenav -->')) html = html.replace(/<!-- build:sitenav -->[\s\S]*?<!-- \/build:sitenav -->/, `<!-- build:sitenav -->\n      ${seo.siteNav('')}\n      <!-- /build:sitenav -->`);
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

// --- páginas por curso (fichas con contenido estático para buscadores; ver scripts/lib/seo.js)
const expected = new Set();
for (const game of Object.values(games)) {
  for (const courseId of game.courses) {
    const file = seo.paths.game(game.id, courseId);
    expected.add(file);
    const scripts = [...DATA, ...GAME_DATA, 'js/core.js', 'js/engines/GameEngine.js', engineFile(game.mode), REGISTRY, `js/games/${game.id}.game.js`];
    write(file, seo.gamePage(game, courseId, scripts));
  }
}
// la carpeta games/ antigua (games/p1/x.html) ya no se usa: las páginas viven en cursos/
if (fs.existsSync(path.join(ROOT, 'games'))) {
  changed.push('games/ (sobra)');
  if (!CHECK) fs.rmSync(path.join(ROOT, 'games'), { recursive: true, force: true });
}

// --- páginas de curso y de curso × área (cursos/<curso>/[<área>/]index.html)
const listings = seo.listingPages();
const expectedListings = new Set([...listings.map(l => seo.fileOf(l.p)), ...expected]);
listings.forEach(l => write(seo.fileOf(l.p), l.html));
(function prune(dir) {
  const abs = path.join(ROOT, dir);
  if (!fs.existsSync(abs)) return;
  for (const f of fs.readdirSync(abs)) {
    const rel = `${dir}/${f}`;
    if (fs.statSync(path.join(ROOT, rel)).isDirectory()) { prune(rel); if (!CHECK && !fs.readdirSync(path.join(ROOT, rel)).length) fs.rmdirSync(path.join(ROOT, rel)); }
    else if (!expectedListings.has(rel)) { changed.push(`${rel} (sobra)`); if (!CHECK) fs.unlinkSync(path.join(ROOT, rel)); }
  }
})('cursos');

// --- páginas legales
for (const page of legalPages(CONFIG, SITE)) write(page.p, seo.textPage(page));
// --- «Sobre ColeJuegos» (quién publica, cómo se eligen los juegos): indexable, en el sitemap
const ABOUT = aboutPage(CONFIG, SITE);
write(ABOUT.p, seo.textPage({ ...ABOUT, type: 'AboutPage' }));
// --- guías docentes (guias/<slug>.html, scripts/lib/guias.js): indexables, en el sitemap
for (const guide of GUIDES) write(guide.p, seo.guidePage(guide, reviewNotice));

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
write('404.html', withAnalytics(`<!DOCTYPE html>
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
`));
// clave de IndexNow: el buscador comprueba que <clave>.txt contiene la clave (scripts/indexnow.js)
if (CONFIG.indexnow) write(`${CONFIG.indexnow}.txt`, CONFIG.indexnow);
write('robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${SITE}sitemap.xml\n`);

// --- sitemap con <lastmod>: la fecha cambia solo cuando cambia lo que se lee en la página
// (título, descripción y cuerpo sin scripts; en las fichas, también los datos y el .game.js del juego).
// scripts/lastmod.json guarda la huella y la fecha de cada página.
const LASTMOD = 'scripts/lastmod.json';
const lastmodState = fs.existsSync(path.join(ROOT, LASTMOD)) ? JSON.parse(read(LASTMOD)) : {};
const today = new Date().toISOString().slice(0, 10);
const gameOfFile = {};
for (const game of Object.values(games)) for (const c of game.courses) gameOfFile[seo.paths.game(game.id, c)] = game;
function lastmodOf(file) {
  const html = generated[file] || read(file);
  const meta = (html.match(/<title>[\s\S]*?<\/title>/) || [''])[0] + (html.match(/<meta name="description"[^>]*>/) || [''])[0];
  const body = html.slice(html.indexOf('<body')).replace(/<script[\s\S]*?<\/script>/g, '');
  const game = gameOfFile[file];
  const extra = game ? [`js/games/${game.id}.game.js`, game.dataSource && `data/games/${game.dataSource}.json`].filter(Boolean).map(f => fs.existsSync(path.join(ROOT, f)) ? read(f) : '') : [];
  const hash = require('crypto').createHash('sha1').update([meta, body, ...extra].join('\u0000')).digest('hex').slice(0, 16);
  const prev = lastmodState[file];
  return { hash, date: prev && prev.hash === hash ? prev.date : today };
}
const sitemapFiles = ['index.html', 'contenido.html', ABOUT.p, ...GUIDES.map(g => g.p), ...listings.map(l => seo.fileOf(l.p)), ...[...expected].sort()];
const urlOfFile = f => SITE + f.replace(/(^|\/)index\.html$/, '$1');
const lastmods = Object.fromEntries(sitemapFiles.map(f => [f, lastmodOf(f)]));
write(LASTMOD, JSON.stringify(lastmods, null, 2) + '\n');
write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${sitemapFiles.map(f => `  <url><loc>${attr(urlOfFile(f))}</loc><lastmod>${lastmods[f].date}</lastmod></url>`).join('\n')}\n</urlset>\n`);

if (CHECK) {
  if (changed.length) { console.error(`✗ Desactualizado: ${changed.length} archivo(s). Ejecuta: npm run build\n  ` + changed.slice(0, 8).join('\n  ')); process.exit(1); }
  console.log('✓ Páginas y listas de scripts al día');
} else console.log(changed.length ? `Actualizados ${changed.length} archivo(s)` : 'Todo al día');
