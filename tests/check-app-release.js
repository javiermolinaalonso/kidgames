#!/usr/bin/env node
/**
 * app:diff y app:release (issue #76): diferencias con un repositorio git temporal y listas simuladas,
 * subida de versión y notas de Play Console (≤ 500 caracteres).
 */
const fs = require('fs'), os = require('os'), path = require('path'), cp = require('child_process');
const assert = require('assert');
const R = require('../scripts/lib/app-release');
const { SKIP } = require('../scripts/app-web');

const errors = [];
let count = 0;
function test(name, fn) {
  count++;
  try { fn(); } catch (e) { errors.push(`${name}: ${e.message}`); }
}

// Lo que se publica en el repositorio temporal (como pages.yml)
const list = { files: new Set(['index.html', 'robots.txt', 'sitemap.xml']), dirs: new Set(['css', 'js', 'data', 'img']), globs: [/^[^/]*\.html$/], extra: ['clave.txt'] };
const game = (id, title, ds = id) => `const G = {\n  id: '${id}',\n  title: '${title}',\n  dataSource: '${ds}',\n};\n`;
const data = n => JSON.stringify({ id: 'x', config: {}, rounds: Array.from({ length: n }, (_, i) => ({ i })) });

test('la lista de exclusiones es la de scripts/app-web.js', () => {
  assert.strictEqual(R.APP_SKIP, SKIP);
});

test('qué llega a la app', () => {
  for (const f of ['index.html', 'js/core.js', 'img/og/1-primaria/x.png', 'app/web/app-native.js', 'scripts/app-web.js']) assert.ok(R.reachesApp(f, list), f);
  for (const f of ['robots.txt', 'sitemap.xml', 'clave.txt', 'tests/run.js', 'docs/a.md', '.github/workflows/pages.yml', 'HARNESS.md', 'scripts/build.js']) assert.ok(!R.reachesApp(f, list), f);
});

test('metadatos del juego y recuento de elementos', () => {
  assert.deepStrictEqual(R.gameMeta(game('mapa', "Mapa de España")), { id: 'mapa', title: 'Mapa de España', dataSource: 'mapa' });
  assert.strictEqual(R.gameMeta("  id: 'a',\n  title: \"What's up?\",").title, "What's up?");
  assert.strictEqual(R.countItems(data(7)), 7);
  assert.strictEqual(R.countItems({ config: {}, bins: [1, 2, 3], words: [1, 2] }), 2);
  assert.strictEqual(R.countItems({ config: { items: [1, 2, 3, 4] } }), 4);
  assert.strictEqual(R.countItems('{roto'), null);
});

test('listas simuladas: juego nuevo, retirado, datos, motor e ignorado', () => {
  const before = { 'js/games/': 'js/games/viejo.game.js\njs/games/tablas.game.js', 'js/games/viejo.game.js': game('viejo', 'Juego viejo'), 'js/games/tablas.game.js': game('tablas', 'Tablas'), 'data/games/tablas.json': data(10) };
  const after = { 'js/games/': 'js/games/nuevo.game.js\njs/games/tablas.game.js', 'js/games/nuevo.game.js': game('nuevo', 'Juego nuevo'), 'js/games/tablas.game.js': game('tablas', 'Tablas'), 'data/games/tablas.json': data(12), 'data/games/nuevo.json': data(3) };
  const r = R.buildReport({
    list, tag: 'android-v1.0.0', days: 3,
    read: (side, p) => (side === 'before' ? before : after)[p] ?? null,
    changes: [
      { status: 'A', path: 'js/games/nuevo.game.js' }, { status: 'A', path: 'data/games/nuevo.json' },
      { status: 'D', path: 'js/games/viejo.game.js' }, { status: 'M', path: 'data/games/tablas.json' },
      { status: 'M', path: 'js/engines/QuizEngine.js' }, { status: 'M', path: 'tests/run.js' }, { status: 'M', path: 'sitemap.xml' }
    ]
  });
  assert.deepStrictEqual(r.added, [{ id: 'nuevo', title: 'Juego nuevo' }]);
  assert.deepStrictEqual(r.removed, [{ id: 'viejo', title: 'Juego viejo' }]);
  assert.strictEqual(r.changed.length, 1);
  assert.deepStrictEqual(r.changed[0], { id: 'tablas', title: 'Tablas', logic: false, data: [{ file: 'data/games/tablas.json', before: 10, after: 12 }] });
  assert.deepStrictEqual(r.common, { motores: ['js/engines/QuizEngine.js'] });
  assert.strictEqual(r.ignored, 2);
  assert.ok(r.recommendation.publish);
  assert.match(R.formatReport(r), /datos 10 → 12/);
});

test('recomendación', () => {
  const base = { firstVersion: false, added: [], removed: [], common: {}, relevant: 0, days: 5 };
  assert.ok(!R.recommend(base).publish);
  assert.ok(!R.recommend({ ...base, relevant: 2, common: { css: ['css/a.css'] } }).publish);
  assert.ok(R.recommend({ ...base, relevant: 2, days: 31, common: { css: ['css/a.css'] } }).publish);
  assert.ok(!R.recommend({ ...base, days: 90 }).publish);
  assert.ok(R.recommend({ ...base, relevant: 1, common: { motores: ['js/engines/A.js'] } }).publish);
  assert.ok(R.recommend({ ...base, firstVersion: true }).publish);
});

test('repositorio git temporal', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'colejuegos-app-diff-'));
  try {
    const g = (...a) => cp.execFileSync('git', ['-c', 'user.name=Test', '-c', 'user.email=test@example.com', ...a], { cwd: dir, stdio: 'pipe' });
    const put = (rel, s) => { fs.mkdirSync(path.dirname(path.join(dir, rel)), { recursive: true }); fs.writeFileSync(path.join(dir, rel), s); };
    g('init', '-q');
    put('js/games/viejo.game.js', game('viejo', 'Juego viejo'));
    put('js/games/tablas.game.js', game('tablas', 'Tablas de multiplicar'));
    put('data/games/tablas.json', data(10));
    put('js/engines/QuizEngine.js', '// v1');
    put('tests/a.test.js', '// v1');
    put(R.GRADLE, 'android {\n  defaultConfig {\n    versionCode 4\n    versionName "1.2.0"\n  }\n}\n');
    g('add', '-A'); g('commit', '-qm', 'uno');

    let r = R.gitReport(dir, { list });
    assert.strictEqual(r.firstVersion, true);
    assert.deepStrictEqual(r.added.map(a => a.id), ['viejo', 'tablas']);
    assert.match(R.releaseNotes(r), /Primera versión/);

    g('tag', '-a', 'android-v1.2.0', '-m', 'v');
    put('js/games/nuevo.game.js', game('nuevo', 'Mapa de España'));
    put('data/games/tablas.json', data(15));
    put('js/engines/QuizEngine.js', '// v2');
    put('tests/a.test.js', '// v2');
    fs.rmSync(path.join(dir, 'js/games/viejo.game.js'));
    g('add', '-A'); g('commit', '-qm', 'dos');

    r = R.gitReport(dir, { list });
    assert.strictEqual(r.tag, 'android-v1.2.0');
    assert.deepStrictEqual(r.version, { code: 4, name: '1.2.0' });
    assert.strictEqual(r.days, 0);
    assert.deepStrictEqual(r.added, [{ id: 'nuevo', title: 'Mapa de España' }]);
    assert.deepStrictEqual(r.removed, [{ id: 'viejo', title: 'Juego viejo' }]);
    assert.deepStrictEqual(r.changed.map(c => [c.id, c.data[0].before, c.data[0].after]), [['tablas', 10, 15]]);
    assert.deepStrictEqual(r.common, { motores: ['js/engines/QuizEngine.js'] });
    assert.strictEqual(r.ignored, 1);
    assert.strictEqual(R.lastTag(dir), 'android-v1.2.0');
    const notes = R.releaseNotes(r);
    assert.match(notes, /Nuevos juegos: Mapa de España\./);
    assert.match(notes, /Mejoras en Tablas de multiplicar\./);
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
});

test('subida de versión', () => {
  assert.strictEqual(R.bumpVersion('1.0', 'patch'), '1.0.1');
  assert.strictEqual(R.bumpVersion('1.2.3', 'patch'), '1.2.4');
  assert.strictEqual(R.bumpVersion('1.2.3', 'minor'), '1.3.0');
  assert.strictEqual(R.bumpVersion('1.2.3', 'major'), '2.0.0');
  assert.throws(() => R.bumpVersion('1.0.0', 'otro'));
  assert.deepStrictEqual(R.nextVersion({ code: 7, name: '1.2.3' }, 'minor'), { code: 8, name: '1.3.0' });
  const gradle = fs.readFileSync(path.join(__dirname, '..', R.GRADLE), 'utf8');
  const cur = R.readGradleVersion(gradle);
  const out = R.writeGradleVersion(gradle, { code: cur.code + 1, name: '9.9.9' });
  assert.deepStrictEqual(R.readGradleVersion(out), { code: cur.code + 1, name: '9.9.9' });
  assert.strictEqual(out.split('\n').length, gradle.split('\n').length);
  assert.strictEqual(JSON.parse(R.writePackageVersion('{\n  "name": "a",\n  "version": "1.0.0"\n}', '1.0.1')).version, '1.0.1');
});

test('notas: formato de Play Console y límite de 500 caracteres', () => {
  const many = Array.from({ length: 80 }, (_, i) => ({ id: `j${i}`, title: `Juego con un título largo ${i}` }));
  const r = { firstVersion: false, added: many, removed: [], changed: many.map(g => ({ ...g, data: [], logic: true })), common: { css: ['a'] } };
  const notes = R.releaseNotes(r);
  assert.ok(notes.length <= 500, `${notes.length} caracteres`);
  assert.ok(notes.startsWith('<es-ES>\n') && notes.endsWith('\n</es-ES>'));
  assert.match(notes, /y \d+ más\./);
  assert.strictEqual(R.releaseNotes({ firstVersion: false, added: [], removed: [], changed: [], common: {} }), '<es-ES>\nCorrecciones y mejoras.\n</es-ES>');
});

if (errors.length) { console.log(errors.map(e => '  ' + e).join('\n')); process.exit(1); }
console.log(`✓ app:diff y app:release: ${count} comprobaciones`);
