#!/usr/bin/env node
/**
 * Portada en jsdom (issue CJ-05):
 *  - sin JavaScript: las 9 tarjetas de curso visibles, con un encabezado por etapa
 *  - con JavaScript: solo Infantil al arrancar, sin encabezados; la pestaña Primaria cambia de grupo;
 *    las estrellas se pintan y «Sorpréndeme» lleva a un juego
 */
const fs = require('fs'), path = require('path'), vm = require('vm');
const { JSDOM, VirtualConsole } = require('jsdom');
const { ROOT } = require('../scripts/lib/manifest');

const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const errors = [];
const check = (cond, msg) => { if (!cond) errors.push(msg); };

// sin JavaScript
{
  const { document } = new JSDOM(html).window;
  const cards = [...document.querySelectorAll('#course-grid .course-card')];
  check(cards.length === 9, `sin JS: ${cards.length} tarjetas (deben ser 9)`);
  check(cards.every(c => !c.hidden), 'sin JS: hay tarjetas de curso ocultas');
  check(document.querySelectorAll('[data-stage-heading]').length === 2, 'sin JS: faltan los encabezados de etapa');
  check(document.querySelectorAll('h1').length === 1, 'debe haber un solo h1');
}

// con JavaScript
{
  // jsdom no navega: avisa con un jsdomError «navigation», que sirve para saber que «Sorpréndeme» intentó ir a un juego
  let navigated = false;
  const virtualConsole = new VirtualConsole();
  virtualConsole.on('jsdomError', e => { if (/navigation/i.test(e.message)) navigated = true; else errors.push(`jsdom: ${e.message}`); });
  const dom = new JSDOM(html.replace(/<script\b[\s\S]*?<\/script>/g, ''), { url: 'http://localhost/', runScripts: 'outside-only', pretendToBeVisual: true, virtualConsole });
  const { window } = dom, { document } = window;
  window.localStorage.setItem('colejuegos.progress.v1', JSON.stringify({ contar: { stars: 3, best: 1, plays: 1 } }));
  const ctx = dom.getInternalVMContext();
  for (const [, src] of html.matchAll(/<script src="([^"?]+)[^"]*" defer><\/script>/g)) {
    new vm.Script(fs.readFileSync(path.join(ROOT, src), 'utf8'), { filename: src }).runInContext(ctx);
  }
  document.dispatchEvent(new window.Event('DOMContentLoaded'));
  const visible = () => [...document.querySelectorAll('#course-grid .course-card')].filter(c => !c.hidden).map(c => c.dataset.stage);
  check(visible().length === 3 && visible().every(s => s === 'Infantil'), `con JS: al arrancar se ven ${visible().join(', ')}`);
  check([...document.querySelectorAll('[data-stage-heading]')].every(h => h.hidden), 'con JS: los encabezados de etapa siguen visibles');
  check(document.getElementById('course-grid').dataset.ready === 'true', 'con JS: la rejilla no queda lista');
  document.querySelector('[data-stage-tab="Primaria"]').click();
  check(visible().length === 6 && visible().every(s => s === 'Primaria'), 'con JS: la pestaña Primaria no muestra los 6 cursos');
  check(document.querySelector('[data-stage-tab="Primaria"]').getAttribute('aria-selected') === 'true', 'con JS: la pestaña no se marca');
  document.querySelector('[data-stage-tab="Infantil"]').click();
  check(visible().length === 3, 'con JS: volver a Infantil');
  check(document.querySelector('[data-course-stars="inf3"]').textContent === '★ 3', `con JS: estrellas ${document.querySelector('[data-course-stars="inf3"]').textContent}`);
  const btn = document.getElementById('surprise-btn');
  check(!!btn, 'falta el botón Sorpréndeme');
  if (btn) btn.click();
  check(navigated, 'con JS: «Sorpréndeme» no lleva a ningún juego');
  window.close();
}

if (errors.length) {
  console.log(`✗ Portada: ${errors.length} problema(s)`);
  errors.forEach(e => console.log('    - ' + e));
  process.exit(1);
}
console.log('✓ Portada: 9 cursos visibles sin JavaScript; pestañas, estrellas y «Sorpréndeme» con JavaScript');
