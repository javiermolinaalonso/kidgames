#!/usr/bin/env node
/**
 * Publica una versión nueva de la app Android (issue #76):
 *   npm run app:release -- <patch|minor|major> [--dry-run]     (desde la raíz o desde app/)
 *  1. Para si falta app/android/keystore.properties, si el árbol no está limpio, si no está en main
 *     al día con origin/main o si npm test falla. No toca nada hasta pasar estas comprobaciones.
 *  2. Sube versionCode (+1) y versionName en build.gradle y version en app/package.json.
 *  3. npm run sync y npm run aab:release (en app/). Si fallan, deshace el cambio de versión.
 *  4. Notas de la versión (app/release-notes/<versionName>.txt) a partir de app:diff.
 *  5. Commit y etiqueta anotada android-v<versionName> en local. No hace push ni sube nada a Play.
 * --dry-run: muestra la versión nueva, las notas y los pasos sin cambiar nada (ni ejecutar npm test).
 */
const fs = require('fs'), path = require('path'), cp = require('child_process');
const { ROOT } = require('./lib/manifest');
const R = require('./lib/app-release');

const args = process.argv.slice(2);
const dry = args.includes('--dry-run');
const kind = args.find(a => ['patch', 'minor', 'major'].includes(a));
const abs = rel => path.join(ROOT, rel);
const KEYSTORE = 'app/android/keystore.properties';

function stop(msg) { console.error(`✗ ${msg}`); process.exit(1); }
function run(cmd, cwd = ROOT) {
  console.log(`\n$ ${cmd}${cwd !== ROOT ? `   (en ${path.relative(ROOT, cwd)}/)` : ''}`);
  return cp.spawnSync(cmd, { cwd, stdio: 'inherit', shell: true }).status === 0;
}

if (!kind) stop('indica el tipo de versión: npm run app:release -- <patch|minor|major> [--dry-run]');

// 1. Comprobaciones (sin tocar nada)
const problems = [];
if (!fs.existsSync(abs(KEYSTORE)) && !dry) stop(`falta ${KEYSTORE} (firma de la versión, fuera de git): ver "Firma y publicación" en app/README.md. No se ha cambiado nada.`);
if (!fs.existsSync(abs(KEYSTORE))) problems.push(`falta ${KEYSTORE} (firma de la versión, fuera de git): ver "Firma y publicación" en app/README.md`);
const branch = R.git(ROOT, ['rev-parse', '--abbrev-ref', 'HEAD']).trim();
if (branch !== 'main') problems.push(`estás en la rama "${branch}": cambia a main`);
const dirty = R.git(ROOT, ['status', '--porcelain', '--untracked-files=no']).replace(/\n+$/, '');
if (dirty) problems.push(`hay cambios sin commit:\n${dirty.split('\n').map(l => '    ' + l).join('\n')}`);
if (R.git(ROOT, ['fetch', '--quiet', 'origin', 'main'], { allowFail: true }) === null) problems.push('no se puede hacer git fetch origin main');
else {
  const [behind, ahead] = R.git(ROOT, ['rev-list', '--left-right', '--count', 'origin/main...HEAD']).trim().split(/\s+/).map(Number);
  if (behind) problems.push(`main va ${behind} commit(s) por detrás de origin/main: git pull`);
  if (ahead) problems.push(`main tiene ${ahead} commit(s) sin subir a origin/main`);
}

const current = R.readGradleVersion(fs.readFileSync(abs(R.GRADLE), 'utf8'));
const next = R.nextVersion(current, kind);
const tag = R.TAG_PREFIX + next.name;
const notesFile = `${R.NOTES_DIR}/${next.name}.txt`;
if (R.git(ROOT, ['rev-parse', '-q', '--verify', `refs/tags/${tag}`], { allowFail: true })) problems.push(`la etiqueta ${tag} ya existe`);

const report = R.gitReport(ROOT);
const notes = R.releaseNotes(report);

if (dry) {
  console.log(R.formatReport(report));
  console.log(`\nVersión: ${current.name} (${current.code}) → ${next.name} (${next.code})`);
  console.log(`\nNotas (${notes.length}/${R.NOTES_MAX} caracteres) → ${notesFile}:\n${notes}`);
  console.log(problems.length ? `\nComprobaciones que fallan (sin --dry-run, para aquí):\n${problems.map(p => '  ✗ ' + p).join('\n')}` : '\n✓ Comprobaciones previas correctas (npm test se ejecuta sin --dry-run)');
  console.log(`\nPasos (sin --dry-run):
  1. npm test
  2. ${R.GRADLE}: versionCode ${next.code}, versionName "${next.name}"; ${R.APP_PKG}: version "${next.name}"
  3. cd app && npm run sync && npm run aab:release
  4. ${notesFile}
  5. git commit y git tag -a ${tag}
  6. A mano: subir ${R.AAB} y las notas a Play Console; git push origin main --follow-tags`);
  console.log('\n(--dry-run: no se ha cambiado nada)');
  process.exit(0);
}

if (problems.length) stop(`no se puede publicar:\n${problems.map(p => '  - ' + p).join('\n')}`);
if (!run('npm test')) stop('npm test falla: corrígelo antes de publicar');

// 2. Subida de versión
const originals = { [R.GRADLE]: fs.readFileSync(abs(R.GRADLE), 'utf8'), [R.APP_PKG]: fs.readFileSync(abs(R.APP_PKG), 'utf8') };
const restore = () => Object.entries(originals).forEach(([f, s]) => fs.writeFileSync(abs(f), s));
fs.writeFileSync(abs(R.GRADLE), R.writeGradleVersion(originals[R.GRADLE], next));
fs.writeFileSync(abs(R.APP_PKG), R.writePackageVersion(originals[R.APP_PKG], next.name));
console.log(`\n✓ Versión ${current.name} (${current.code}) → ${next.name} (${next.code})`);

// 3. Copia de la web y AAB firmado
if (!run('npm run sync', abs('app')) || !run('npm run aab:release', abs('app'))) {
  restore();
  stop('ha fallado sync o aab:release: se ha deshecho el cambio de versión');
}
const extra = R.git(ROOT, ['status', '--porcelain', '--untracked-files=no']).split('\n').filter(Boolean)
  .map(l => l.slice(3)).filter(f => f !== R.GRADLE && f !== R.APP_PKG);
if (extra.length) { restore(); stop(`sync ha cambiado archivos del repositorio (${extra.join(', ')}): revisa y vuelve a empezar`); }

// 4. Notas
fs.mkdirSync(abs(R.NOTES_DIR), { recursive: true });
fs.writeFileSync(abs(notesFile), notes + '\n');
console.log(`\n✓ Notas (${notes.length}/${R.NOTES_MAX}) → ${notesFile}\n${notes}`);

// 5. Commit y etiqueta
R.git(ROOT, ['add', R.GRADLE, R.APP_PKG, notesFile]);
R.git(ROOT, ['commit', '-m', `App Android ${next.name} (versionCode ${next.code})`]);
R.git(ROOT, ['tag', '-a', tag, '-m', `App Android ${next.name} (versionCode ${next.code})`]);
console.log(`\n✓ Commit y etiqueta ${tag} en local. Falta, a mano:
  1. Subir a Play Console: ${R.AAB}
     con las notas de ${notesFile}
  2. git push origin main --follow-tags`);
