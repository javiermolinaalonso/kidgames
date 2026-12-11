/**
 * Carga la aplicación completa en jsdom, igual que el navegador (mismo orden de
 * scripts que las páginas, tomado de scripts/lib/manifest.js).
 */
const fs = require('fs'), path = require('path'), vm = require('vm');
const { JSDOM } = require('jsdom');
const { ROOT, sets } = require('../../scripts/lib/manifest');

const PAGE = '<!DOCTYPE html><html><body class="page-game"><main id="game-app"></main></body></html>';

/**
 * @param {Object} [opts]
 * @param {string[]} [opts.extra] - scripts adicionales (relativos a la raíz) tras los de la app
 * @returns {{window: Window, run: Function, get: Function}} get('GameRegistry') lee globales léxicos
 */
function createApp({ extra = [] } = {}) {
  const dom = new JSDOM(PAGE, { url: 'http://localhost/juego.html', pretendToBeVisual: true, runScripts: 'outside-only' });
  const { window } = dom;
  window.APP_ROOT = 'http://localhost/';
  // fetch contra el disco: data/** relativo a la raíz del proyecto
  window.fetch = async url => {
    const rel = new URL(url, 'http://localhost/').pathname.replace(/^\//, '');
    const file = path.join(ROOT, rel);
    if (!file.startsWith(ROOT) || !fs.existsSync(file)) return { ok: false, status: 404, json: async () => { throw new Error('404'); } };
    return { ok: true, status: 200, json: async () => JSON.parse(fs.readFileSync(file, 'utf8')), text: async () => fs.readFileSync(file, 'utf8') };
  };
  window.readGameData = id => JSON.parse(fs.readFileSync(path.join(ROOT, 'data/games', `${id}.json`), 'utf8'));
  // texto de un archivo de data/ (p. ej. el SVG de un mapa) para los tests síncronos
  window.readDataText = rel => {
    const file = path.join(ROOT, rel);
    if (!rel.startsWith('data/') || !file.startsWith(ROOT)) throw new Error(`fuera de data/: ${rel}`);
    return fs.readFileSync(file, 'utf8');
  };
  window.console = console;
  const context = dom.getInternalVMContext();
  const run = (file, source) => new vm.Script(source !== undefined ? source : fs.readFileSync(path.join(ROOT, file), 'utf8'), { filename: file }).runInContext(context);
  [...sets.play, ...extra].forEach(f => run(f));
  // const/class de nivel superior viven en el ámbito léxico global, no en window
  const get = name => window.eval(name);
  return { window, run, get, dom };
}

module.exports = { createApp };
