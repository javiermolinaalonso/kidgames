/**
 * Jugador automático, independiente del motor. Las funciones son AUTOCONTENIDAS
 * (no usan variables externas) para poder ejecutarlas tanto en jsdom como con
 * page.evaluate() en Chrome.
 *
 * Para un motor nuevo: añade su rama en playStep() (qué hay que tocar para
 * avanzar una ronda) y, si procede, en inspectRound() (qué debe verse).
 */

/** Hace UNA acción para avanzar el juego y devuelve qué hizo. */
function playStep(doc) {
  const q = s => doc.querySelector(s);
  const live = s => doc.querySelector(`${s}:not([disabled])`);
  if (q('.results-emoji')) return { t: 'done' };
  // robot programable: antes de pasar de ronda, el programa óptimo debe haber recogido el máximo
  const prg = q('.prg-result');
  if (prg && prg.dataset.got !== prg.dataset.max) return { t: 'error', msg: `el programa óptimo recoge ${prg.dataset.got} de ${prg.dataset.max}` };
  const next = live('#next-round');
  if (next) { next.click(); return { t: 'next' }; }
  const start = live('#start-game');
  if (start) { start.click(); return { t: 'start' }; }

  if (live('#move-done')) { live('#move-done').click(); return { t: 'move' }; }

  if (q('#pay')) {
    let price = parseInt((q('.price-tag') || {}).textContent, 10);
    for (const c of [5, 2, 1]) while (price >= c) { q(`[data-coin="${c}"]`).click(); price -= c; }
    q('#pay').click();
    return { t: 'coins' };
  }

  if (q('.match-board')) {
    let item;
    while ((item = live('.match-item'))) {
      for (const target of doc.querySelectorAll('.match-target')) {
        if (item.disabled) break;
        item.click();
        target.click();
      }
      if (!item.disabled) return { t: 'error', msg: 'elemento sin sitio en el juego de arrastrar' };
    }
    return { t: 'match' };
  }

  // ordenar: se toca cualquier elemento libre; los fallos acaban colocando el correcto solo
  if (q('.order-board')) {
    const item = live('.order-item');
    if (!item) return { t: 'wait' };
    item.click();
    return { t: 'order' };
  }

  // sudoku: resuelve el tablero visible y coloca el valor de la primera casilla vacía
  if (q('.sdk-board')) {
    const board = q('.sdk-board');
    const [br, bc] = board.dataset.box.split('x').map(Number);
    const n = br * bc;
    const grid = Array.from({ length: n }, () => Array(n).fill(0));
    doc.querySelectorAll('.sdk-cell').forEach(el => { grid[+el.dataset.r][+el.dataset.c] = Number(el.dataset.value) || 0; });
    const fits = (r, c, v) => {
      for (let i = 0; i < n; i++) if (grid[r][i] === v || grid[i][c] === v) return false;
      const r0 = r - (r % br), c0 = c - (c % bc);
      for (let y = r0; y < r0 + br; y++) for (let x = c0; x < c0 + bc; x++) if (grid[y][x] === v) return false;
      return true;
    };
    const solve = () => {
      for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
        if (grid[r][c]) continue;
        for (let v = 1; v <= n; v++) {
          if (!fits(r, c, v)) continue;
          grid[r][c] = v;
          if (solve()) return true;
          grid[r][c] = 0;
        }
        return false;
      }
      return true;
    };
    const empty = Array.from(doc.querySelectorAll('.sdk-cell')).find(el => !el.dataset.value);
    if (!empty) return { t: 'wait' };
    if (!solve()) return { t: 'error', msg: 'sudoku sin solución' };
    empty.click();
    const key = live(`.sdk-key[data-value="${grid[+empty.dataset.r][+empty.dataset.c]}"]`);
    if (!key) return { t: 'error', msg: 'la tecla correcta no está disponible' };
    key.click();
    return { t: 'sudoku' };
  }

  // robot programable: escribe el programa óptimo leyendo el tablero (programMaxCoins de la
  // página, con meta y bucles si los hay), lo ejecuta, salta la animación y comprueba que
  // recoge el máximo posible
  if (q('.prg-board')) {
    const skip = live('#prg-skip');
    if (skip && !skip.hidden) { skip.click(); return { t: 'program' }; }
    if (!q('.prg-tile')) {
      const boardEl = q('.prg-board'), robot = q('#prg-robot');
      const at = sel => Array.from(doc.querySelectorAll(sel)).map(el => [+el.dataset.x, +el.dataset.y]);
      const board = {
        size: +boardEl.dataset.size, maxMoves: +boardEl.dataset.moves,
        start: { x: +robot.dataset.x, y: +robot.dataset.y, dir: robot.dataset.dir },
        coins: at('.prg-cell.is-coin'), walls: at('.prg-cell.is-wall')
      };
      const goal = at('.prg-cell.is-goal');
      if (goal.length) board.goal = goal[0];
      const { program } = doc.defaultView.programMaxCoins(board, boardEl.dataset.controls, +(boardEl.dataset.repeat || 1));
      for (const entry of program) {
        const { instr, times } = typeof entry === 'string' ? { instr: entry, times: 1 } : entry;
        const key = live(`.prg-key[data-instr="${instr}"]`);
        if (!key) return { t: 'error', msg: `falta el botón ${instr}` };
        key.click();
        if (times > 1) {
          // bucle: pulsa la ficha recién añadida y elige ×times en el selector
          const tiles = doc.querySelectorAll('.prg-tile');
          tiles[tiles.length - 1].click();
          const opt = live(`.prg-times-opt[data-times="${times}"]`);
          if (!opt) return { t: 'error', msg: `falta el selector ×${times}` };
          opt.click();
        }
      }
      if (!program.length) return { t: 'error', msg: 'tablero sin monedas alcanzables' };
      return { t: 'program' };
    }
    const run = live('#prg-run');
    if (run && !run.hidden) { run.click(); return { t: 'program' }; }
    return { t: 'wait' };
  }

  // mandalas: elige el primero de la galería y pinta cada sección sin pintar
  if (q('.clr-gallery')) { q('.clr-option').click(); return { t: 'coloring' }; }
  if (q('.clr-main')) {
    const section = q('.clr-main .clr-section:not(.is-painted)');
    if (!section) return { t: 'wait' };
    section.dispatchEvent(new doc.defaultView.MouseEvent('click', { bubbles: true }));
    return { t: 'coloring' };
  }

  // memory: juega sin fallos levantando la compañera de la carta que está boca arriba
  if (q('.mem-board')) {
    const board = q('.mem-board');
    if (board.classList.contains('is-done')) return { t: 'wait' };
    if (board.classList.contains('is-preview') || q('.mem-card.is-miss')) { q('.mem-card').click(); return { t: 'memory' }; }
    const up = q('.mem-card.is-up:not(.is-matched)');
    const hidden = Array.from(doc.querySelectorAll('.mem-card:not(.is-up):not(.is-matched)'));
    const card = up ? hidden.find(c => c.dataset.pair === up.dataset.pair) : hidden[0];
    if (!card) return { t: 'error', msg: 'carta sin pareja en el memory' };
    card.click();
    return { t: 'memory' };
  }

  // 2048: termina al llegar a la meta; si no, varios movimientos por paso en orden fijo
  if (q('.s2k-board')) {
    const fin = live('#s2k-finish');
    if (fin) { fin.click(); return { t: 'slide2048' }; }
    let moved = 0;
    for (let k = 0; k < 12; k++) {
      if (q('#s2k-finish') || !live('.s2k-dir')) break;
      for (const dir of ['down', 'left', 'right', 'up']) {
        const before = doc.getElementById('s2k-moves').textContent;
        live(`.s2k-dir[data-dir="${dir}"]`).click();
        if (doc.getElementById('s2k-moves').textContent !== before) { moved++; break; }
      }
    }
    return moved || live('#s2k-finish') ? { t: 'slide2048' } : { t: 'wait' };
  }

  // crucigrama: la pista revela una letra cada vez hasta completarlo
  if (q('.cw-board')) {
    const hint = live('#cw-hint');
    if (!hint) return { t: 'wait' };
    hint.click();
    return { t: 'crossword' };
  }

  // sopa de letras: busca la primera palabra sin encontrar y toca su primera y su última letra
  if (q('.ws-grid')) {
    const word = q('.ws-word:not(.is-found)');
    if (!word) return { t: 'wait' };
    const cells = Array.from(doc.querySelectorAll('.ws-cell'));
    const n = Math.round(Math.sqrt(cells.length));
    const at = (r, c) => (r >= 0 && c >= 0 && r < n && c < n ? cells[r * n + c] : null);
    const key = word.dataset.word;
    const dirs = [[0, 1], [1, 0], [1, 1], [-1, 1], [0, -1], [-1, 0], [-1, -1], [1, -1]];
    for (let r = 0; r < n; r++) {
      for (let c = 0; c < n; c++) {
        for (const [dr, dc] of dirs) {
          let i = 0;
          while (i < key.length && at(r + dr * i, c + dc * i) && at(r + dr * i, c + dc * i).textContent.trim() === key[i]) i++;
          if (i === key.length) {
            at(r, c).click();
            at(r + dr * (key.length - 1), c + dc * (key.length - 1)).click();
            return { t: 'wordsearch' };
          }
        }
      }
    }
    return { t: 'error', msg: `la palabra ${key} no está en la sopa` };
  }

  // mapa: toca el primer elemento tocable (los fallos acaban iluminando el correcto)
  if (q('.map-board')) {
    const feature = q('.map-feature.is-live');
    if (!feature) return { t: 'wait' };
    feature.dispatchEvent(new doc.defaultView.MouseEvent('click', { bubbles: true }));
    return { t: 'map' };
  }

  if (live('[data-bin]')) { live('[data-bin]').click(); return { t: 'sort' }; }
  if (live('[data-option]')) { live('[data-option]').click(); return { t: 'quiz' }; }
  return { t: 'wait' };
}

/** Problemas visibles en la ronda actual (lista vacía = OK). */
function inspectRound(doc) {
  const issues = [];
  const stage = doc.getElementById('stage');
  if (!stage) return ['no hay #stage'];
  const html = stage.innerHTML;
  const text = stage.textContent;
  if (/\{(img|shape|swatch|mix|pizza):/.test(html)) issues.push('token sin resolver');
  if (/undefined|NaN|\[object|null\b/.test(text)) issues.push(`texto sospechoso: ${(text.match(/.{0,20}(undefined|NaN|\[object|null\b).{0,20}/) || [''])[0]}`);
  if (doc.querySelector('[data-option]') && doc.querySelectorAll('[data-option]').length < 2) issues.push('menos de 2 opciones');
  if (doc.querySelector('.match-board') && !doc.querySelector('.match-item')) issues.push('juego de arrastrar sin elementos');
  if (doc.querySelector('.cw-board')) {
    if (!doc.querySelector('.cw-cell')) issues.push('crucigrama sin casillas');
    doc.querySelectorAll('.cw-clue').forEach(el => { if (!el.querySelector('.cw-clue-img img, .cw-clue-text')) issues.push('pista vacía'); });
  }
  if (doc.querySelector('.s2k-board') && doc.querySelectorAll('.s2k-dir').length !== 4) issues.push('faltan los botones de dirección del 2048');
  if (doc.querySelector('.mem-board')) {
    const cards = doc.querySelectorAll('.mem-card');
    if (!cards.length || cards.length % 2) issues.push('memory con un número de cartas impar o sin cartas');
    cards.forEach(el => { if (!el.querySelector('.mem-front img, .mem-front .mem-text')) issues.push('carta de memory vacía'); });
  }
  if (doc.querySelector('.map-board')) {
    if (!doc.querySelector('.map-board svg')) issues.push('mapa sin SVG');
    else if (!doc.querySelector('.map-feature.is-live, .map-feature.is-correct')) issues.push('mapa sin elementos que tocar');
  }
  if (doc.querySelector('.prg-board')) {
    const keys = doc.querySelectorAll('.prg-key');
    if (keys.length !== 4) issues.push('el robot no tiene sus 4 instrucciones');
    if (!doc.querySelector('.prg-cell.is-coin')) issues.push('tablero del robot sin monedas');
    if (!doc.querySelector('#prg-robot img')) issues.push('robot sin imagen');
  }
  if (doc.querySelector('.clr-gallery') && doc.querySelectorAll('.clr-option').length < 2) issues.push('galería de mandalas vacía');
  if (doc.querySelector('.clr-main') && doc.querySelectorAll('.clr-color').length < 2) issues.push('paleta sin colores');
  doc.querySelectorAll('img').forEach(img => { if (!img.getAttribute('src')) issues.push('imagen sin src'); });
  return issues;
}

module.exports = { playStep, inspectRound };
