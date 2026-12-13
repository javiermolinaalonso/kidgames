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
 *  - «Sobre ColeJuegos» (sobre.html) enlazada desde todas las páginas y una sola entidad de sitio en el JSON-LD
 *  - guías docentes (guias/*.html): actividad para el aula, aviso de revisión, enlazadas desde fichas, pie y «Sobre»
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
const guides = walk('guias');
const seen = { title: new Map(), description: new Map() };
const urlOf = rel => SITE + rel.replace(/index\.html$/, '');

for (const rel of [...pages, ...guides]) {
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
// área Programación (issue #80): sección propia, no área oficial; robot-monedas conserva su URL y sale de Matemáticas
{
  for (const c of ['infantil-5-anos', '1-primaria', '2-primaria', '3-primaria']) {
    const rel = `cursos/${c}/programacion/index.html`;
    if (!fs.existsSync(path.join(ROOT, rel))) { errors.push(`falta ${rel}`); continue; }
    const html = fs.readFileSync(path.join(ROOT, rel), 'utf8');
    if (!html.includes(`${c}/robot-monedas.html"`)) errors.push(`${rel}: no enlaza robot-monedas`);
    if (!html.includes('no un área del currículo oficial') || !/pensamiento computacional/.test(html) || !html.includes('educagob')) errors.push(`${rel}: falta la aclaración curricular con enlace a Educagob`);
    if (!fs.readFileSync(path.join(ROOT, 'sitemap.xml'), 'utf8').includes(`<loc>${urlOf(rel)}</loc>`)) errors.push(`sitemap: falta ${urlOf(rel)}`);
    const mat = path.join(ROOT, `cursos/${c}/matematicas/index.html`);
    if (fs.existsSync(mat) && fs.readFileSync(mat, 'utf8').includes('robot-monedas.html')) errors.push(`cursos/${c}/matematicas: no debe listar robot-monedas`);
    const ficha = fs.readFileSync(path.join(ROOT, `cursos/${c}/robot-monedas.html`), 'utf8');
    if (!ficha.includes('<dt>Área</dt><dd>Programación</dd>') || !ficha.includes('no un área del currículo oficial')) errors.push(`${c}/robot-monedas: ficha sin área Programación o sin aclaración`);
  }
  if (!/<h3><span aria-hidden="true">💻<\/span> Programación<\/h3>/.test(fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8'))) errors.push('portada: falta Programación en «Juegos educativos por área»');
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
  // CJ-11: pilotos de un solo curso (sílabas 1º, ortografía 4º); en los demás cursos, ficha general
  for (const [rel, re, areaDir] of [
    ['cursos/1-primaria/silabas.html', /<title>Juego para contar sílabas en 1º de Primaria \| ColeJuegos<\/title>/, 'cursos/1-primaria/lengua-castellana/index.html'],
    ['cursos/4-primaria/ortografia.html', /<title>Juego de ortografía para 4º de Primaria \| ColeJuegos<\/title>/, 'cursos/4-primaria/lengua-castellana/index.html']
  ]) {
    const html = fs.readFileSync(path.join(ROOT, rel), 'utf8');
    if (!re.test(html)) errors.push(`${rel}: título de búsqueda`);
    if (!/<p class="game-lead">[^<]*sin registro/.test(html)) errors.push(`${rel}: falta la entradilla`);
    const ex = (html.match(/<h3>Ejemplos de retos[\s\S]*?<\/section>/) || [''])[0];
    if ([...ex.matchAll(/<li>/g)].length < 3) errors.push(`${rel}: pocos ejemplos`);
    if (!fs.readFileSync(path.join(ROOT, areaDir), 'utf8').includes(rel.split('/').slice(1).join('/') + '">')) errors.push(`${areaDir}: no enlaza ${rel}`);
  }
  for (const rel of ['cursos/2-primaria/silabas.html', 'cursos/5-primaria/ortografia.html', 'cursos/6-primaria/ortografia.html']) {
    if (fs.readFileSync(path.join(ROOT, rel), 'utf8').includes('class="game-lead"')) errors.push(`${rel}: no debería tener textos de búsqueda`);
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
for (const rel of [...pages, ...guides]) if (!locs.includes(urlOf(rel))) errors.push(`sitemap: falta ${urlOf(rel)}`);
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
for (const rel of [...pages, ...guides, ...fs.readdirSync(ROOT).filter(f => f.endsWith('.html'))]) {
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

// «Sobre ColeJuegos» (issue CJ-06): página propia, enlazada desde todas, en el sitemap, y una sola entidad de sitio en el JSON-LD
{
  const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));
  const cfg = pkg.config || {};
  const rel = 'sobre.html', err = m => errors.push(`${rel}: ${m}`);
  const about = fs.existsSync(path.join(ROOT, rel)) ? fs.readFileSync(path.join(ROOT, rel), 'utf8') : '';
  if (!about) err('no existe');
  if ((about.match(/<link rel="canonical" href="([^"]*)"/) || [])[1] !== SITE + rel) err('canonical');
  if (!/<title>[^<]*ColeJuegos[^<]*<\/title>/.test(about)) err('título');
  if (((about.match(/<meta name="description" content="([^"]*)"/) || [])[1] || '').length < 50) err('descripción');
  if ((about.match(/<h1[\s>]/g) || []).length !== 1) err('debe tener exactamente un <h1>');
  if (/<meta name="robots"[^>]*noindex/.test(about)) err('no debe ser noindex');
  if (!locs.includes(SITE + rel)) err('falta en el sitemap');
  if (cfg.contact && !about.includes(`mailto:${cfg.contact}`)) err('falta el contacto');
  if (!/Última revisión del contenido: \d{1,2} de [a-z]+ de \d{4}\./.test(about)) err('falta la fecha de revisión');
  for (const t of ['localStorage', 'GoatCounter', 'GitHub Pages', 'Educagob']) if (!about.includes(t)) err(`no menciona ${t}`);
  // enlazada desde todas las páginas con pie: cursos/**, portada, catálogo y legales
  const linked = [...pages, ...guides, 'index.html', 'juegos.html', 'contenido.html', 'aviso-legal.html', 'privacidad.html', 'cookies.html'];
  for (const f of linked) {
    const h = fs.readFileSync(path.join(ROOT, f), 'utf8');
    if (!new RegExp(`<a href="(\\.\\./)*sobre\\.html">`).test(h)) errors.push(`${f}: no enlaza a sobre.html`);
  }
  // JSON-LD: el mismo WebSite y la misma Organization (nombre «ColeJuegos») en portada, fichas, cursos y «Sobre»
  const nodes = f => [...fs.readFileSync(path.join(ROOT, f), 'utf8').matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)]
    .flatMap(b => { const d = JSON.parse(b[1]); return d['@graph'] || [d]; });
  const key = n => JSON.stringify(Object.keys(n).sort().filter(k => !['description', 'audience'].includes(k)).map(k => [k, n[k]]));
  let ref = null;
  for (const f of ['index.html', rel, 'cursos/2-primaria/tablas.html', 'cursos/infantil-5-anos/index.html']) {
    const ns = nodes(f);
    const web = ns.filter(n => n['@type'] === 'WebSite'), org = ns.filter(n => n['@type'] === 'Organization');
    if (web.length !== 1 || org.length !== 1) { errors.push(`${f}: debe tener un WebSite y una Organization en el JSON-LD`); continue; }
    if (web[0]['@id'] !== SITE + '#website' || web[0].name !== 'ColeJuegos' || (web[0].publisher || {})['@id'] !== org[0]['@id']) errors.push(`${f}: WebSite sin @id, nombre o publisher`);
    if (org[0].name !== 'ColeJuegos' || org[0].url !== SITE) errors.push(`${f}: Organization sin nombre o URL`);
    if (org[0].email && org[0].email !== cfg.contact) errors.push(`${f}: email distinto del aviso legal`);
    if (org[0].founder && org[0].founder.name !== cfg.owner) errors.push(`${f}: titular distinto del aviso legal`);
    for (const k of ['sameAs', 'logo', 'award', 'review', 'aggregateRating']) if (ns.some(n => k in n)) errors.push(`${f}: el JSON-LD no debe llevar ${k}`);
    if (ns.some(n => n['@type'] === 'FAQPage')) errors.push(`${f}: sin FAQPage`);
    const sig = key(web[0]) + key(org[0]);
    if (ref && sig !== ref) errors.push(`${f}: la entidad del sitio no coincide con la de la portada`);
    ref = ref || sig;
    const res = ns.find(n => n['@type'] === 'LearningResource');
    if (res && ((res.publisher || {})['@id'] !== org[0]['@id'] || (res.isPartOf || {})['@id'] !== web[0]['@id'])) errors.push(`${f}: LearningResource sin publisher/isPartOf del sitio`);
  }
  const manifest = JSON.parse(fs.readFileSync(path.join(ROOT, 'manifest.webmanifest'), 'utf8'));
  if (manifest.name !== 'ColeJuegos') errors.push('manifest.webmanifest: name debe ser ColeJuegos');
  for (const f of ['index.html', rel]) if (!fs.readFileSync(path.join(ROOT, f), 'utf8').includes('<meta property="og:site_name" content="ColeJuegos">')) errors.push(`${f}: og:site_name`);
}

// guía docente de tablas (issue CJ-07): actividad para el aula, sin JavaScript, imprimible, con el aviso de
// revisión que sale de un solo campo (review en scripts/lib/guias.js) y enlazada desde fichas, pie y «Sobre»
{
  const rel = 'guias/tablas-3-4-primaria.html', err = m => errors.push(`${rel}: ${m}`);
  const { GUIDES, reviewNotice } = require('../scripts/lib/guias');
  const guide = GUIDES.find(g => g.p === rel);
  const html = guide && fs.existsSync(path.join(ROOT, rel)) ? fs.readFileSync(path.join(ROOT, rel), 'utf8') : '';
  if (!html) err('no existe');
  else {
    const title = (html.match(/<title>([^<]*)<\/title>/) || [])[1] || '';
    const h1 = (html.match(/<h1>([^<]*)<\/h1>/) || [])[1] || '';
    for (const [k, v] of [['title', title], ['h1', h1]]) {
      if (!/Actividad para el aula/.test(v)) err(`${k} sin «Actividad para el aula»`);
      if (/juego online/i.test(v)) err(`${k} no debe decir «juego online»`);
    }
    if (/<meta name="robots"[^>]*noindex/.test(html)) err('no debe ser noindex');
    // sin JavaScript: el contenido está en el HTML y la página no carga scripts propios
    const body = html.slice(html.indexOf('<body'));
    if (/<script[\s>]/.test(body)) err('no debe cargar scripts en el cuerpo');
    const order = ['1. Objetivo', '2. Nivel', '3. Material y tiempo', '4. Dinámica individual', '5. Juegos', '6. Adaptación', '7. Reflexión final'];
    const at = order.map(t => body.indexOf(`<h2>${t}`));
    if (at.some(i => i < 0) || at.some((i, k) => k && i < at[k - 1])) err('faltan apartados o no van en orden');
    if (!body.includes('Explica cómo has obtenido el producto')) err('falta la reflexión final');
    if (!body.includes('Memorizar no sustituye a construir las tablas') || !body.includes('criterios-evaluacion-segundo-ciclo.html')) err('falta el aviso de construir las tablas con enlace al 2.º ciclo');
    for (const c of ['3-primaria', '4-primaria']) if (!body.includes(`href="../cursos/${c}/tablas.html"`)) err(`no enlaza a la ficha de ${c}`);
    if (/pizarra digital/i.test(body)) err('sin dinámica de pizarra digital hasta que se pruebe');
    // aviso de revisión: visible y generado solo desde guide.review
    const notice = reviewNotice(guide.review);
    if (!html.includes(`<p class="${notice.cls}" role="note">${notice.text}</p>`)) err('falta el aviso de revisión generado desde review');
    if (guide.review.status !== 'revisada' && !html.includes('Propuesta pendiente de revisión docente')) err('falta «Propuesta pendiente de revisión docente»');
    if (guide.review.status !== 'revisada' && /Revisada por una docente/.test(html)) err('dice «Revisada» sin estarlo');
    if (!/Revisada por una docente de Primaria el 1 de enero de 2027\./.test(reviewNotice({ status: 'revisada', fecha: '1 de enero de 2027' }).text)) err('el texto de revisada no incluye la fecha');
    if (/testimoni|reseña|pilotaje|aval|certificad|alinead/i.test(body.replace(/<[^>]*>/g, ' '))) err('afirmaciones no sostenibles');
  }
  const css = fs.readFileSync(path.join(ROOT, 'css/colejuegos.css'), 'utf8');
  if (!/@media print\s*{[\s\S]*?\.page-guide \.site-footer/.test(css)) err('falta el CSS de impresión');
  for (const c of ['3-primaria', '4-primaria']) {
    const f = `cursos/${c}/tablas.html`, h = fs.readFileSync(path.join(ROOT, f), 'utf8');
    if (!/<h3>Actividad para el aula<\/h3>\s*<p><a href="\.\.\/\.\.\/guias\/tablas-3-4-primaria\.html">/.test(h)) errors.push(`${f}: falta «Actividad para el aula»`);
  }
  if (fs.readFileSync(path.join(ROOT, 'cursos/2-primaria/tablas.html'), 'utf8').includes('<h3>Actividad para el aula</h3>')) errors.push('tablas 2º: la guía es de 3º y 4º');
  if (!fs.readFileSync(path.join(ROOT, 'sobre.html'), 'utf8').includes(`<a href="${rel}">`)) errors.push('sobre.html: no enlaza a la guía');
  for (const f of [...pages, 'index.html', 'juegos.html', 'contenido.html', 'sobre.html']) {
    if (!new RegExp(`<nav class="site-teachers"[^>]*>[\\s\\S]*?<a href="(\\.\\./)*${rel.replace(/[./]/g, '\\$&')}">`).test(fs.readFileSync(path.join(ROOT, f), 'utf8'))) { errors.push(`${f}: falta «Para docentes» en el pie`); break; }
  }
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
