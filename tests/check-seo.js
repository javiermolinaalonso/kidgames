#!/usr/bin/env node
/**
 * Comprueba las páginas que indexan los buscadores (fichas de juego y páginas de curso):
 *  - título, descripción, canonical y un solo <h1> en el HTML (sin JavaScript)
 *  - JSON-LD que se puede leer
 *  - títulos y descripciones sin repetir entre páginas
 *  - ningún enlace interno roto
 *  - imagen para compartir (og:image) que existe
 *  - el sitemap lista todas y solo páginas que existen, con lastmod
 *  - la portada enlaza a todos los cursos y el catálogo a todas las fichas, en el HTML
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
  // currículo: el JSON-LD solo afirma lo que se ve en la ficha (mismo registro, js/data/curriculum.js)
  if (/alinead[oa]s?\b|aval|certificad/i.test(html.replace(/<script[\s\S]*?<\/script>/g, ''))) err('dice «alineado», «aval» o «certificado»');
  blocks.forEach(b => {
    let data; try { data = JSON.parse(b[1]); } catch (e) { return; }
    const res = (data['@graph'] || [data]).find(n => n['@type'] === 'LearningResource');
    if (!res) return;
    const visibleSource = (html.match(/<p class="ficha-source">Fuente: <a href="([^"]*)"/) || [])[1];
    for (const a of res.educationalAlignment || []) {
      if (a.alignmentType !== 'practices') err(`alignmentType ${a.alignmentType} (debe ser practices)`);
      const shown = String(a.targetDescription).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
      if (!html.includes(`</strong> ${shown}</li>`)) err(`JSON-LD cita ${a.targetName} y la ficha no lo muestra`);
      if (a.targetUrl && a.targetUrl !== visibleSource) err(`JSON-LD enlaza ${a.targetUrl} y la ficha ${visibleSource}`);
    }
  });
  // imagen para compartir: tiene que existir (la propia de la página o la general)
  const og = (html.match(/<meta property="og:image" content="([^"]*)"/) || [])[1] || '';
  if (!og.startsWith(SITE) || !fs.existsSync(path.join(ROOT, og.slice(SITE.length)))) err(`og:image ${og} no existe`);
  // enlaces internos (relativos) que no llevan a ningún archivo
  for (const [, href] of html.matchAll(/<a [^>]*href="([^"]+)"/g)) {
    if (/^(https?:|mailto:|#)/.test(href)) continue;
    const clean = href.split(/[?#]/)[0];
    let target = path.posix.normalize(path.posix.join(path.posix.dirname(rel), clean));
    if (clean === '' || clean.endsWith('/') || target === '.') target = path.posix.join(target === '.' ? '' : target, 'index.html');
    if (!fs.existsSync(path.join(ROOT, target))) err(`enlace roto ${href}`);
  }
}

// fichas piloto del currículo (issue CJ-03): ciclo y enlace correctos por curso
const ldOf = rel => {
  const html = fs.readFileSync(path.join(ROOT, rel), 'utf8');
  const graph = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].flatMap(b => JSON.parse(b[1])['@graph'] || []);
  return { html, res: graph.find(n => n['@type'] === 'LearningResource') || {} };
};
const PRIMER = /criterios-evaluacion-primer-ciclo\.html$/, SEGUNDO = /criterios-evaluacion-segundo-ciclo\.html$/;
{
  const { html, res } = ldOf('cursos/2-primaria/tablas.html');
  if ((res.educationalAlignment || []).length) errors.push('tablas 2º: no debe tener educationalAlignment (práctica complementaria)');
  if (PRIMER.test(html)) errors.push('tablas 2º: no debe citar el primer ciclo de Matemáticas');
  if (!html.includes('Práctica complementaria de multiplicación')) errors.push('tablas 2º: falta el aviso de práctica complementaria');
  for (const c of ['3-primaria', '4-primaria']) {
    const t = ldOf(`cursos/${c}/tablas.html`).html;
    if (!/Segundo ciclo/.test(t) || PRIMER.test(t)) errors.push(`tablas ${c}: debe ser de segundo ciclo`);
    if (/Construcción de las tablas/.test(t)) errors.push(`tablas ${c}: el juego no construye las tablas`);
  }
  for (const [c, re] of [['2-primaria', PRIMER], ['3-primaria', SEGUNDO]]) {
    const { res: r } = ldOf(`cursos/${c}/lectura.html`);
    const al = r.educationalAlignment || [];
    if (!al.length || !al.every(a => re.test(a.targetUrl))) errors.push(`lectura ${c}: alineación sin el ciclo correcto`);
  }
}
// fichas con textos de búsqueda (issue CJ-04): h1 con habilidad y curso, entradilla, ejemplos
// distintos por curso, bloque «En casa y en el aula», nivel anterior/siguiente y enlace desde el área
{
  const text = h => h.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
  for (const [game, skill, list] of [['tablas', 'Tablas de multiplicar', ['2-primaria', '3-primaria', '4-primaria']], ['lectura', 'Comprensión lectora', ['2-primaria', '3-primaria']]]) {
    const seenEx = new Map();
    list.forEach((c, i) => {
      const rel = `cursos/${c}/${game}.html`, html = fs.readFileSync(path.join(ROOT, rel), 'utf8');
      const n = c[0], err = m => errors.push(`${rel}: ${m}`);
      const h1 = text((html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/) || [])[1] || '');
      if (h1 !== `${skill} para ${n}º de Primaria`) err(`h1 «${h1}»`);
      if (!/<p class="game-lead">[^<]*sin registro/.test(html)) err('falta la entradilla');
      if (!html.includes('<h3>En casa y en el aula</h3>')) err('falta «En casa y en el aula»');
      const ex = (html.match(/<h3>Ejemplos de retos[\s\S]*?<\/section>/) || [''])[0];
      const items = [...ex.matchAll(/<li>([^<]*)<\/li>/g)].map(m => m[1]);
      if (items.length < 3) err('pocos ejemplos');
      items.forEach(it => { if (seenEx.has(it)) err(`ejemplo repetido con ${seenEx.get(it)}: ${it}`); else seenEx.set(it, rel); });
      if (i > 0 && !html.includes(`>Nivel anterior: ${list[i - 1][0]}º de Primaria</a>`)) err('falta «Nivel anterior»');
      if (i < list.length - 1 && !html.includes(`>Nivel siguiente: ${list[i + 1][0]}º de Primaria</a>`)) err('falta «Nivel siguiente»');
      const areaDir = game === 'tablas' ? 'matematicas' : 'lengua-castellana';
      const areaHtml = fs.readFileSync(path.join(ROOT, `cursos/${c}/${areaDir}/index.html`), 'utf8');
      if (!new RegExp(`<a href="[^"]*${c}/${game}\\.html">[^<]*${skill.toLowerCase()} para`, 'i').test(areaHtml)) err(`la página de ${areaDir} no la enlaza con ancla descriptiva`);
    });
  }
  if (!/Tablas de multiplicar para 3º de Primaria: juego online/.test(fs.readFileSync(path.join(ROOT, 'cursos/3-primaria/tablas.html'), 'utf8'))) errors.push('tablas 3º: título de búsqueda');
  if (!/<title>Juego de comprensión lectora para 2º de Primaria/.test(fs.readFileSync(path.join(ROOT, 'cursos/2-primaria/lectura.html'), 'utf8'))) errors.push('lectura 2º: título de búsqueda');
}
for (const f of ['index.html', 'juegos.html', 'contenido.html']) {
  if (/alinead[oa]s?\b/i.test(fs.readFileSync(path.join(ROOT, f), 'utf8'))) errors.push(`${f}: dice «alineado»`);
}

// sitemap: todas las páginas indexables y ninguna que no exista
const sitemap = fs.readFileSync(path.join(ROOT, 'sitemap.xml'), 'utf8');
const locs = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]);
for (const rel of pages) if (!locs.includes(urlOf(rel))) errors.push(`sitemap: falta ${urlOf(rel)}`);
// cada URL con su fecha de última modificación (AAAA-MM-DD)
const entries = [...sitemap.matchAll(/<url>([\s\S]*?)<\/url>/g)].map(m => m[1]);
entries.forEach(e => { if (!/<lastmod>\d{4}-\d{2}-\d{2}<\/lastmod>/.test(e)) errors.push(`sitemap: sin lastmod en ${(e.match(/<loc>([^<]+)/) || [])[1]}`); });

// portada y catálogo: los enlaces a cursos y fichas están en el HTML, sin depender de JavaScript
const home = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const catalogHtml = fs.readFileSync(path.join(ROOT, 'contenido.html'), 'utf8');
for (const rel of pages) {
  const href = rel.replace(/index\.html$/, '');
  const isCourse = /^cursos\/[^/]+\/$/.test(href);
  if (isCourse && !home.includes(`href="${href}"`)) errors.push(`index.html: falta el enlace a ${href}`);
  if (!isCourse && !href.endsWith('/') && !catalogHtml.includes(`href="${href}"`)) errors.push(`contenido.html: falta el enlace a ${href}`);
}

// portada navegable sin JavaScript (issue CJ-05): las 9 tarjetas de curso sin hidden, con encabezado por etapa
{
  const cards = [...home.matchAll(/<a class="course-card"[^>]*>/g)].map(m => m[0]);
  if (cards.length !== 9) errors.push(`index.html: ${cards.length} tarjetas de curso (deben ser 9)`);
  cards.filter(c => /\shidden\b/.test(c)).forEach(c => errors.push(`index.html: tarjeta de curso con hidden: ${(c.match(/href="([^"]*)"/) || [])[1]}`));
  for (const st of ['Infantil', 'Primaria']) if (!home.includes(`data-stage-heading="${st}"`)) errors.push(`index.html: falta el encabezado de ${st}`);
  if (!/<title>Juegos educativos online para Infantil y Primaria \| ColeJuegos<\/title>/.test(home)) errors.push('index.html: título');
}
// ningún enlace propio apunta a index.html (se usa ./ o la carpeta)
for (const rel of [...pages, ...fs.readdirSync(ROOT).filter(f => f.endsWith('.html'))]) {
  const html = fs.readFileSync(path.join(ROOT, rel), 'utf8');
  for (const [, href] of html.matchAll(/<a [^>]*href="([^"]*)"/g)) {
    if (/(^|\/)index\.html([?#]|$)/.test(href) || href === '') errors.push(`${rel}: enlace propio a «${href}» (usa ./)`);
  }
}
// Infantil 5 años: «Por dónde empezar» con 3 juegos que existen en el curso
{
  const inf5 = fs.readFileSync(path.join(ROOT, 'cursos/infantil-5-anos/index.html'), 'utf8');
  const block = (inf5.match(/<h2>Por dónde empezar<\/h2>[\s\S]*?<\/section>/) || [''])[0];
  const links = [...block.matchAll(/<li><a href="([^"]*)"/g)].map(m => m[1]);
  if (links.length !== 3) errors.push(`infantil-5-anos: «Por dónde empezar» con ${links.length} juegos (deben ser 3)`);
  links.forEach(h => { if (!/^\.\.\/\.\.\/cursos\/infantil-5-anos\/[a-z0-9-]+\.html$/.test(h) || !fs.existsSync(path.join(ROOT, h.replace(/^(\.\.\/)+/, '')))) errors.push(`infantil-5-anos: «Por dónde empezar» enlaza ${h}`); });
}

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
