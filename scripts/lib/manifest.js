// Fuente única de qué scripts existen y en qué orden se cargan.
// Lo usan scripts/build.js (páginas) y tests/helpers/app.js (tests en jsdom).
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..', '..');
const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const list = (dir, re) => fs.readdirSync(path.join(ROOT, dir)).filter(f => re.test(f)).sort();

const engines = ['GameEngine.js', ...list('js/engines', /\.js$/).filter(f => f !== 'GameEngine.js')].map(f => `js/engines/${f}`);
const gameFiles = list('js/games', /\.game\.js$/).map(f => `js/games/${f}`);
const DATA = ['js/data/paths.js', 'js/data/courses.js', 'js/data/areas.js', 'js/data/curriculum.js'];
const GAME_DATA = ['js/data/visuals.js', 'js/data/tokens.js', 'js/data/rounds.js', 'js/DataProvider.js'];
const REGISTRY = 'js/games/GameRegistry.js';
// Índice ligero de juegos (id, título, emoji, área, cursos, nivel) que genera scripts/build.js para la
// portada y el catálogo: no cargan los 50+ .game.js. La ficha ⓘ trae el .game.js y curriculum.js al pulsarla.
const CATALOG_INDEX = 'js/data/catalog-index.js';
const INDEX_FIELDS = ['id', 'title', 'emoji', 'area', 'courses', 'level'];

/** Archivo de motor que registra un modo: registerEngine('modo', Clase) al principio de línea. */
function engineFile(mode) {
  const hit = engines.find(f => !f.endsWith('GameEngine.js') && new RegExp(`^registerEngine\\('${mode}'`, 'm').test(read(f)));
  if (!hit) throw new Error(`Ningún motor registra el modo "${mode}"`);
  return hit;
}

const sets = {
  play: [...DATA, ...GAME_DATA, 'js/core.js', ...engines, REGISTRY, ...gameFiles],
  list: [...DATA, 'js/core.js', REGISTRY, ...gameFiles],
  index: ['js/data/paths.js', 'js/data/courses.js', 'js/data/areas.js', 'js/core.js', REGISTRY, CATALOG_INDEX]
};

// CSS: orden de la cascada (el de la hoja original, dividida por secciones). Los motores nuevos
// (css/engines/<modo>.css) no hace falta registrarlos: se añaden solos al final, por orden alfabético.
const CSS_ORDERED = [
  'css/base/tokens.css',
  'css/base/base.css',
  'css/base/buttons.css',
  'css/base/pills.css',
  'css/layout/header.css',
  'css/pages/home.css',
  'css/layout/footer.css',
  'css/pages/ludoteca.css',
  'css/game/player.css',
  'css/game/quiz.css',
  'css/game/feedback.css',
  'css/engines/coins.css',
  'css/engines/sort.css',
  'css/engines/move.css',
  'css/game/intro.css',
  'css/game/results.css',
  'css/game/modal.css',
  'css/motion/animations.css',
  'css/motion/responsive.css',
  'css/motion/reduced-motion.css',
  'css/pages/contenido.css',
  'css/engines/visuals.css',
  'css/engines/match.css',
  'css/engines/order.css',
  'css/engines/clock.css',
  'css/engines/sequence.css',
  'css/pages/fichas.css',
  'css/pages/guias.css'
];
const CSS = [...CSS_ORDERED, ...list('css/engines', /\.css$/).map(f => `css/engines/${f}`).filter(f => !CSS_ORDERED.includes(f))];

module.exports = { CSS, CSS_ORDERED, ROOT, read, list, engines, gameFiles, DATA, GAME_DATA, REGISTRY, CATALOG_INDEX, INDEX_FIELDS, engineFile, sets };
