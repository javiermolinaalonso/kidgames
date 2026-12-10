#!/usr/bin/env node
/**
 * Avisa a los buscadores que usan IndexNow (Bing, Yandex, Seznam, Naver… y los que se nutren
 * de Bing, como DuckDuckGo) de las páginas que han cambiado en un despliegue.
 *   node scripts/indexnow.js <archivo>...   archivos cambiados (git diff --name-only)
 *   node scripts/indexnow.js --all          todas las del sitemap
 * La clave está en package.json (config.indexnow) y build.js publica <clave>.txt en la raíz.
 * No falla el despliegue si el servicio no responde.
 */
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');
const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));
const SITE = String(pkg.homepage || '').replace(/\/?$/, '/');
const KEY = (pkg.config || {}).indexnow;
if (!KEY) { console.log('IndexNow: sin config.indexnow, no se avisa.'); process.exit(0); }

const sitemap = fs.readFileSync(path.join(ROOT, 'sitemap.xml'), 'utf8');
const inSitemap = new Set([...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]));
const args = process.argv.slice(2);
const urls = args.includes('--all')
  ? [...inSitemap]
  : [...new Set(args.filter(f => f.endsWith('.html')).map(f => SITE + f.replace(/(^|\/)index\.html$/, '$1')))].filter(u => inSitemap.has(u));

if (!urls.length) { console.log('IndexNow: ninguna página del sitemap ha cambiado.'); process.exit(0); }

const host = new URL(SITE).host;
fetch('https://api.indexnow.org/indexnow', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json; charset=utf-8' },
  body: JSON.stringify({ host, key: KEY, keyLocation: `${SITE}${KEY}.txt`, urlList: urls.slice(0, 10000) })
})
  .then(r => console.log(`IndexNow: ${urls.length} URL(s) → HTTP ${r.status}`))
  .catch(e => console.log(`IndexNow: no se pudo avisar (${e.message})`));
