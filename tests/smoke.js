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

// marca la pantalla actual y baja la vista hasta su final; devuelve scrollY
const SCROLL_DOWN = `(() => {
  const card = document.querySelector('#stage .stage-card');
  if (!card) return window.scrollY;
  card.dataset.smokeScreen = '1';
  window.scrollTo(0, Math.max(0, window.scrollY + card.getBoundingClientRect().bottom - window.innerHeight));
  return window.scrollY;
})()`;
// pantalla nueva (otra tarjeta): el inicio del juego queda a la vista; misma pantalla: no vuelve al
// inicio del juego (el foco de una casilla, p. ej. en el crucigrama, sí puede desplazarla un poco)
function checkScroll(before) {
  const card = document.querySelector('#stage .stage-card');
  if (!card) return [];
  const label = ((document.querySelector('.round-kicker') || card.querySelector('h2') || {}).textContent || '').trim();
  const top = document.getElementById('game-app').getBoundingClientRect().top;
  if (!card.dataset.smokeScreen) return top < -1 ? [`al cambiar de pantalla la vista se queda abajo (${Math.round(-top)} px) en «${label}»`] : [];
  const gameTop = window.scrollY + top;
  return before > gameTop + 1 && window.scrollY <= gameTop + 1 ? [`la vista vuelve arriba dentro de la misma pantalla en «${label}»`] : [];
}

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
    if (gamePages.includes(rel)) {
      // móvil (390 px) y desplazamiento instantáneo para medir la vista justo después de cada paso
      await page.setViewport({ width: 390, height: 844 });
      await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
    }
    await page.goto(base + rel, { waitUntil: 'networkidle0' });

    if (gamePages.includes(rel)) {
      for (let i = 0; i < 400; i++) {
        // la vista baja hasta el final de la pantalla del juego antes de cada paso
        const before = await page.evaluate(SCROLL_DOWN);
        const step = await page.evaluate(`(${playStep})(document)`);
        if (step.t === 'done') break;
        if (step.t === 'error' || step.t === 'wait') { problems.push(step.msg || 'juego atascado'); break; }
        problems.push(...await page.evaluate(`(${checkScroll})(${before})`));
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
