// Copia de la app sin referencias al currículo oficial (LOMLOE, Educagob, BOE, Ministerio).
// Google Play rechazó la app por la política de afirmaciones engañosas: trata las fichas
// curriculares como «información gubernamental». La web no cambia; solo la copia de app/www.
//
// sanitizeHtml / sanitizeJs / sanitizeCss transforman cada archivo; findOfficialRefs encuentra
// lo que quede (scripts/app-web.js para si hay algo, y tests/check-app.js lo comprueba).

/** Lo que no puede aparecer en la app. «curriculum» en inglés (nombres de código y clases) sí. */
const FORBIDDEN = /lomloe|educagob|educacionfpydeportes|boe\.es|\bBOE\b|ministerio|real decreto|curr[ií]cul[oa]r?\b|curr[ií]culos|curriculares/i;

const DISCLAIMER = '<p class="footer-note footer-disclaimer"><strong>Aviso:</strong> ColeJuegos es un proyecto independiente y sin ánimo de lucro. No es una app oficial y no representa a ninguna entidad pública.</p>';

/** Quita cada <tag> sin otro <tag> dentro (el más interno) cuyo HTML cumpla `test` */
function dropElements(html, tag, test) {
  const re = new RegExp(`<${tag}\\b[^>]*>(?:(?!<${tag}\\b)[\\s\\S])*?</${tag}>`, 'gi');
  return html.replace(re, m => (test(m) ? '' : m));
}

/** Frases sueltas sobre el currículo en textos de la web, de las más largas a las más cortas */
const PHRASES = [
  // Pie de página
  [/\s*Referencia curricular:\s*<a\b[^>]*>Educagob<\/a>\.?/gi, ''],
  [/\s*Referencia oficial:\s*<a\b[^>]*>Educagob<\/a>\.?/gi, ''],
  [/<a\b[^>]*educagob[^>]*>[^<]*<\/a>\.?\s*(Imágenes:)/gi, '$1'],
  [/<p class="footer-note footer-disclaimer">[\s\S]*?<\/p>/gi, DISCLAIMER],
  // Portada y catálogo
  [/\s*<span class="hero-kicker">(?:(?!<\/span>\s*<)[\s\S])*?currículo LOMLOE<\/span>/gi, ''],
  [/\s*·\s*Currículo LOMLOE\s*·\s*/gi, ' · '],
  // Descripciones y entradillas generadas (scripts/lib/seo.js)
  [/\.?\s*Basados en el currículo LOMLOE, sin registro ni anuncios\./gi, '. Sin registro ni anuncios.'],
  [/\s*Pensamiento computacional del currículo LOMLOE, gratis y online\./gi, ' Gratis y online.'],
  [/\s*Gratis, online y basados en el currículo LOMLOE\./gi, ' Gratis y online.'],
  [/,?\s*basad[oa]s en el currículo LOMLOE/gi, ''],
  [/\s*y basados en el currículo LOMLOE/gi, '']
];

function sanitizeHtml(html) {
  // Datos estructurados para buscadores: llevan las alineaciones curriculares y en la app no hacen falta.
  html = html.replace(/\s*<script type="application\/ld\+json">[\s\S]*?<\/script>/gi, '');
  for (const [re, to] of PHRASES) html = html.replace(re, to);
  // Secciones, párrafos y elementos de lista que hablan del currículo oficial.
  for (const tag of ['section', 'aside', 'div']) {
    html = dropElements(html, tag, s => /<h[2-4][^>]*>[^<]*(curr[ií]cul|LOMLOE)/i.test(s));
  }
  for (const tag of ['p', 'li', 'h2', 'h3', 'h4', 'span', 'a']) html = dropElements(html, tag, s => FORBIDDEN.test(s));
  // Botones ⓘ «ficha curricular»: la ficha no existe en la app.
  html = html.replace(/<button\b[^>]*data-open-curriculum[^>]*>[\s\S]*?<\/button>/gi, '');
  // Atributos (description, og:description, title, aria-label…) con frases sobre el currículo.
  html = html.replace(/(content|title|aria-label|alt)="([^"]*)"/gi, (all, attr, v) =>
    FORBIDDEN.test(v) ? `${attr}="${cleanSentences(v)}"` : all);
  return html;
}

/** Quita de un texto plano las frases que mencionan el currículo */
function cleanSentences(text) {
  return text.split(/(?<=[.:!?])\s+/).filter(s => !FORBIDDEN.test(s)).join(' ').trim();
}

/** `key: { ... }` → `key: {}` (con llaves y cadenas anidadas) */
function emptyObjectProp(src, key) {
  const re = new RegExp(`(\\b${key}\\s*:\\s*)\\{`, 'g');
  let out = '', pos = 0, m;
  while ((m = re.exec(src))) {
    let i = m.index + m[0].length, depth = 1, quote = null;
    for (; i < src.length && depth; i++) {
      const ch = src[i];
      if (quote) { if (ch === '\\') i++; else if (ch === quote) quote = null; }
      else if (ch === '"' || ch === "'" || ch === '`') quote = ch;
      else if (ch === '{') depth++;
      else if (ch === '}') depth--;
    }
    out += src.slice(pos, m.index) + m[1] + '{}';
    pos = i;
    re.lastIndex = i;
  }
  return out + src.slice(pos);
}

/** Textos del JavaScript que hablan del currículo, con su sustituto */
const JS_TEXTS = [
  [/\s*<p class="curriculum-source">Referencia oficial:[^\n]*?<\/p>/g, ''],
  [/Ver ficha curricular de /g, 'Ver ficha de '],
  [/ficha curricular/gi, 'ficha'],
  [/(note:\s*')Programación es una sección de ColeJuegos, no un área del currículo oficial\.[^']*'/g, "$1Programación es una sección de ColeJuegos dedicada al pensamiento computacional.'"],
  [/(COMPLEMENTARY_NOTE\s*=\s*)'[^']*'/g, "$1''"]
];

/** Índice justo después de la llave que cierra el bloque que abre en `open` (salta cadenas y comentarios) */
function blockEnd(src, open) {
  let depth = 0;
  for (let i = open; i < src.length; i++) {
    const ch = src[i];
    if (ch === '"' || ch === "'" || ch === '`') {
      for (i++; i < src.length && src[i] !== ch; i++) {
        if (src[i] === '\\') i++;
        else if (ch === '`' && src[i] === '$' && src[i + 1] === '{') i = blockEnd(src, i + 1) - 1;
      }
    } else if (ch === '/' && src[i + 1] === '/') i = src.indexOf('\n', i);
    else if (ch === '/' && src[i + 1] === '*') i = src.indexOf('*/', i) + 1;
    else if (ch === '{') depth++;
    else if (ch === '}' && --depth === 0) return i + 1;
  }
  return src.length;
}

/** Código fuente de `function name(...) { ... }` */
function functionSource(src, name) {
  const start = src.indexOf(`function ${name}(`);
  if (start < 0) throw new Error(`no se encuentra function ${name}`);
  return src.slice(start, blockEnd(src, src.indexOf('{', start)));
}

/** En la app, Curriculum solo da los textos de la pantalla de inicio (pageCopy): nada de fichas ni alineaciones */
function appCurriculum(src) {
  return `/* ColeJuegos · textos de la pantalla de inicio de cada juego (copia de la app). */
const Curriculum = (() => {
  ${functionSource(src, 'pageCopy')}
  return { pageCopy, curriculumFor: () => null, alignments: () => [], forCourse: list => list, COMPLEMENTARY_NOTE: '' };
})();

if (typeof module !== 'undefined' && module.exports) module.exports = Curriculum;
`;
}

function sanitizeJs(src, rel) {
  if (/(^|\/)js\/data\/curriculum\.js$/.test(rel)) return appCurriculum(src);
  // La ficha en ventana no existe en la app: openCurriculum no hace nada.
  if (/(^|\/)js\/core\.js$/.test(rel)) {
    const f = functionSource(src, 'openCurriculum');
    src = src.replace(f, 'function openCurriculum() {}');
  }
  // Comentarios de bloque y de línea que hablan del currículo (las cabeceras de los archivos).
  src = src.replace(/\/\*[\s\S]*?\*\//g, c => (FORBIDDEN.test(c) ? '' : c));
  src = src.replace(/^[ \t]*\/\/.*$/gm, c => (FORBIDDEN.test(c) ? '' : c));
  if (/\.game\.js$/.test(rel)) src = emptyObjectProp(src, 'curriculum');
  // Textos concretos (una sustitución por caso; findOfficialRefs avisa si aparece uno nuevo).
  for (const [re, to] of JS_TEXTS) src = src.replace(re, to);
  return src;
}

function sanitizeCss(src) {
  return src.replace(/\/\*[\s\S]*?\*\//g, c => (FORBIDDEN.test(c) ? '' : c));
}

/** Botones de ficha ocultos en la app (los que pinta JavaScript al vuelo) */
const HIDE_CSS = '[data-open-curriculum]{display:none!important}';

/** Líneas con referencias prohibidas en un texto: [{ line, text }] */
function findOfficialRefs(text) {
  return text.split('\n').map((t, i) => ({ line: i + 1, text: t.trim() })).filter(l => FORBIDDEN.test(l.text));
}

module.exports = { blockEnd, functionSource, appCurriculum, FORBIDDEN, DISCLAIMER, HIDE_CSS, sanitizeHtml, sanitizeJs, sanitizeCss, cleanSentences, emptyObjectProp, findOfficialRefs };
