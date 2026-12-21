#!/usr/bin/env node
/**
 * Copia de la web para la app Android (issue #74): monta app/www (scripts/app-web.js, sin build)
 * en una carpeta temporal y comprueba que
 *  - no hay estadísticas (GoatCounter) y cada página carga js/app-native.js;
 *  - no se copian robots.txt, sitemap.xml ni la clave de IndexNow;
 *  - está todo lo que se publica (scripts/lib/deploy.js, lo mismo que comprueba check-deploy) y cada
 *    URL del sitemap tiene su página;
 *  - todos los href/src locales de las páginas existen en la copia, sin enlaces a carpetas (el
 *    servidor de Capacitor respondería la portada) y sin enlaces absolutos a la web pública,
 *    salvo canonical y Open Graph.
 */
const fs = require('fs'), path = require('path'), os = require('os');
const { ROOT } = require('../scripts/lib/manifest');
const { deployList, deployedFiles } = require('../scripts/lib/deploy');
const appWeb = require('../scripts/app-web');

const errors = [];

// Limpieza del currículo oficial (scripts/lib/app-sanitize.js): casos sueltos
{
  const S = require('../scripts/lib/app-sanitize');
  const check = (cond, msg) => { if (!cond) errors.push(`app-sanitize: ${msg}`); };
  const game = "const G = { id: 'x', curriculum: { area: 'Mates', competencias: [{ code: 'CE1', text: 'a } b { c' }], source: 'https://educagob.educacionfpydeportes.gob.es/' }, rounds: [] };";
  const clean = S.sanitizeJs(game, 'js/games/x.game.js');
  check(clean === "const G = { id: 'x', curriculum: {}, rounds: [] };", `curriculum no se vacía bien: ${clean}`);
  const page = '<main><section>\n<h3>Cómo se juega</h3><p>Pulsa.</p></section><section>\n<h3>Qué se practica según el currículo LOMLOE</h3><ul><li>CE2.</li></ul></section></main>';
  check(S.sanitizeHtml(page) === '<main><section>\n<h3>Cómo se juega</h3><p>Pulsa.</p></section></main>', 'la sección de la ficha curricular sigue en la página');
  check(!S.FORBIDDEN.test(S.sanitizeHtml('<meta name="description" content="10 juegos para 3º. Basados en el currículo LOMLOE, sin registro ni anuncios.">')), 'la descripción sigue citando la LOMLOE');
  const Cur = new Function(`${S.appCurriculum(fs.readFileSync(path.join(ROOT, 'js/data/curriculum.js'), 'utf8'))}; return Curriculum;`)();
  const copy = Cur.pageCopy({ courses: ['p3'], duration: '5 min', seo: { title: 'Juego en {curso}' } }, { id: 'p3', name: '3º' });
  check(copy && copy.title === 'Juego en 3º', 'pageCopy no funciona en la copia de la app');
  check(Cur.curriculumFor() === null && Cur.alignments().length === 0, 'la copia de la app no debe tener fichas ni alineaciones');
}
const www = fs.mkdtempSync(path.join(os.tmpdir(), 'colejuegos-www-'));
try {
  appWeb.mount(www);
  const has = rel => fs.existsSync(path.join(www, rel));
  const list = deployList();

  for (const f of ['robots.txt', 'sitemap.xml', ...list.extra]) if (has(f)) errors.push(`no debería copiarse: ${f}`);
  for (const f of deployedFiles(list)) if (!appWeb.SKIP.has(f) && !list.extra.includes(f) && !has(f)) errors.push(`falta: ${f}`);
  const sitemap = fs.readFileSync(path.join(ROOT, 'sitemap.xml'), 'utf8');
  for (const [, loc] of sitemap.matchAll(/<loc>https?:\/\/[^/]+\/([^<]*)<\/loc>/g)) {
    const rel = loc === '' || loc.endsWith('/') ? loc + 'index.html' : loc;
    if (!has(rel)) errors.push(`sitemap: /${loc} no está en la copia`);
  }

  const pages = [];
  const walk = dir => fs.readdirSync(path.join(www, dir)).forEach(f => {
    const rel = dir ? `${dir}/${f}` : f;
    fs.statSync(path.join(www, rel)).isDirectory() ? walk(rel) : pages.push(rel);
  });
  walk('');
  for (const rel of pages) {
    const text = fs.readFileSync(path.join(www, rel), 'utf8');
    if (/goatcounter\.com\/count|cjTrack\(location/i.test(text)) errors.push(`${rel}: tiene estadísticas (GoatCounter)`);
    if (!rel.endsWith('.html')) continue;
    if (!/<script src="(\.\.\/)*js\/app-native\.js" defer><\/script>/.test(text)) errors.push(`${rel}: no carga js/app-native.js`);
    for (const m of text.matchAll(/<(a|link|script|img|source)\b[^>]*?\b(href|src)="([^"]*)"[^>]*>/gi)) {
      const [tag, name, , url] = m;
      if (/rel="canonical"/.test(tag)) continue;
      if (url.startsWith(appWeb.SITE)) { errors.push(`${rel}: enlace absoluto a la web: ${url}`); continue; }
      if (/^([a-z][a-z0-9+.-]*:|\/\/|#)/i.test(url) || url === '') continue;
      const target = url.split(/[?#]/)[0];
      if (target.endsWith('/') || target === '.' || target === '..') { errors.push(`${rel}: <${name}> a una carpeta: ${url}`); continue; }
      const file = path.posix.normalize(path.posix.join(path.posix.dirname(rel), decodeURIComponent(target)));
      if (!has(file)) errors.push(`${rel}: <${name}> a un archivo que no está en la copia: ${url}`);
    }
  }
  if (!pages.includes('js/app-native.js')) errors.push('falta js/app-native.js');
  // Google Play rechaza la app si cita el currículo oficial (información gubernamental): ni LOMLOE, ni Educagob, ni BOE.
  for (const r of appWeb.officialRefs(www)) errors.push(`${r.file}:${r.line}: ${r.text.slice(0, 120)}`);
  var count = pages.length;
} finally {
  fs.rmSync(www, { recursive: true, force: true });
}

if (errors.length) { console.log([...new Set(errors)].slice(0, 30).map(e => '  ' + e).join('\n')); process.exit(1); }
console.log(`✓ copia de la app: ${count} archivos, sin estadísticas, enlaces rotos ni referencias al currículo oficial`);
