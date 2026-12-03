// Fuente única de qué scripts existen y en qué orden se cargan.
// Lo usan scripts/build.js (páginas) y tests/helpers/app.js (tests en jsdom).
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..', '..');
const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const list = (dir, re) => fs.readdirSync(path.join(ROOT, dir)).filter(f => re.test(f)).sort();

const engines = ['GameEngine.js', ...list('js/engines', /\.js$/).filter(f => f !== 'GameEngine.js')].map(f => `js/engines/${f}`);
const gameFiles = list('js/games', /\.game\.js$/).map(f => `js/games/${f}`);
const DATA = ['js/data/paths.js', 'js/data/courses.js', 'js/data/areas.js'];
const GAME_DATA = ['js/data/visuals.js', 'js/data/tokens.js', 'js/data/rounds.js', 'js/DataProvider.js'];
const REGISTRY = 'js/games/GameRegistry.js';

/** Archivo de motor que registra un modo: registerEngine('modo', Clase) al principio de línea. */
function engineFile(mode) {
  const hit = engines.find(f => !f.endsWith('GameEngine.js') && new RegExp(`^registerEngine\\('${mode}'`, 'm').test(read(f)));
  if (!hit) throw new Error(`Ningún motor registra el modo "${mode}"`);
  return hit;
}

const sets = {
  play: [...DATA, ...GAME_DATA, 'js/core.js', ...engines, REGISTRY, ...gameFiles],
  list: [...DATA, 'js/core.js', REGISTRY, ...gameFiles]
};

module.exports = { ROOT, read, list, engines, gameFiles, DATA, GAME_DATA, REGISTRY, engineFile, sets };
