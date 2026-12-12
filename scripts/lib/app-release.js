// Diferencias entre la última versión publicada de la app Android y la web, y subida de versión (issue #76).
// Lo usan scripts/app-diff.js, scripts/app-release.js y tests/check-app-release.js.
// Las funciones de cálculo son puras (reciben listas de archivos y una función para leer su contenido);
// las de git van aparte, al final.
const cp = require('child_process'), path = require('path');
const { isDeployed, deployList } = require('./deploy');

const TAG_PREFIX = 'android-v';
const GRADLE = 'app/android/app/build.gradle';
const APP_PKG = 'app/package.json';
const NOTES_DIR = 'app/release-notes';
const AAB = 'app/android/app/build/outputs/bundle/release/app-release.aab';
const NOTES_MAX = 500;
const PUBLISH_DAYS = 30;

// Lo que no llega a la app aunque se publique en la web: la misma lista de exclusiones de scripts/app-web.js.
const { SKIP: APP_SKIP } = require('../app-web');

/** Archivos de la app que no salen de la web: copia nativa y lo que monta app/www */
const APP_OWN = [/^app\/web\//, /^scripts\/app-web\.js$/, /^app\/capacitor\.config\.json$/, /^app\/android\/app\/src\//];

/** ¿Llega este archivo (ruta relativa a la raíz) a la app? */
function reachesApp(rel, list = deployList()) {
  if (APP_OWN.some(re => re.test(rel))) return true;
  return isDeployed(rel, list) && !APP_SKIP.has(rel) && !list.extra.includes(rel);
}

/** Categoría de un cambio común */
function commonCategory(rel) {
  if (/^js\/engines\//.test(rel)) return 'motores';
  if (/^js\//.test(rel)) return 'js';
  if (/^css\//.test(rel)) return 'css';
  if (/^img\//.test(rel)) return 'img';
  if (/^data\//.test(rel)) return 'datos';
  if (/^(app|scripts)\//.test(rel)) return 'app';
  return 'páginas';
}

const GAME_RE = /^js\/games\/([^/]+)\.game\.js$/;
const DATA_RE = /^data\/games\/([^/]+)\.json$/;

/** { id, title, dataSource } de un .game.js */
function gameMeta(src) {
  const field = k => { const m = src.match(new RegExp(`^\\s*${k}:\\s*(['"])((?:\\\\.|(?!\\1).)*)\\1`, 'm')); return m ? m[2].replace(/\\(.)/g, '$1') : null; };
  return { id: field('id'), title: field('title'), dataSource: field('dataSource') };
}

/** Nº de elementos de un archivo de datos: rounds, o la lista más larga del primer o segundo nivel */
function countItems(json) {
  let d;
  try { d = typeof json === 'string' ? JSON.parse(json) : json; } catch { return null; }
  if (!d || typeof d !== 'object') return null;
  if (Array.isArray(d.rounds)) return d.rounds.length;
  let best = null;
  const look = o => Object.entries(o || {}).forEach(([k, v]) => {
    if (Array.isArray(v) && k !== 'bins' && (best === null || v.length > best)) best = v.length;
  });
  look(d);
  if (best === null) Object.values(d).forEach(v => v && typeof v === 'object' && !Array.isArray(v) && look(v));
  return best;
}

/**
 * Informe de diferencias.
 *  changes: [{ status: 'A'|'M'|'D', path }] entre la etiqueta y HEAD (sin renombres: un renombre es D + A).
 *  read(side, path): contenido del archivo en 'before' (etiqueta) o 'after' (HEAD), o null.
 *  tag: etiqueta de la última versión o null (primera versión: changes = todo lo actual con status 'A').
 *  list: lista de lo que se publica (deployList), para tests.
 */
function buildReport({ changes, read, tag = null, version = null, days = null, list = deployList() }) {
  const relevant = changes.filter(c => reachesApp(c.path, list));
  const ignored = changes.length - relevant.length;
  const meta = (side, rel) => { const s = read(side, rel); return s == null ? null : gameMeta(s); };

  const added = [], removed = [], changed = new Map(), common = {};
  const touch = (id, title) => { if (!changed.has(id)) changed.set(id, { id, title, logic: false, data: [] }); return changed.get(id); };

  for (const c of relevant) {
    const g = c.path.match(GAME_RE);
    if (g) {
      if (c.status === 'A') { const m = meta('after', c.path) || {}; added.push({ id: m.id || g[1], title: m.title || g[1] }); }
      else if (c.status === 'D') { const m = meta('before', c.path) || {}; removed.push({ id: m.id || g[1], title: m.title || g[1] }); }
      else { const m = meta('after', c.path) || {}; touch(m.id || g[1], m.title || g[1]).logic = true; }
    }
  }

  // Juegos que usan cada archivo de datos (en HEAD y en la etiqueta)
  const users = new Map();
  const addUser = (src, m) => { if (!src) return; if (!users.has(src)) users.set(src, []); if (!users.get(src).some(u => u.id === m.id)) users.get(src).push(m); };
  for (const side of ['after', 'before']) {
    for (const rel of (read(side, 'js/games/') || '').split('\n').filter(f => GAME_RE.test(f))) {
      const m = meta(side, rel);
      if (m && m.id) addUser(m.dataSource, m);
    }
  }
  const isNew = id => added.some(a => a.id === id), isGone = id => removed.some(r => r.id === id);

  for (const c of relevant) {
    if (GAME_RE.test(c.path)) continue;
    const d = c.path.match(DATA_RE);
    const games = d ? (users.get(d[1]) || []).filter(u => !isNew(u.id) && !isGone(u.id)) : [];
    if (d && (users.get(d[1]) || []).length) {
      const entry = { file: c.path, before: c.status === 'A' ? null : countItems(read('before', c.path)), after: c.status === 'D' ? null : countItems(read('after', c.path)) };
      games.forEach(u => touch(u.id, u.title).data.push(entry));
      continue;
    }
    const cat = commonCategory(c.path);
    (common[cat] = common[cat] || []).push(c.path);
  }

  const report = {
    tag, version, days, firstVersion: !tag,
    added: added.sort((a, b) => a.title.localeCompare(b.title, 'es')),
    removed: removed.sort((a, b) => a.title.localeCompare(b.title, 'es')),
    changed: [...changed.values()].sort((a, b) => a.title.localeCompare(b.title, 'es')),
    common, relevant: relevant.length, ignored
  };
  report.recommendation = recommend(report);
  return report;
}

/**
 * Criterio: «publicar» si es la primera versión, hay al menos un juego nuevo o retirado, cambia un motor
 * o han pasado más de PUBLISH_DAYS días desde la etiqueta con algún cambio que llega a la app.
 */
function recommend(r) {
  if (r.firstVersion) return { publish: true, text: 'publicar: aún no hay ninguna versión publicada' };
  if (r.added.length) return { publish: true, text: `publicar: ${r.added.length} juego(s) nuevo(s)` };
  if (r.removed.length) return { publish: true, text: `publicar: ${r.removed.length} juego(s) retirado(s)` };
  if ((r.common.motores || []).length) return { publish: true, text: 'publicar: hay cambios en los motores' };
  if (r.relevant && r.days != null && r.days > PUBLISH_DAYS) return { publish: true, text: `publicar: ${r.days} días desde la última versión y hay cambios` };
  if (r.relevant) return { publish: false, text: 'sin cambios relevantes: se puede esperar a acumular más' };
  return { publish: false, text: 'sin cambios relevantes: la app está al día con la web' };
}

/** Texto del informe para la terminal */
function formatReport(r) {
  const out = [];
  const v = r.version ? `versionCode ${r.version.code}, versionName ${r.version.name}` : 'versión desconocida';
  if (r.firstVersion) out.push(`Aún no se ha publicado ninguna versión (no hay etiquetas ${TAG_PREFIX}*). Contenido actual como primera versión.`);
  else out.push(`Desde ${r.tag}${r.days != null ? ` (hace ${r.days} días)` : ''} hasta HEAD.`);
  out.push(`Versión actual: ${v}.`, '');
  const games = (title, list) => { if (list.length) out.push(`${title} (${list.length}):`, ...list.map(g => `  + ${g.id} — ${g.title}`), ''); };
  games(r.firstVersion ? 'Juegos' : 'Juegos nuevos', r.added);
  games('Juegos retirados', r.removed);
  if (r.changed.length) {
    out.push(`Juegos con cambios (${r.changed.length}):`);
    for (const g of r.changed) {
      const parts = [];
      for (const d of g.data) parts.push(`datos ${d.before ?? '–'} → ${d.after ?? '–'}`);
      if (g.logic) parts.push('lógica');
      out.push(`  ~ ${g.id} — ${g.title}: ${parts.join(', ')}`);
    }
    out.push('');
  }
  const cats = Object.keys(r.common);
  if (cats.length && !r.firstVersion) {
    out.push('Cambios comunes:');
    for (const c of cats) {
      const files = r.common[c];
      out.push(`  ${c} (${files.length}): ${files.slice(0, 6).join(', ')}${files.length > 6 ? `, y ${files.length - 6} más` : ''}`);
    }
    out.push('');
  }
  if (!r.firstVersion && !r.relevant) out.push('Ningún cambio llega a la app.', '');
  if (r.ignored) out.push(`(${r.ignored} archivo(s) ${r.firstVersion ? 'del repositorio' : 'cambiados'} que no llegan a la app: tests, docs, sitemap...)`, '');
  out.push(`Recomendación: ${r.recommendation.text}.`);
  return out.join('\n');
}

/** Lista "A, B y C" que cabe en `max` caracteres; si no caben todos, "A, B y N más" */
function joinFit(names, max) {
  for (let n = names.length; n > 0; n--) {
    const shown = names.slice(0, n), rest = names.length - n;
    const s = rest ? `${shown.join(', ')} y ${rest} más` : shown.length > 1 ? `${shown.slice(0, -1).join(', ')} y ${shown[shown.length - 1]}` : shown[0];
    if (s.length <= max) return s;
  }
  return `${names.length} juegos`;
}

/** Notas de la versión para Play Console: <es-ES>…</es-ES>, todo en ≤ NOTES_MAX caracteres */
function releaseNotes(r, max = NOTES_MAX) {
  const open = '<es-ES>\n', close = '\n</es-ES>';
  const budget = max - open.length - close.length;
  const lines = [];
  const left = () => budget - lines.join('\n').length - (lines.length ? 1 : 0);
  const add = (label, names) => {
    if (!names.length) return;
    const room = left() - label.length - 1;
    if (room > 10) lines.push(`${label}${joinFit(names, room)}.`);
  };
  if (r.firstVersion) {
    lines.push(`Primera versión de ColeJuegos: ${r.added.length} juegos educativos para Infantil y Primaria que funcionan sin conexión.`);
  } else {
    add('Nuevos juegos: ', r.added.map(g => g.title));
    add('Mejoras en ', r.changed.map(g => g.title));
    if (r.removed.length) add('Retirados: ', r.removed.map(g => g.title));
    const general = Object.keys(r.common).length && 'Mejoras generales y correcciones.';
    if (general && left() >= general.length) lines.push(general);
    if (!lines.length) lines.push('Correcciones y mejoras.');
  }
  let text = lines.join('\n');
  if (text.length > budget) text = text.slice(0, budget - 1) + '…';
  return open + text + close;
}

// ---------- Versión ----------

/** "1.0" → patch "1.0.1", minor "1.1.0", major "2.0.0" */
function bumpVersion(name, kind) {
  const [maj = 0, min = 0, pat = 0] = String(name).split('.').map(n => parseInt(n, 10) || 0);
  if (kind === 'major') return `${maj + 1}.0.0`;
  if (kind === 'minor') return `${maj}.${min + 1}.0`;
  if (kind === 'patch') return `${maj}.${min}.${pat + 1}`;
  throw new Error(`tipo de versión desconocido: ${kind} (patch, minor o major)`);
}

/** { code, name } de build.gradle */
function readGradleVersion(src) {
  const code = src.match(/^\s*versionCode\s+(\d+)/m), name = src.match(/^\s*versionName\s+"([^"]*)"/m);
  if (!code || !name) throw new Error(`${GRADLE}: no se encuentra versionCode o versionName`);
  return { code: Number(code[1]), name: name[1] };
}

function writeGradleVersion(src, { code, name }) {
  return src.replace(/^(\s*versionCode\s+)\d+/m, `$1${code}`).replace(/^(\s*versionName\s+)"[^"]*"/m, `$1"${name}"`);
}

/** Versión siguiente: versionCode + 1 y versionName según kind */
function nextVersion(current, kind) {
  return { code: current.code + 1, name: bumpVersion(current.name, kind) };
}

function writePackageVersion(src, name) {
  return src.replace(/("version"\s*:\s*)"[^"]*"/, `$1"${name}"`);
}

// ---------- git ----------

function git(cwd, args, opts = {}) {
  const r = cp.spawnSync('git', args, { cwd, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
  if (r.status !== 0) { if (opts.allowFail) return null; throw new Error(`git ${args.join(' ')}: ${(r.stderr || '').trim()}`); }
  return r.stdout;
}

/** Última etiqueta android-v* (por versión) alcanzable desde ref, o null */
function lastTag(cwd, ref = 'HEAD') {
  const out = git(cwd, ['tag', '--list', `${TAG_PREFIX}*`, '--merged', ref, '--sort=-v:refname'], { allowFail: true });
  return (out || '').split('\n').map(s => s.trim()).filter(Boolean)[0] || null;
}

/** Informe calculado con git entre la última etiqueta (o nada) y ref */
function gitReport(cwd, { ref = 'HEAD', tag = lastTag(cwd, ref), now = Date.now(), list } = {}) {
  let changes, days = null;
  if (tag) {
    changes = git(cwd, ['diff', '--name-status', '--no-renames', tag, ref]).split('\n').filter(Boolean)
      .map(l => { const [status, p] = l.split('\t'); return { status: status[0] === 'T' ? 'M' : status[0], path: p }; });
    const t = Number(git(cwd, ['log', '-1', '--format=%ct', tag]).trim()) * 1000;
    days = Math.floor((now - t) / 86400000);
  } else {
    changes = git(cwd, ['ls-tree', '-r', '--name-only', ref]).split('\n').filter(Boolean).map(p => ({ status: 'A', path: p }));
  }
  const refs = { before: tag, after: ref };
  const read = (side, rel) => {
    if (!refs[side]) return null;
    if (rel.endsWith('/')) return git(cwd, ['ls-tree', '--name-only', `${refs[side]}:${rel}`], { allowFail: true })?.split('\n').filter(Boolean).map(f => rel + f).join('\n') ?? null;
    return git(cwd, ['show', `${refs[side]}:${rel}`], { allowFail: true });
  };
  let version = null;
  const gradle = read('after', GRADLE);
  if (gradle) { try { version = readGradleVersion(gradle); } catch { /* sin versión */ } }
  return buildReport({ changes, read, tag, version, days, ...(list ? { list } : {}) });
}

module.exports = {
  TAG_PREFIX, GRADLE, APP_PKG, NOTES_DIR, AAB, NOTES_MAX, PUBLISH_DAYS, APP_SKIP,
  reachesApp, commonCategory, gameMeta, countItems, buildReport, recommend, formatReport, releaseNotes, joinFit,
  bumpVersion, readGradleVersion, writeGradleVersion, nextVersion, writePackageVersion,
  git, lastTag, gitReport
};
