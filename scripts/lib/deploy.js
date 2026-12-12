// Qué se publica: lo lee del paso "Reunir solo lo que se publica" de .github/workflows/pages.yml
// (las líneas "cp ... _site/"). Lo usan tests/check-deploy.js y scripts/app-web.js (copia de la app),
// así la lista de archivos está en un solo sitio.
const fs = require('fs'), path = require('path');
const { ROOT } = require('./manifest');

/** { files: Set, dirs: Set, globs: RegExp[], extra: string[] } — extra: archivos con nombre calculado (clave de IndexNow) */
function deployList() {
  const files = new Set(), dirs = new Set(), globs = [], extra = [];
  for (const line of fs.readFileSync(path.join(ROOT, '.github/workflows/pages.yml'), 'utf8').split('\n')) {
    const m = line.trim().match(/^cp\s+(-r\s+)?(.+?)\s+_site\/?$/);
    if (!m) continue;
    for (const arg of m[2].split(/\s+/)) {
      if (arg.startsWith('"') || arg.startsWith('$')) continue;
      if (m[1]) dirs.add(arg.replace(/\/$/, ''));
      else if (arg.includes('*')) globs.push(new RegExp('^' + arg.replace(/\./g, '\\.').replace(/\*/g, '[^/]*') + '$'));
      else files.add(arg);
    }
  }
  const key = require(path.join(ROOT, 'package.json')).config.indexnow;
  if (key) extra.push(`${key}.txt`);
  return { files, dirs, globs, extra };
}

/** ¿Se publica este archivo (ruta relativa a la raíz)? */
function isDeployed(rel, list = deployList()) {
  return list.files.has(rel) || list.extra.includes(rel) || list.globs.some(re => re.test(rel)) || [...list.dirs].some(d => rel.startsWith(d + '/'));
}

/** Rutas relativas de todos los archivos que se publican. */
function deployedFiles(list = deployList()) {
  const out = [];
  const walk = rel => {
    const abs = path.join(ROOT, rel);
    if (fs.statSync(abs).isDirectory()) fs.readdirSync(abs).filter(f => !f.startsWith('.')).forEach(f => walk(`${rel}/${f}`));
    else out.push(rel);
  };
  for (const f of fs.readdirSync(ROOT)) {
    const abs = path.join(ROOT, f);
    if (fs.statSync(abs).isFile() && (list.files.has(f) || list.extra.includes(f) || list.globs.some(re => re.test(f)))) out.push(f);
  }
  [...list.dirs].forEach(walk);
  return out.sort();
}

module.exports = { deployList, isDeployed, deployedFiles };
