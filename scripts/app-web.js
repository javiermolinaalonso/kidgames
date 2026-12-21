#!/usr/bin/env node
/**
 * Copia de la web para la app (issue #74): node scripts/app-web.js  (o, desde app/, npm run www)
 *  1. npm run build (salvo con --no-build).
 *  2. Monta app/www/ con lo mismo que publica .github/workflows/pages.yml (scripts/lib/deploy.js),
 *     menos lo que no aplica en la app: robots.txt, sitemap.xml, la clave de IndexNow y 404.html.
 *  3. Ajustes solo en la copia (la web no cambia):
 *     - fuera el script de estadísticas (GoatCounter);
 *     - enlaces internos absolutos (https://colejuegos.es/...) → relativos; canonical y Open Graph se quedan;
 *     - enlaces a carpetas ("cursos/3-primaria/", "./") → ".../index.html": el servidor local de
 *       Capacitor responde la portada a cualquier ruta sin extensión;
 *     - cada página carga js/app-native.js (app/web/app-native.js): puerta para adultos en los enlaces externos;
 *     - sin referencias al currículo oficial (LOMLOE, Educagob, BOE): scripts/lib/app-sanitize.js. Google Play
 *       las trata como «información gubernamental». Si queda alguna, el script para.
 */
const fs = require('fs'), path = require('path'), cp = require('child_process'), vm = require('vm');
const { ROOT } = require('./lib/manifest');
const { deployList, deployedFiles } = require('./lib/deploy');
const S = require('./lib/app-sanitize');

const WWW = path.join(ROOT, 'app', 'www');
const SITE = require(path.join(ROOT, 'package.json')).homepage.replace(/\/?$/, '/');
const SKIP = new Set(['robots.txt', 'sitemap.xml', '404.html']);
const NATIVE_JS = 'js/app-native.js';

/** Quita el bloque <script> de estadísticas (GoatCounter) */
const stripAnalytics = html => html.replace(/\s*<script>(?:(?!<\/script>)[\s\S])*?goatcounter(?:(?!<\/script>)[\s\S])*<\/script>/gi, '');

/** "cursos/3-primaria/" → "cursos/3-primaria/index.html", "./#cursos" → "index.html#cursos" */
function dirToIndex(href) {
  const m = href.match(/^([^?#]*)([?#].*)?$/);
  let p = m[1];
  const rest = m[2] || '';
  if (p === '' && rest) return href;                    // "#ancla" o "?q"
  if (p === '.' || p === './') p = '';
  else if (p === '..') p = '../';
  else if (!p.endsWith('/')) return href;
  return p + 'index.html' + rest;
}

/** Ajusta los enlaces de una página de la copia; rel = ruta de la página relativa a la raíz */
function rewriteLinks(html, rel) {
  const up = '../'.repeat(rel.split('/').length - 1);
  return html.replace(/<a\b[^>]*>/gi, tag => tag.replace(/\bhref="([^"]*)"/i, (all, href) => {
    if (href.startsWith(SITE)) href = up + href.slice(SITE.length);
    if (/^[a-z][a-z0-9+.-]*:/i.test(href) || href.startsWith('//')) return all;   // externo: lo controla app-native.js
    return `href="${dirToIndex(href) || up + 'index.html'}"`;
  }));
}

function transformHtml(html, rel) {
  const up = '../'.repeat(rel.split('/').length - 1);
  html = S.sanitizeHtml(rewriteLinks(stripAnalytics(html), rel));
  html = html.replace(/<\/head>/i, `  <style>${S.HIDE_CSS}</style>\n</head>`);
  return html.replace(/<\/body>/i, `  <script src="${up}${NATIVE_JS}" defer></script>\n</body>`);
}

/** Monta la copia en `out` (por defecto app/www); devuelve el número de archivos */
function mount(out = WWW) {
  const list = deployList();
  const files = deployedFiles(list).filter(f => !SKIP.has(f) && !list.extra.includes(f));
  fs.rmSync(out, { recursive: true, force: true });
  for (const rel of files) {
    const dest = path.join(out, rel);
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    if (rel.endsWith('.html')) fs.writeFileSync(dest, transformHtml(fs.readFileSync(path.join(ROOT, rel), 'utf8'), rel));
    else if (rel.endsWith('.js')) fs.writeFileSync(dest, S.sanitizeJs(fs.readFileSync(path.join(ROOT, rel), 'utf8'), rel));
    else if (rel.endsWith('.css')) fs.writeFileSync(dest, S.sanitizeCss(fs.readFileSync(path.join(ROOT, rel), 'utf8')));
    else fs.copyFileSync(path.join(ROOT, rel), dest);
  }
  fs.copyFileSync(path.join(ROOT, 'app', 'web', 'app-native.js'), path.join(out, NATIVE_JS));
  return files.length + 1;
}

/** Referencias al currículo oficial que queden en la copia: [{ file, line, text }] */
function officialRefs(out = WWW) {
  const found = [];
  const walk = dir => fs.readdirSync(dir, { withFileTypes: true }).forEach(e => {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) return walk(p);
    if (!/\.(html|js|css|json|txt|xml|webmanifest|md)$/.test(e.name)) return;
    const text = fs.readFileSync(p, 'utf8');
    S.findOfficialRefs(text).forEach(r => found.push({ file: path.relative(out, p), ...r }));
    // La limpieza no puede romper el JavaScript: cada archivo de la copia tiene que compilar.
    if (e.name.endsWith('.js')) {
      try { new vm.Script(text, { filename: p }); }
      catch (err) { if (!/import|export/.test(err.message)) found.push({ file: path.relative(out, p), line: 0, text: `JavaScript no válido: ${err.message}` }); }
    }
  });
  walk(out);
  return found;
}

function main() {
  if (!process.argv.includes('--no-build')) cp.execSync('npm run build', { cwd: ROOT, stdio: 'inherit' });
  const n = mount();
  const refs = officialRefs();
  if (refs.length) {
    console.error(`✗ app/www: ${refs.length} referencia(s) al currículo oficial:`);
    refs.slice(0, 40).forEach(r => console.error(`  ${r.file}:${r.line}  ${r.text.slice(0, 160)}`));
    process.exit(1);
  }
  console.log(`✓ app/www: ${n} archivos, sin referencias al currículo oficial`);
}

module.exports = { WWW, SITE, SKIP, mount, officialRefs, stripAnalytics, dirToIndex, rewriteLinks, transformHtml };
if (require.main === module) main();
