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

// --- páginas raíz: reemplaza el bloque de <script src> existente
for (const [file, scripts] of Object.entries(pages)) {
  let html = read(file);
  const styleBlock = `  <!-- build:styles -->\n${CSS.map(c => cssTag(c, '')).join('\n')}\n  <!-- /build:styles -->`;
  if (html.includes('<!-- build:styles -->')) html = html.replace(/ {2}<!-- build:styles -->[\s\S]*?<!-- \/build:styles -->/, styleBlock);
  else html = html.replace(/ {2}<link rel="stylesheet" href="css\/styles\.css">/, styleBlock);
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

if (CHECK) {
  if (changed.length) { console.error(`✗ Desactualizado: ${changed.length} archivo(s). Ejecuta: npm run build\n  ` + changed.slice(0, 8).join('\n  ')); process.exit(1); }
  console.log('✓ Páginas y listas de scripts al día');
} else console.log(changed.length ? `Actualizados ${changed.length} archivo(s)` : 'Todo al día');
