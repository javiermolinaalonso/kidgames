/* ==========================================================================
   ColeJuegos · Motor "sudoku"
   Completa el tablero sin repetir en filas, columnas ni bloques.
   ========================================================================== */

/**
 * SudokuEngine - Sudoku infantil con teclado de "disponibles".
 *
 * Formato de ronda (lo genera generateSudokuRounds en js/data/rounds.js):
 * {
 *   prompt, say, explanation,
 *   size: 4, box: [2, 2],                    // tamaño del tablero y del bloque (filas × columnas)
 *   puzzle:   [[1,0,...], ...],              // 0 = casilla vacía
 *   solution: [[1,2,...], ...],
 *   symbols: null | [{ html, label }],       // dibujos en lugar de números (Infantil)
 *   mistakesAllowed: 1,                      // fallos que se perdonan antes de perder el acierto a la primera
 *   showAvailable: false,                    // ayuda: desactivar en el teclado los valores que no caben
 *   texts: { wrong, hint, idle, given, conflict: { row, col, box } }   // conflict admite {value}
 * }
 *
 * Al tocar una casilla se resaltan su fila, columna y bloque, y se puede pulsar cualquier
 * valor del teclado. Un valor que ya está en la fila, la columna o el bloque se retira
 * solo, resalta la casilla con la que choca y explica el motivo; uno que no repite pero
 * no es el de la solución también se retira. Ambos cuentan como fallo (con el margen
 * mistakesAllowed). Con showAvailable (ayuda opcional por curso) el teclado solo deja
 * pulsar los valores que caben, como ayuda para los más pequeños.
 * Con teclado: flechas para moverse y números para colocar.
 */
class SudokuEngine extends GameEngine {
  constructor(game, course) {
    super(game, course);
    this.round = null;
    this.grid = null;
    this.selected = null;
    this.slips = 0;
    this.wrongTimer = null;
  }

  renderRound() {
    if (this.roundIndex >= this.totalRounds) {
      this.renderResults();
      return;
    }
    this.locked = false;
    this.attemptsThisRound = 0;
    this.slips = 0;
    this.selected = null;
    window.clearTimeout(this.wrongTimer);
    this.updateProgress();

    const round = this.game.rounds[this.roundIndex];
    this.round = round;
    this.grid = round.puzzle.map(row => row.slice());
    const n = round.size, [br, bc] = round.box;

    const rows = this.grid.map((row, r) => `<div class="sdk-row" role="row">${row.map((v, c) => {
      const classes = ['sdk-cell'];
      if (v) classes.push('sdk-given');
      if (r % br === 0 && r) classes.push('sdk-bt');
      if (c % bc === 0 && c) classes.push('sdk-bl');
      if ((Math.floor(r / br) + Math.floor(c / bc)) % 2) classes.push('sdk-alt');
      return `<button class="${classes.join(' ')}" type="button" role="gridcell" data-r="${r}" data-c="${c}" data-value="${v || ''}" tabindex="${r === 0 && c === 0 ? 0 : -1}" aria-label="${this.cellLabel(r, c, v)}">${v ? this.valueHTML(v) : ''}</button>`;
    }).join('')}</div>`).join('');

    const keys = Array.from({ length: n }, (_, i) => i + 1).map(v =>
      `<button class="sdk-key" type="button" data-value="${v}" disabled aria-label="${Cole.escapeHTML(this.valueLabel(v))}">${this.valueHTML(v)}</button>`
    ).join('');

    this.mountRound(this.roundShell({
      prompt: round.prompt,
      say: round.say || round.prompt,
      body: `<div class="sdk-wrap">
          <div class="sdk-board sdk-size-${n}" id="sdk-board" role="grid" data-box="${br}x${bc}" aria-label="Sudoku de ${n} por ${n}">${rows}</div>
          <div class="sdk-side">
            <p class="sdk-status" id="sdk-status" aria-live="polite">${round.texts.idle}</p>
            <div class="sdk-pad sdk-pad-${n}" id="sdk-pad" role="group" aria-label="Elige qué poner">${keys}</div>
            <button class="btn btn-ghost sdk-hint-btn" type="button" id="sdk-hint"><span aria-hidden="true">💡</span> Pista</button>
          </div>
        </div>`
    }), { say: round.say || round.prompt });

    const board = document.getElementById('sdk-board');
    board.addEventListener('click', e => {
      const el = e.target.closest('.sdk-cell');
      if (el) this.select(Number(el.dataset.r), Number(el.dataset.c));
    });
    board.addEventListener('keydown', e => this.onKeyDown(e));
    document.getElementById('sdk-pad').addEventListener('click', e => {
      const key = e.target.closest('.sdk-key');
      if (key && !key.disabled) this.place(Number(key.dataset.value));
    });
    document.getElementById('sdk-hint').addEventListener('click', () => this.giveHint());
  }

  /* ---------- Presentación ---------- */

  valueHTML(v) {
    const s = this.round.symbols;
    return s ? s[v - 1].html : `<span class="sdk-num">${v}</span>`;
  }

  valueLabel(v) {
    const s = this.round.symbols;
    return s ? s[v - 1].label : String(v);
  }

  cellLabel(r, c, v) {
    return `Fila ${r + 1}, columna ${c + 1}: ${v ? this.valueLabel(v) : 'vacía'}`;
  }

  cell(r, c) {
    return this.stage().querySelector(`.sdk-cell[data-r="${r}"][data-c="${c}"]`);
  }

  sameBox(r1, c1, r2, c2) {
    const [br, bc] = this.round.box;
    return Math.floor(r1 / br) === Math.floor(r2 / br) && Math.floor(c1 / bc) === Math.floor(c2 / bc);
  }

  /** Valores que caben en (r, c) con lo que hay ahora en el tablero. */
  available(r, c) {
    return sudokuCandidates(this.grid, r, c, this.round.box);
  }

  /* ---------- Selección y resaltado ---------- */

  select(r, c) {
    if (this.locked) return;
    this.selected = [r, c];
    const v = this.grid[r][c];
    this.stage().querySelectorAll('.sdk-cell').forEach(el => {
      const y = Number(el.dataset.r), x = Number(el.dataset.c);
      el.classList.toggle('is-selected', y === r && x === c);
      el.classList.toggle('is-peer', (y === r || x === c || this.sameBox(y, x, r, c)) && !(y === r && x === c));
      el.classList.toggle('is-same', !!v && this.grid[y][x] === v && !(y === r && x === c));
      el.tabIndex = y === r && x === c ? 0 : -1;
    });
    this.updatePad();
  }

  updatePad() {
    const status = document.getElementById('sdk-status');
    const keys = this.stage().querySelectorAll('.sdk-key');
    const sel = this.selected;
    const open = sel && !this.grid[sel[0]][sel[1]] && !this.locked;
    const help = !!this.round.showAvailable;
    const avail = open ? (help ? this.available(sel[0], sel[1]) : keysAll(keys)) : [];
    keys.forEach(key => {
      const v = Number(key.dataset.value);
      const ok = avail.includes(v);
      key.disabled = !ok;
      key.classList.toggle('is-available', ok);
      key.classList.toggle('is-unavailable', help && !!open && !ok);
      key.setAttribute('aria-label', `${this.valueLabel(v)}${help && open && !ok ? ', no disponible' : ''}`);
    });
    if (!status) return;
    if (!sel) status.textContent = this.round.texts.idle;
    else if (!open) status.textContent = this.round.texts.given;
    else status.textContent = `Fila ${sel[0] + 1}, columna ${sel[1] + 1}`;
  }

  /* ---------- Colocar ---------- */

  place(v) {
    if (this.locked || !this.selected) return;
    const [r, c] = this.selected;
    if (this.grid[r][c]) return;
    if (this.round.showAvailable && !this.available(r, c).includes(v)) return;
    const el = this.cell(r, c);
    if (this.round.solution[r][c] === v) {
      this.fill(r, c, v);
      return;
    }
    // Valor que no va aquí: se marca y se retira solo. Si repite, se señala con qué choca.
    const conflict = this.findConflict(r, c, v);
    if (conflict) {
      const other = this.cell(conflict.cell[0], conflict.cell[1]);
      other.classList.remove('is-conflict');
      void other.offsetWidth;
      other.classList.add('is-conflict');
      window.clearTimeout(this.conflictTimer);
      this.conflictTimer = window.setTimeout(() => other.classList.remove('is-conflict'), 1200);
    }
    el.innerHTML = this.valueHTML(v);
    el.classList.remove('is-wrong');
    void el.offsetWidth;
    el.classList.add('is-wrong');
    window.clearTimeout(this.wrongTimer);
    this.wrongTimer = window.setTimeout(() => {
      if (!this.grid[r][c]) { el.innerHTML = ''; el.classList.remove('is-wrong'); }
    }, 800);
    this.slips++;
    if (this.slips > this.round.mistakesAllowed) this.registerMistake();
    else Cole.sfx('wrong');
    const conflictText = conflict && this.round.texts.conflict && this.round.texts.conflict[conflict.group];
    this.showHint(conflictText ? conflictText.split('{value}').join(this.valueLabel(v)) : this.round.texts.wrong);
  }

  /**
   * Casilla de la misma fila, columna o bloque que ya tiene el valor v.
   * @returns {{group: 'row'|'col'|'box', cell: number[]}|null}
   */
  findConflict(r, c, v) {
    const n = this.round.size, [br, bc] = this.round.box;
    for (let k = 0; k < n; k++) if (k !== c && this.grid[r][k] === v) return { group: 'row', cell: [r, k] };
    for (let k = 0; k < n; k++) if (k !== r && this.grid[k][c] === v) return { group: 'col', cell: [k, c] };
    const r0 = r - (r % br), c0 = c - (c % bc);
    for (let y = r0; y < r0 + br; y++) for (let x = c0; x < c0 + bc; x++) {
      if ((y !== r || x !== c) && this.grid[y][x] === v) return { group: 'box', cell: [y, x] };
    }
    return null;
  }

  fill(r, c, v, { fromHint = false } = {}) {
    this.grid[r][c] = v;
    const el = this.cell(r, c);
    window.clearTimeout(this.wrongTimer);
    el.classList.remove('is-wrong', 'sdk-pop');
    el.innerHTML = this.valueHTML(v);
    el.dataset.value = String(v);
    el.setAttribute('aria-label', this.cellLabel(r, c, v));
    void el.offsetWidth;
    el.classList.add('is-filled', 'sdk-pop');
    if (fromHint) el.classList.add('is-hinted');
    const slot = document.getElementById('feedback-slot');
    if (slot && !fromHint) slot.innerHTML = '';
    this.glowCompleted(r, c);
    this.select(r, c);

    if (this.grid.every((row, y) => row.every((x, k) => x === this.round.solution[y][k]))) {
      this.locked = true;
      this.updatePad();
      document.getElementById('sdk-hint').disabled = true;
      const board = document.getElementById('sdk-board');
      board.classList.add('is-done');
      Cole.confetti(board.parentElement);
      this.completeRound(this.round.explanation);
    } else if (!fromHint) {
      Cole.sfx('correct');
    }
  }

  /** Hace brillar la fila, columna o bloque que se acaba de completar. */
  glowCompleted(r, c) {
    const n = this.round.size;
    const groups = [
      Array.from({ length: n }, (_, k) => [r, k]),
      Array.from({ length: n }, (_, k) => [k, c])
    ];
    const [br, bc] = this.round.box, r0 = r - (r % br), c0 = c - (c % bc), box = [];
    for (let y = r0; y < r0 + br; y++) for (let x = c0; x < c0 + bc; x++) box.push([y, x]);
    groups.push(box);
    groups.filter(g => g.every(([y, x]) => this.grid[y][x])).forEach(g => g.forEach(([y, x]) => {
      const el = this.cell(y, x);
      el.classList.remove('sdk-glow');
      void el.offsetWidth;
      el.classList.add('sdk-glow');
    }));
  }

  /* ---------- Pista y teclado ---------- */

  giveHint() {
    if (this.locked) return;
    let target = this.selected && !this.grid[this.selected[0]][this.selected[1]] ? this.selected : null;
    if (!target) {
      const empties = [];
      this.grid.forEach((row, r) => row.forEach((v, c) => { if (!v) empties.push([r, c]); }));
      if (!empties.length) return;
      target = empties.find(([r, c]) => this.available(r, c).length === 1) || empties[0];
    }
    this.attemptsThisRound++;
    const [r, c] = target;
    Cole.speak(this.round.texts.hint, 'es-ES');
    this.showFeedback('hint', this.round.texts.hint);
    this.fill(r, c, this.round.solution[r][c], { fromHint: true });
  }

  onKeyDown(e) {
    const el = e.target.closest('.sdk-cell');
    if (!el) return;
    const r = Number(el.dataset.r), c = Number(el.dataset.c), n = this.round.size;
    const moves = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] };
    if (moves[e.key]) {
      e.preventDefault();
      const y = Math.min(n - 1, Math.max(0, r + moves[e.key][0]));
      const x = Math.min(n - 1, Math.max(0, c + moves[e.key][1]));
      this.select(y, x);
      this.cell(y, x).focus();
      return;
    }
    const v = Number(e.key);
    if (Number.isInteger(v) && v >= 1 && v <= n) {
      e.preventDefault();
      if (!this.selected || this.selected[0] !== r || this.selected[1] !== c) this.select(r, c);
      this.place(v);
    }
  }
}

/** Todos los valores del teclado (cuando no se usa la ayuda de disponibles). */
function keysAll(keys) {
  return Array.from(keys).map(key => Number(key.dataset.value));
}

registerEngine('sudoku', SudokuEngine);
