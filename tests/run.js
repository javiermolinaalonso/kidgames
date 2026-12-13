#!/usr/bin/env node
/**
 * Ejecutor de tests: npm test
 *  1. Sintaxis de todos los .js (node --check)
 *  2. Páginas al día (scripts/build.js --check), SEO de las páginas indexables (tests/check-seo.js) portada (tests/check-home.js), catálogo (tests/check-catalog.js), despliegue (tests/check-deploy.js) copia de la app Android (tests/check-app.js) y app:diff/app:release (tests/check-app-release.js)
 *  3. Datos de los juegos (tests/validate-data.js)
 *  4. Tests unitarios y de motores (tests/**\/*.test.js) en jsdom
 *  5. Contrato: cada juego en cada curso se juega completo hasta los resultados
 * Opciones: --only=texto filtra los tests unitarios y los juegos del contrato.
 */
const fs = require('fs'), path = require('path'), cp = require('child_process');
const { ROOT } = require('../scripts/lib/manifest');
const { createApp } = require('./helpers/app');
const { playStep, inspectRound } = require('./helpers/player');

const only = (process.argv.find(a => a.startsWith('--only=')) || '').slice(7);
let failures = 0;
const ok = m => console.log(`  ✓ ${m}`);
const bad = m => { failures++; console.log(`  ✗ ${m}`); };
const stage = t => console.log(`\n${t}`);

function walk(dir, re, out = []) {
  for (const f of fs.readdirSync(dir)) {
    if (f === 'node_modules' || f.startsWith('.')) continue;
    const p = path.join(dir, f);
    fs.statSync(p).isDirectory() ? walk(p, re, out) : re.test(f) && out.push(p);
  }
  return out;
}

function sh(cmd, args) {
  const r = cp.spawnSync(process.execPath, [cmd, ...args], { cwd: ROOT, encoding: 'utf8' });
  return { ok: r.status === 0, out: (r.stdout + r.stderr).trim() };
}

async function main() {
  stage('1. Sintaxis');
  const files = [...walk(path.join(ROOT, 'js'), /\.js$/), ...walk(path.join(ROOT, 'scripts'), /\.js$/), ...walk(path.join(ROOT, 'tests'), /\.js$/), ...walk(path.join(ROOT, 'app', 'web'), /\.js$/)];
  const syntax = files.filter(f => !sh('--check', [f]).ok);
  syntax.length ? syntax.forEach(f => bad(`error de sintaxis: ${path.relative(ROOT, f)}`)) : ok(`${files.length} archivos`);

  stage('2. Páginas');
  const build = sh('scripts/build.js', ['--check']);
  build.ok ? ok(build.out.replace('✓ ', '')) : bad(build.out);
  const seo = sh('tests/check-seo.js', []);
  seo.ok ? ok(seo.out.replace('✓ ', '')) : bad('\n' + seo.out);
  const home = sh('tests/check-home.js', []);
  home.ok ? ok(home.out.replace('✓ ', '')) : bad('\n' + home.out);
  const catalogCheck = sh('tests/check-catalog.js', []);
  catalogCheck.ok ? ok(catalogCheck.out.replace('✓ ', '')) : bad('\n' + catalogCheck.out);
  const deploy = sh('tests/check-deploy.js', []);
  deploy.ok ? ok(deploy.out.replace('✓ ', '')) : bad('\n' + deploy.out);
  const appCopy = sh('tests/check-app.js', []);
  appCopy.ok ? ok(appCopy.out.replace('✓ ', '')) : bad('\n' + appCopy.out);
  const appRelease = sh('tests/check-app-release.js', []);
  appRelease.ok ? ok(appRelease.out.replace('✓ ', '')) : bad('\n' + appRelease.out);

  const { CSS } = require('../scripts/lib/manifest');
  const onDisk = walk(path.join(ROOT, 'css'), /\.css$/).map(f => path.relative(ROOT, f).split(path.sep).join('/'));
  const orphans = onDisk.filter(f => !CSS.includes(f) && f !== 'css/colejuegos.css');   // el paquete lo genera build.js
  const missing = CSS.filter(f => !onDisk.includes(f));
  orphans.length || missing.length ? bad(`CSS fuera del manifiesto: ${orphans.join(', ') || '-'}; en el manifiesto pero sin archivo: ${missing.join(', ') || '-'}`) : ok(`${CSS.length} hojas de estilo en el manifiesto`);

  stage('3. Datos');
  const data = sh('tests/validate-data.js', []);
  data.ok ? ok(`${(data.out.match(/✓/g) || []).length} juegos válidos`) : bad('\n' + data.out);

  stage('4. Tests unitarios y de motores');
  const testFiles = walk(path.join(ROOT, 'tests'), /\.test\.js$/).filter(f => !only || f.includes(only));
  const { window, run, get } = createApp({ extra: ['tests/test-framework.js'] });
  testFiles.forEach(f => run(path.relative(ROOT, f)));
  const results = get('TestFramework').run();
  results.suites.forEach(s => {
    if (s.error) bad(`${s.name}: ${s.error}`);
    s.tests.filter(t => !t.passed).forEach(t => bad(`${s.name} › ${t.name}: ${t.error}`));
  });
  results.failed === 0 ? ok(`${results.passed} tests en ${results.suites.length} suites`) : console.log(`  ${results.passed} ok, ${results.failed} fallan`);

  stage('5. Contrato: cada juego en cada curso');
  const games = get('GameRegistry').all().filter(g => !only || g.id.includes(only));
  let played = 0;
  for (const game of games) {
    for (const course of game.courses) {
      const app = createApp();
      const w = app.window;
      const registry = app.get('GameRegistry');
      const issues = [];
      try {
        await registry.startGame(game.id, course);
        let rounds = 0, finished = false;
        for (let i = 0; i < 400 && !finished; i++) {
          const step = playStep(w.document);
          if (step.t === 'done') finished = true;
          else if (step.t === 'next') rounds++;
          else if (step.t === 'error') { issues.push(step.msg); break; }
          else if (step.t === 'wait') { issues.push('juego atascado'); break; }
          if (step.t === 'quiz' || step.t === 'sort' || step.t === 'coins' || step.t === 'match' || step.t === 'order' || step.t === 'wordsearch' || step.t === 'sudoku' || step.t === 'coloring' || step.t === 'memory' || step.t === 'slide2048' || step.t === 'crossword' || step.t === 'map' || step.t === 'program' || step.t === 'move' || step.t === 'start') issues.push(...inspectRound(w.document));
        }
        if (!finished && !issues.length) issues.push('no llegó a la pantalla de resultados');
        if (finished && rounds !== registry.get(game.id).rounds.length) issues.push(`jugó ${rounds} rondas de ${registry.get(game.id).rounds.length}`);
      } catch (e) { issues.push(`excepción: ${e.message}`); }
      played++;
      const unique = [...new Set(issues)];
      if (unique.length) bad(`${game.id}/${course}: ${unique.slice(0, 3).join('; ')}`);
      app.window.close();
    }
  }
  if (!failures) ok(`${played} partidas completas`);

  console.log(failures ? `\n✗ ${failures} problema(s)` : '\n✓ Todo correcto');
  process.exit(failures ? 1 : 0);
}
main();
