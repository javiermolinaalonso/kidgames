#!/usr/bin/env node
/**
 * Crea un motor de juego nuevo con su test y regenera las páginas.
 *   npm run new:engine -- <modo> <Nombre>     p. ej.  order Order  → js/engines/OrderEngine.js
 */
const fs = require('fs'), path = require('path'), cp = require('child_process');
const ROOT = path.join(__dirname, '..');
const [mode, name] = process.argv.slice(2);
if (!/^[a-z][a-z0-9]*$/.test(mode || '') || !/^[A-Z][A-Za-z0-9]*$/.test(name || '')) {
  console.error('Uso: npm run new:engine -- <modo-en-minusculas> <NombreEnPascalCase>\n  ej: npm run new:engine -- order Order');
  process.exit(1);
}
const cls = `${name}Engine`;
const engineFile = path.join(ROOT, 'js/engines', `${cls}.js`);
const testFile = path.join(ROOT, 'tests/engines', `${cls}.test.js`);
if (fs.existsSync(engineFile) || fs.existsSync(testFile)) { console.error(`Ya existe ${cls}`); process.exit(1); }
if (fs.readdirSync(path.join(ROOT, 'js/engines')).some(f => new RegExp(`^registerEngine\\('${mode}'`, 'm').test(fs.readFileSync(path.join(ROOT, 'js/engines', f), 'utf8')))) {
  console.error(`El modo "${mode}" ya está registrado`); process.exit(1);
}

fs.writeFileSync(engineFile, `/* ==========================================================================
   ColeJuegos · Motor "${mode}"
   ========================================================================== */

/**
 * ${cls} - TODO: describe qué hace el usuario en cada ronda.
 *
 * Formato de ronda (lo que debe haber en data/games/<dataSource>.json):
 * {
 *   prompt, say, explanation,
 *   // TODO: campos propios del motor
 * }
 *
 * Ayudantes heredados de GameEngine:
 *   roundShell({prompt, say, lang, visual, body})  esqueleto de la ronda
 *   mountRound(html, {say, lang})                  pinta, habla y enfoca el título
 *   completeRound(explanation)                     ronda resuelta (cuenta acierto si no hubo fallos)
 *   registerMistake() + showHint(text)             fallo con pista
 *   revealRound(explanation)                       solución tras agotar intentos
 *   isLastRound(), nextRound()
 */
class ${cls} extends GameEngine {
  renderRound() {
    if (this.roundIndex >= this.totalRounds) {
      this.renderResults();
      return;
    }
    this.locked = false;
    this.attemptsThisRound = 0;
    this.updateProgress();

    const round = this.game.rounds[this.roundIndex];
    this.mountRound(this.roundShell({
      prompt: round.prompt,
      say: round.say || round.prompt,
      body: '<p>TODO: interfaz de la ronda</p>'
    }), { say: round.say || round.prompt });

    // TODO: enlazar eventos; al resolver -> this.completeRound(round.explanation)
  }
}

registerEngine('${mode}', ${cls});
`);

fs.writeFileSync(testFile, `/**
 * Tests del motor ${cls}. Se ejecutan con npm test.
 * Usa startEngine() de QuizEngine.test.js (disponible en todos los tests).
 */
describe('${cls}', () => {
  it('está registrado para el modo "${mode}"', () => {
    expect(ENGINES['${mode}']).toBe(${cls});
  });

  // TODO: it('completa una ronda al resolverla bien', () => { ... });
  // TODO: it('un fallo da pista y no cuenta como acierto a la primera', () => { ... });
});
`);

const cssFile = path.join(ROOT, 'css/engines', `${mode}.css`);
if (!fs.existsSync(cssFile)) fs.writeFileSync(cssFile, `/* ==========================================================================\n   ColeJuegos · Estilos del motor "${mode}"\n   ========================================================================== */\n`);
cp.spawnSync(process.execPath, [path.join(__dirname, 'build.js')], { stdio: 'inherit' });
console.log(`
Creado: js/engines/${cls}.js y tests/engines/${cls}.test.js
Siguientes pasos:
  1. Implementa renderRound() y los eventos.
  2. Añade la rama del modo "${mode}" en tests/helpers/player.js (playStep).
  3. Crea un juego con mode: '${mode}' (js/games/<id>.game.js + data/games/<id>.json).
  4. npm run build && npm test`);
