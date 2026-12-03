#!/usr/bin/env node
/**
 * Prueba en navegador real: abre cada página de games/<curso>/<juego>.html,
 * juega hasta los resultados y falla ante errores de consola, recursos que no cargan o texto roto.
 *   npm run smoke [-- --only=texto]      CHROME_PATH=/ruta/a/chrome si no está en la ruta típica
 */
const fs = require('fs'), path = require('path');
const puppeteer = require('puppeteer-core');
const { createServer } = require('../scripts/serve');
const { ROOT } = require('../scripts/lib/manifest');
const { playStep, inspectRound } = require('./helpers/player');

const only = (process.argv.find(a => a.startsWith('--only=')) || '').slice(7);
const CHROME = process.env.CHROME_PATH || ['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome', '/usr/bin/chromium'].find(p => fs.existsSync(p));
if (!CHROME) { console.error('No encuentro Chrome. Define CHROME_PATH.'); process.exit(1); }

const pages = fs.readdirSync(path.join(ROOT, 'games')).flatMap(dir =>
  fs.readdirSync(path.join(ROOT, 'games', dir)).filter(f => f.endsWith('.html')).map(f => `games/${dir}/${f}`)
).filter(p => !only || p.includes(only));
pages.push(...['index.html', 'juegos.html?curso=p3', 'contenido.html'].filter(p => !only || p.includes(only)));

(async () => {
  const server = createServer();
  await new Promise(r => server.listen(0, r));
  const base = `http://localhost:${server.address().port}/`;
  const browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new', args: ['--no-sandbox'] });
  let failures = 0;

  for (const rel of pages) {
    const page = await browser.newPage();
    const problems = [];
    page.on('pageerror', e => problems.push(`error JS: ${e.message}`));
    page.on('console', m => { if (m.type() === 'error') problems.push(`consola: ${m.text()}`); });
    page.on('requestfailed', r => problems.push(`no carga: ${r.url().replace(base, '')}`));
    page.on('response', r => { if (r.status() >= 400) problems.push(`HTTP ${r.status()}: ${r.url().replace(base, '')}`); });
    await page.goto(base + rel, { waitUntil: 'networkidle0' });

    if (rel.startsWith('games/')) {
      for (let i = 0; i < 400; i++) {
        const step = await page.evaluate(`(${playStep})(document)`);
        if (step.t === 'done') break;
        if (step.t === 'error' || step.t === 'wait') { problems.push(step.msg || 'juego atascado'); break; }
        problems.push(...await page.evaluate(`(${inspectRound})(document)`));
      }
      if (!(await page.$('.results-emoji')) && !problems.length) problems.push('no llegó a resultados');
    } else if (!(await page.$('.catalog-card, .game-card, .course-card, a[href*="juegos.html"]'))) {
      problems.push('la página no muestra contenido');
    }
    const unique = [...new Set(problems)];
    if (unique.length) { failures++; console.log(`✗ ${rel}\n    ${unique.slice(0, 4).join('\n    ')}`); }
    await page.close();
  }
  await browser.close();
  server.close();
  console.log(failures ? `\n✗ ${failures} página(s) con problemas de ${pages.length}` : `✓ ${pages.length} páginas OK`);
  process.exit(failures ? 1 : 0);
})();
