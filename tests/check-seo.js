#!/usr/bin/env node
/**
 * Comprueba las páginas que indexan los buscadores (fichas de juego y páginas de curso):
 *  - título, descripción, canonical y un solo <h1> en el HTML (sin JavaScript)
 *  - JSON-LD que se puede leer
 *  - títulos y descripciones sin repetir entre páginas
 *  - ningún enlace interno roto
 *  - el sitemap lista todas y solo páginas que existen
 */
const fs = require('fs'), path = require('path');
const { ROOT } = require('../scripts/lib/manifest');
const SITE = String(JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8')).homepage || '').replace(/\/?$/, '/');

const errors = [];
const walk = (dir, out = []) => {
  const abs = path.join(ROOT, dir);
  if (!fs.existsSync(abs)) return out;
  for (const f of fs.readdirSync(abs)) {
    const rel = `${dir}/${f}`;
    fs.statSync(path.join(ROOT, rel)).isDirectory() ? walk(rel, out) : f.endsWith('.html') && out.push(rel);
  }
  return out;
};
const pages = walk('cursos');
const seen = { title: new Map(), description: new Map() };
const urlOf = rel => SITE + rel.replace(/index\.html$/, '');

for (const rel of pages) {
  const html = fs.readFileSync(path.join(ROOT, rel), 'utf8');
  const err = m => errors.push(`${rel}: ${m}`);
  const title = (html.match(/<title>([^<]*)<\/title>/) || [])[1];
  const desc = (html.match(/<meta name="description" content="([^"]*)"/) || [])[1];
  const canonical = (html.match(/<link rel="canonical" href="([^"]*)"/) || [])[1];
  if (!title) err('sin <title>');
  if (!desc || desc.length < 50) err('descripción ausente o muy corta');
  if (canonical !== urlOf(rel)) err(`canonical ${canonical} ≠ ${urlOf(rel)}`);
  if ((html.match(/<h1[\s>]/g) || []).length !== 1) err('debe tener exactamente un <h1>');
  for (const [k, v] of [['title', title], ['description', desc]]) {
    if (!v) continue;
    if (seen[k].has(v)) err(`${k} repetido con ${seen[k].get(v)}`);
    else seen[k].set(v, rel);
  }
  const blocks = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
  if (!blocks.length) err('sin JSON-LD');
  blocks.forEach(b => { try { JSON.parse(b[1]); } catch (e) { err(`JSON-LD inválido: ${e.message}`); } });
  // enlaces internos (relativos) que no llevan a ningún archivo
  for (const [, href] of html.matchAll(/<a [^>]*href="([^"]+)"/g)) {
    if (/^(https?:|mailto:|#)/.test(href)) continue;
    const clean = href.split(/[?#]/)[0];
    let target = path.posix.normalize(path.posix.join(path.posix.dirname(rel), clean));
    if (clean === '' || clean.endsWith('/') || target === '.') target = path.posix.join(target === '.' ? '' : target, 'index.html');
    if (!fs.existsSync(path.join(ROOT, target))) err(`enlace roto ${href}`);
  }
}

// sitemap: todas las páginas indexables y ninguna que no exista
const sitemap = fs.readFileSync(path.join(ROOT, 'sitemap.xml'), 'utf8');
const locs = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]);
for (const rel of pages) if (!locs.includes(urlOf(rel))) errors.push(`sitemap: falta ${urlOf(rel)}`);
for (const loc of locs) {
  const rel = loc.slice(SITE.length);
  const file = rel === '' || rel.endsWith('/') ? rel + 'index.html' : rel;
  if (!fs.existsSync(path.join(ROOT, file))) errors.push(`sitemap: ${loc} no existe`);
}

if (errors.length) {
  console.log(`✗ ${errors.length} problema(s) de SEO`);
  errors.slice(0, 30).forEach(e => console.log('    - ' + e));
  process.exit(1);
}
console.log(`✓ ${pages.length} páginas indexables (título, descripción, canonical, h1, JSON-LD, enlaces) y sitemap al día`);
