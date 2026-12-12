#!/usr/bin/env node
/**
 * Prueba en navegador real: abre cada página de juego (cursos/<curso>/<juego>.html),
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

// páginas de juego: cursos/<curso>/<juego>.html (los index.html son páginas de curso, sin juego)
const gamePages = fs.readdirSync(path.join(ROOT, 'cursos')).flatMap(dir =>
  fs.readdirSync(path.join(ROOT, 'cursos', dir)).filter(f => f.endsWith('.html') && f !== 'index.html').map(f => `cursos/${dir}/${f}`)
);
const pages = [...gamePages, 'cursos/3-primaria/', 'cursos/3-primaria/matematicas/'].filter(p => !only || p.includes(only));
pages.push(...['index.html', 'juegos.html?curso=p3', 'contenido.html'].filter(p => !only || p.includes(only)));
// guías docentes: se abren sin JavaScript (todo el contenido está en el HTML)
const guidePages = fs.existsSync(path.join(ROOT, 'guias')) ? fs.readdirSync(path.join(ROOT, 'guias')).filter(f => f.endsWith('.html')).map(f => `guias/${f}`) : [];
pages.push(...guidePages.filter(p => !only || p.includes(only)));

(async () => {
  const server = createServer();
  await new Promise(r => server.listen(0, r));
  const base = `http://localhost:${server.address().port}/`;
  const browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new', args: ['--no-sandbox'] });
  let failures = 0;

  for (const rel of pages) {
    const page = await browser.newPage();
    if (guidePages.includes(rel)) await page.setJavaScriptEnabled(false);
    const problems = [];
    page.on('pageerror', e => problems.push(`error JS: ${e.message}`));
    page.on('console', m => { if (m.type() === 'error') problems.push(`consola: ${m.text()}`); });
    page.on('requestfailed', r => problems.push(`no carga: ${r.url().replace(base, '')}`));
    page.on('response', r => { if (r.status() >= 400) problems.push(`HTTP ${r.status()}: ${r.url().replace(base, '')}`); });
    await page.goto(base + rel, { waitUntil: 'networkidle0' });

    if (gamePages.includes(rel)) {
      for (let i = 0; i < 400; i++) {
        const step = await page.evaluate(`(${playStep})(document)`);
        if (step.t === 'done') break;
        if (step.t === 'error' || step.t === 'wait') { problems.push(step.msg || 'juego atascado'); break; }
        problems.push(...await page.evaluate(`(${inspectRound})(document)`));
      }
      if (!(await page.$('.results-emoji')) && !problems.length) problems.push('no llegó a resultados');
    } else if (guidePages.includes(rel)) {
      if (!(await page.$('.guide h1')) || !(await page.$('.guide-review'))) problems.push('la guía no muestra contenido sin JavaScript');
    } else if (!(await page.$('.catalog-card, .game-card, .course-card, .seo-card'))) {
      problems.push('la página no muestra contenido');
    }
    // catálogo: la ficha ⓘ carga el .game.js del juego al pulsarla
    if (rel === 'contenido.html' && await page.$('[data-open-curriculum]')) {
      await page.click('[data-open-curriculum]');
      const opened = await page.waitForSelector('#cole-modal:not([hidden]) #modal-title', { timeout: 5000 }).catch(() => null);
      if (!opened) problems.push('la ficha ⓘ no se abre');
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
