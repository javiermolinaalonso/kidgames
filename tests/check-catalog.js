#!/usr/bin/env node
/**
 * Portada y catálogo con el índice ligero (issue CJ-10):
 *  - ninguna de las dos carga los js/games/*.game.js: usan js/data/catalog-index.js
 *  - el índice tiene todos los juegos, con los mismos datos que su .game.js
 *  - en el catálogo, ⓘ carga el .game.js al pulsarlo, abre la ficha del juego (sin currículo oficial)
 *    y al cerrarla el foco vuelve al botón
 */
const fs = require('fs'), path = require('path'), vm = require('vm');
const { JSDOM, VirtualConsole } = require('jsdom');
const { ROOT, gameFiles, CATALOG_INDEX, INDEX_FIELDS } = require('../scripts/lib/manifest');

const errors = [];
const check = (cond, msg) => { if (!cond) errors.push(msg); };
const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');

for (const page of ['index.html', 'contenido.html']) {
  const srcs = [...read(page).matchAll(/<script src="([^"?]+)/g)].map(m => m[1]);
  check(!srcs.some(s => s.endsWith('.game.js')), `${page}: carga archivos .game.js`);
  check(srcs.includes(CATALOG_INDEX), `${page}: no carga ${CATALOG_INDEX}`);
}

// el índice coincide con los .game.js
{
  const full = {}, index = {};
  const ctx = vm.createContext({ GameRegistry: { add: g => { full[g.id] = g; }, addIndex: list => list.forEach(g => { index[g.id] = g; }) } });
  gameFiles.forEach(f => vm.runInContext(read(f), ctx));
  vm.runInContext(read(CATALOG_INDEX), ctx);
  check(Object.keys(index).length === Object.keys(full).length, `índice: ${Object.keys(index).length} juegos de ${Object.keys(full).length}`);
  for (const [id, g] of Object.entries(full)) {
    const pick = JSON.stringify(Object.fromEntries(INDEX_FIELDS.map(k => [k, g[k]])));
    check(JSON.stringify(index[id]) === pick, `índice: ${id} no coincide con su .game.js (npm run build)`);
  }
}

(async () => {
  // catálogo en jsdom cargando los scripts de verdad (también los que se piden al pulsar ⓘ)
  const virtualConsole = new VirtualConsole();
  virtualConsole.on('jsdomError', e => errors.push(`jsdom: ${e.message}`));
  virtualConsole.on('error', e => errors.push(`consola: ${e && e.message || e}`));
  const html = read('contenido.html').replace(/<script>[\s\S]*?<\/script>/g, '').replace(/<!-- build:analytics -->[\s\S]*?<!-- \/build:analytics -->/, '');
  const dom = new JSDOM(html, { url: 'file://' + path.join(ROOT, 'contenido.html'), runScripts: 'dangerously', resources: 'usable', pretendToBeVisual: true, virtualConsole });
  const { window } = dom, { document } = window;
  await new Promise(r => window.addEventListener('load', r));
  const until = async (cond, ms = 3000) => { for (let t = 0; t < ms && !cond(); t += 20) await new Promise(r => setTimeout(r, 20)); return cond(); };

  const btn = document.querySelector('[data-open-curriculum="tablas"]');
  check(!!btn, 'catálogo: falta el botón ⓘ de tablas');
  check(window.eval('GameRegistry.get("tablas").stub') === true, 'catálogo: tablas debería estar solo en el índice al cargar');
  if (btn) {
    btn.focus();
    btn.click();
    const opened = await until(() => { const m = document.getElementById('cole-modal'); return m && !m.hidden; });
    check(opened, 'catálogo: ⓘ no abre la ficha del juego');
    if (opened) {
      const text = document.getElementById('modal-content').textContent;
      check(/Tablas de multiplicar/.test(text) && /Cómo se juega/.test(text), 'catálogo: la ficha no tiene título o «Cómo se juega»');
      check(!/LOMLOE|Educagob|Saberes básicos|currículo/i.test(text), 'catálogo: la ficha cita el currículo oficial');
      check(document.querySelectorAll('script[src*="tablas.game.js"]').length === 1, 'catálogo: tablas.game.js no se carga una sola vez');
      check(document.activeElement === document.querySelector('#cole-modal .modal-close'), 'catálogo: el foco no pasa a la ficha');
      document.querySelector('#cole-modal .modal-close').click();
      check(document.activeElement === btn, 'catálogo: al cerrar, el foco no vuelve al botón ⓘ');
    }
    // otro juego: solo se trae su .game.js
    document.querySelector('[data-open-curriculum="reloj"]').click();
    const second = await until(() => /reloj|hora/i.test(document.getElementById('modal-content').textContent) && !document.getElementById('cole-modal').hidden);
    check(second, 'catálogo: la segunda ficha no se abre');
    check(document.querySelectorAll('script[src*="curriculum.js"]').length === 0, 'catálogo: la ficha ya no necesita curriculum.js');
  }
  window.close();

  if (errors.length) {
    console.log(`✗ Catálogo: ${errors.length} problema(s)`);
    errors.forEach(e => console.log('    - ' + e));
    process.exit(1);
  }
  console.log('✓ Portada y catálogo sin .game.js (índice ligero al día); ⓘ carga la ficha bajo demanda');
})();
