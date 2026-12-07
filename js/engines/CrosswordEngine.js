/* ==========================================================================
   ColeJuegos · Motor "crossword"
   ========================================================================== */

/**
 * CrosswordEngine - Crucigrama: las palabras de un tema se cruzan en una cuadrícula y
 * se escriben a partir de pistas (dibujos, definiciones o las dos cosas).
 *
 * - Tocar una casilla selecciona la palabra que pasa por ella; tocar otra vez un cruce
 *   cambia entre horizontal y vertical. También se elige tocando su pista.
 * - Se escribe con el teclado propio en pantalla (QWERTY español, con Ñ si el curso la
 *   usa) o con el teclado físico: letras, Retroceso, flechas y Tab (siguiente palabra).
 * - Al llenar una palabra se comprueba sola: si está bien se queda fija en verde y se
 *   tacha su pista; si no, las letras equivocadas se marcan en rojo, se borran solas y
 *   cuenta como fallo (con el margen mistakesAllowed del curso).
 * - La pista revela una letra (y la ronda deja de contar como acierto a la primera).
 *
 * Formato de ronda (lo genera generateCrosswordRounds en js/data/rounds.js):
 * {
 *   prompt, say, explanation,
 *   rows, cols, grid: [['G','A','T','O'], [null, ...]],   // null = casilla negra
 *   words: [{ number, dir: 'across'|'down', row, col, answer: 'GATO', word: 'gato', clue, img }],
 *   clueMode: 'image' | 'image+text' | 'text',
 *   enye: true,                 // muestra la Ñ en el teclado
 *   mistakesAllowed: 2,         // fallos que se perdonan antes de perder el acierto a la primera
 *   texts: { wrong, hint, solved, across, down, listen, idle }
 * }
 */
const CROSSWORD_ROWS = ['QWERTYUIOP', 'ASDFGHJKLÑ', 'ZXCVBNM'];

class CrosswordEngine extends GameEngine {
  constructor(game, course) {
    super(game, course);
    this.round = null;
    this.current = null;   // índice de la palabra seleccionada
    this.cursor = null;    // [fila, columna]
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
    this.current = null;
    this.cursor = null;
    window.clearTimeout(this.wrongTimer);
    this.updateProgress();

    const round = this.game.rounds[this.roundIndex];
    this.round = round;
    this.entries = round.grid.map(row => row.map(() => ''));
    this.fixed = round.grid.map(row => row.map(() => false));
    this.solved = new Set();
    // qué palabra pasa por cada casilla en cada dirección
    this.wordAt = round.grid.map(row => row.map(() => ({})));
    round.words.forEach((w, i) => this.cellsOf(i).forEach(([r, c]) => { this.wordAt[r][c][w.dir] = i; }));
    const numbers = {};
    round.words.forEach(w => { numbers[`${w.row},${w.col}`] = w.number; });

    const cells = round.grid.map((row, r) => row.map((ch, c) => {
      if (!ch) return '<span class="cw-block" aria-hidden="true"></span>';
      const n = numbers[`${r},${c}`];
      return `<button class="cw-cell" type="button" data-r="${r}" data-c="${c}" aria-label="${this.cellLabel(r, c)}">${n ? `<span class="cw-num" aria-hidden="true">${n}</span>` : ''}<span class="cw-letter"></span></button>`;
    }).join('')).join('');

    const rows = CROSSWORD_ROWS.map(row => row.split('').filter(ch => ch !== 'Ñ' || round.enye));
    const keys = rows.map((row, i) => `<div class="cw-keyrow">${row.map(ch =>
      `<button class="cw-key" type="button" data-key="${ch}">${ch}</button>`).join('')}${i === rows.length - 1
      ? '<button class="cw-key cw-key-wide" type="button" data-key="Backspace" aria-label="Borrar">⌫</button>' : ''}</div>`).join('');

    const list = dir => {
      const items = round.words.map((w, i) => ({ w, i })).filter(x => x.w.dir === dir);
      if (!items.length) return '';
      return `<div class="cw-group"><h3 class="cw-group-title">${dir === 'across' ? round.texts.across : round.texts.down}</h3>
        <ol class="cw-list">${items.map(({ w, i }) => `<li><button class="cw-clue" type="button" data-word="${i}">${this.clueHTML(w)}</button></li>`).join('')}</ol></div>`;
    };

    this.mountRound(this.roundShell({
      prompt: round.prompt,
      say: round.say || round.prompt,
      body: `<div class="cw-wrap cw-mode-${round.clueMode.replace('+', '-')}" id="cw-wrap">
          <div class="cw-main">
            <div class="cw-board" id="cw-board" role="grid" aria-label="Crucigrama" style="--cols:${round.cols};--rows:${round.rows}">${cells}</div>
            <div class="cw-current" id="cw-current" aria-live="polite">
              <div class="cw-current-clue" id="cw-current-clue">${round.texts.idle}</div>
              ${round.clueMode === 'image' ? `<button class="speak-btn cw-listen" type="button" id="cw-listen" aria-label="${round.texts.listen}" disabled>🔊</button>` : ''}
              <button class="btn btn-ghost cw-hint-btn" type="button" id="cw-hint"><span aria-hidden="true">💡</span> Pista</button>
            </div>
            <div class="cw-keys" id="cw-keys" role="group" aria-label="Teclado">${keys}</div>
          </div>
          <aside class="cw-clues" aria-label="Pistas">${list('across')}${list('down')}</aside>
        </div>`
    }), { say: round.say || round.prompt });

    const wrap = document.getElementById('cw-wrap');
    document.getElementById('cw-board').addEventListener('click', e => {
      const el = e.target.closest('.cw-cell');
      if (el) this.tapCell(Number(el.dataset.r), Number(el.dataset.c));
    });
    wrap.querySelector('.cw-clues').addEventListener('click', e => {
      const el = e.target.closest('.cw-clue');
      if (el) this.selectWord(Number(el.dataset.word));
    });
    document.getElementById('cw-keys').addEventListener('click', e => {
      const key = e.target.closest('.cw-key');
      if (!key) return;
      if (key.dataset.key === 'Backspace') this.erase();
      else this.type(key.dataset.key);
    });
    document.getElementById('cw-hint').addEventListener('click', () => this.giveHint());
    const listen = document.getElementById('cw-listen');
    if (listen) listen.addEventListener('click', () => {
      if (this.current !== null) Cole.speak(round.words[this.current].word, 'es-ES');
    });
    wrap.addEventListener('keydown', e => this.onKeyDown(e));
  }

  /* ---------- Presentación ---------- */

  clueHTML(w) {
    const mode = this.round.clueMode;
    const img = mode !== 'text' && w.img ? `<span class="cw-clue-img">${w.img}</span>` : '';
    const text = mode !== 'image' && w.clue ? `<span class="cw-clue-text">${Cole.escapeHTML(w.clue)}</span>` : '';
    const label = mode === 'image' ? `<span class="cw-sr">Dibujo ${w.number}</span>` : '';
    return `<span class="cw-clue-num">${w.number}</span>${img}${text}${label}<span class="cw-clue-answer"></span>`;
  }

  cellLabel(r, c) {
    const v = this.entries ? this.entries[r][c] : '';
    return `Fila ${r + 1}, columna ${c + 1}: ${v || 'vacía'}`;
  }

  cell(r, c) {
    return this.stage().querySelector(`.cw-cell[data-r="${r}"][data-c="${c}"]`);
  }

  /** Casillas [fila, columna] de la palabra i. */
  cellsOf(i) {
    const w = this.round.words[i];
    const [dr, dc] = w.dir === 'across' ? [0, 1] : [1, 0];
    return Array.from({ length: w.answer.length }, (_, k) => [w.row + dr * k, w.col + dc * k]);
  }

  paint(r, c) {
    const el = this.cell(r, c);
    el.querySelector('.cw-letter').textContent = this.entries[r][c];
    el.setAttribute('aria-label', this.cellLabel(r, c));
  }

  /* ---------- Selección ---------- */

  tapCell(r, c) {
    if (this.locked) return;
    const at = this.wordAt[r][c];
    const same = this.cursor && this.cursor[0] === r && this.cursor[1] === c;
    const dir = this.current !== null ? this.round.words[this.current].dir : 'across';
    let i;
    if (same && at.across !== undefined && at.down !== undefined) i = dir === 'across' ? at.down : at.across;
    else i = at[dir] !== undefined ? at[dir] : (at.across !== undefined ? at.across : at.down);
    this.select(i, [r, c]);
    this.cell(r, c).focus();
  }

  /** Selecciona la palabra i desde su pista: el cursor va a su primera casilla libre. */
  selectWord(i) {
    if (this.locked) return;
    this.select(i, this.nextFree(i, -1) || this.cellsOf(i)[0]);
  }

  select(i, cursor) {
    this.current = i;
    this.cursor = cursor;
    const inWord = new Set(this.cellsOf(i).map(([r, c]) => `${r},${c}`));
    this.stage().querySelectorAll('.cw-cell').forEach(el => {
      const k = `${el.dataset.r},${el.dataset.c}`;
      el.classList.toggle('is-word', inWord.has(k));
      el.classList.toggle('is-cursor', k === `${cursor[0]},${cursor[1]}`);
    });
    this.stage().querySelectorAll('.cw-clue').forEach(el => el.classList.toggle('is-current', Number(el.dataset.word) === i));
    const w = this.round.words[i];
    const label = `${w.number} ${w.dir === 'across' ? this.round.texts.across : this.round.texts.down}`.toLowerCase();
    document.getElementById('cw-current-clue').innerHTML =
      `<span class="cw-current-num">${Cole.escapeHTML(label)}</span>${this.clueHTML(w).replace(/<span class="cw-clue-num">\d+<\/span>/, '')}`;
    const listen = document.getElementById('cw-listen');
    if (listen) listen.disabled = false;
  }

  /** Siguiente casilla editable y sin letra de la palabra i después de la posición `from` (o null). */
  nextFree(i, from) {
    const cells = this.cellsOf(i);
    for (let k = 0; k < cells.length; k++) {
      const idx = (from + 1 + k) % cells.length;
      const [r, c] = cells[idx];
      if (!this.fixed[r][c] && !this.entries[r][c]) return cells[idx];
    }
    return null;
  }

  posInWord(i, [r, c]) {
    return this.cellsOf(i).findIndex(([y, x]) => y === r && x === c);
  }

  /* ---------- Escribir y borrar ---------- */

  type(letter) {
    if (this.locked || this.current === null) return;
    if (letter === 'Ñ' && !this.round.enye) return;
    const i = this.current;
    const cells = this.cellsOf(i);
    let pos = this.posInWord(i, this.cursor);
    // si el cursor está en una letra fija, se escribe en la siguiente editable
    while (pos < cells.length && this.fixed[cells[pos][0]][cells[pos][1]]) pos++;
    if (pos >= cells.length) {
      const free = this.nextFree(i, -1);
      if (!free) return;
      pos = this.posInWord(i, free);
    }
    const [r, c] = cells[pos];
    this.entries[r][c] = letter;
    this.paint(r, c);
    const el = this.cell(r, c);
    el.classList.remove('is-wrong');
    const slot = document.getElementById('feedback-slot');
    if (slot) slot.innerHTML = '';
    if (cells.every(([y, x]) => this.entries[y][x])) {
      this.select(i, cells[pos]);
      this.check(i);
    } else {
      this.select(i, this.nextFree(i, pos) || cells[pos]);
    }
  }

  erase() {
    if (this.locked || this.current === null) return;
    const i = this.current;
    const cells = this.cellsOf(i);
    let pos = this.posInWord(i, this.cursor);
    const [r, c] = cells[pos];
    if (!this.fixed[r][c] && this.entries[r][c]) {
      this.entries[r][c] = '';
      this.paint(r, c);
      return;
    }
    for (pos--; pos >= 0; pos--) {
      const [y, x] = cells[pos];
      if (this.fixed[y][x]) continue;
      this.entries[y][x] = '';
      this.paint(y, x);
      this.select(i, cells[pos]);
      return;
    }
  }

  /* ---------- Comprobar ---------- */

  isRight(i) {
    return this.cellsOf(i).every(([r, c]) => this.entries[r][c] === this.round.grid[r][c]);
  }

  check(i) {
    if (this.isRight(i)) {
      this.solveWord(i);
      return;
    }
    const wrong = this.cellsOf(i).filter(([r, c]) => this.entries[r][c] !== this.round.grid[r][c]);
    wrong.forEach(([r, c]) => {
      const el = this.cell(r, c);
      el.classList.remove('is-wrong');
      void el.offsetWidth;
      el.classList.add('is-wrong');
    });
    const typed = wrong.map(([r, c]) => this.entries[r][c]);
    window.clearTimeout(this.wrongTimer);
    this.wrongTimer = window.setTimeout(() => {
      wrong.forEach(([r, c], k) => {
        if (this.fixed[r][c] || this.entries[r][c] !== typed[k]) return;
        this.entries[r][c] = '';
        this.paint(r, c);
        this.cell(r, c).classList.remove('is-wrong');
      });
    }, 900);
    if (this.current === i) this.select(i, wrong[0]);
    this.slips++;
    if (this.slips > this.round.mistakesAllowed) this.registerMistake();
    else Cole.sfx('wrong');
    this.showHint(this.round.texts.wrong, this.round.texts.wrong);
  }

  solveWord(i) {
    if (this.solved.has(i)) return;
    this.solved.add(i);
    this.cellsOf(i).forEach(([r, c]) => {
      this.fixed[r][c] = true;
      const el = this.cell(r, c);
      el.classList.remove('is-wrong', 'cw-pop');
      void el.offsetWidth;
      el.classList.add('is-solved', 'cw-pop');
    });
    const w = this.round.words[i];
    const clue = this.stage().querySelector(`.cw-clue[data-word="${i}"]`);
    clue.classList.add('is-solved');
    clue.querySelector('.cw-clue-answer').textContent = w.word;
    // una palabra que cruza puede quedar completa y bien con estas letras
    this.round.words.forEach((_, k) => { if (!this.solved.has(k) && this.isRight(k)) this.solveWord(k); });
    if (this.locked) return;

    if (this.solved.size === this.round.words.length) {
      this.locked = true;
      window.clearTimeout(this.wrongTimer);
      document.getElementById('cw-hint').disabled = true;
      this.stage().querySelectorAll('.cw-key').forEach(k => { k.disabled = true; });
      const board = document.getElementById('cw-board');
      board.classList.add('is-done');
      Cole.confetti(board.parentElement);
      this.completeRound(this.round.explanation);
      return;
    }
    Cole.sfx('correct');
    if (this.current === i || (this.current !== null && this.solved.has(this.current))) this.goToNextWord(i);
  }

  /** Pasa a la siguiente palabra sin resolver (en el orden de la lista). */
  goToNextWord(from, step = 1) {
    const n = this.round.words.length;
    for (let k = 1; k <= n; k++) {
      const i = (from + step * k + n * n) % n;
      if (!this.solved.has(i)) { this.selectWord(i); return; }
    }
  }

  /* ---------- Pista y teclado físico ---------- */

  giveHint() {
    if (this.locked) return;
    let i = this.current;
    if (i === null || this.solved.has(i)) i = this.round.words.findIndex((_, k) => !this.solved.has(k));
    if (i < 0) return;
    const wrongOrEmpty = ([r, c]) => !this.fixed[r][c] && this.entries[r][c] !== this.round.grid[r][c];
    const cur = this.cursor && this.posInWord(i, this.cursor) >= 0 && wrongOrEmpty(this.cursor) ? this.cursor : null;
    const target = cur || this.cellsOf(i).find(wrongOrEmpty);
    if (!target) return;
    this.attemptsThisRound++;
    const [r, c] = target;
    this.entries[r][c] = this.round.grid[r][c];
    this.fixed[r][c] = true;
    this.paint(r, c);
    this.cell(r, c).classList.remove('is-wrong');
    this.cell(r, c).classList.add('is-hinted');
    this.showFeedback('hint', this.round.texts.hint);
    if (this.isRight(i)) {
      this.solveWord(i);
      return;
    }
    // las palabras que cruzan también pueden quedar completas
    this.round.words.forEach((_, k) => { if (!this.solved.has(k) && this.isRight(k)) this.solveWord(k); });
    if (!this.locked && !this.solved.has(i)) this.select(i, this.nextFree(i, this.posInWord(i, target)) || target);
  }

  onKeyDown(e) {
    if (this.locked || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.target.closest && e.target.closest('input, textarea')) return;
    if (e.key === 'Tab') {
      if (this.current === null) return;
      e.preventDefault();
      this.goToNextWord(this.current, e.shiftKey ? -1 : 1);
      return;
    }
    if (e.key === 'Backspace' || e.key === 'Delete') {
      e.preventDefault();
      this.erase();
      return;
    }
    const moves = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] };
    if (moves[e.key]) {
      if (!this.cursor) return;
      e.preventDefault();
      const [dr, dc] = moves[e.key];
      const dir = dc ? 'across' : 'down';
      let [r, c] = this.cursor;
      do { r += dr; c += dc; } while (r >= 0 && c >= 0 && r < this.round.rows && c < this.round.cols && !this.round.grid[r][c]);
      const at = (r >= 0 && c >= 0 && r < this.round.rows && c < this.round.cols) ? this.wordAt[r][c] : null;
      if (!at) return;
      this.select(at[dir] !== undefined ? at[dir] : (at.across !== undefined ? at.across : at.down), [r, c]);
      this.cell(r, c).focus();
      return;
    }
    if (e.key && e.key.length === 1) {
      const letter = wordSearchKey(e.key);
      if (/^[A-ZÑ]$/.test(letter)) {
        e.preventDefault();
        this.type(letter);
      }
    }
  }
}

registerEngine('crossword', CrosswordEngine);
