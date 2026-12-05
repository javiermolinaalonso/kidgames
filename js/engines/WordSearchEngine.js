/* ==========================================================================
   ColeJuegos · Motor "wordsearch" (sopa de letras)
   Encuentra las palabras escondidas en una cuadrícula de letras.
   ========================================================================== */

/**
 * WordSearchEngine - Sopa de letras. Cada ronda es una cuadrícula con varias palabras
 * de un mismo tema; la lista de palabras está al lado y se tacha al encontrarlas.
 *
 * Formato de ronda (lo genera generateWordSearchRounds en js/data/rounds.js):
 * {
 *   prompt, say, explanation,
 *   theme: { id, title, img },                 // img ya resuelto a HTML
 *   size: 8, grid: [['G','A',...], ...],      // letras de la cuadrícula (size × size)
 *   words: [{ word, key, label, cells: [[fila, col], ...] }],
 *   texts: { found, wrong, hint }              // textos breves ({word} en found)
 * }
 *
 * Interacción:
 *  - Arrastrar (ratón o dedo) desde la primera letra hasta la última. La selección se
 *    ajusta a la recta más cercana (horizontal, vertical o diagonal).
 *  - O tocar la primera letra y después la última (también con teclado: flechas + Intro).
 * Una palabra cuenta si se seleccionan exactamente sus celdas, en cualquier sentido.
 * Seleccionar 3 letras o más que no son una palabra de la lista cuenta como fallo; usar
 * la pista también hace que la ronda no cuente como acierto a la primera.
 */
class WordSearchEngine extends GameEngine {
  constructor(game, course) {
    super(game, course);
    this.round = null;
    this.found = new Set();
    this.anchor = null;
    this.drag = null;
    this.suppressClick = false;
    this.toastTimer = null;
  }

  renderRound() {
    if (this.roundIndex >= this.totalRounds) {
      this.renderResults();
      return;
    }
    this.locked = false;
    this.attemptsThisRound = 0;
    this.found = new Set();
    this.anchor = null;
    this.drag = null;
    window.clearTimeout(this.toastTimer);
    this.updateProgress();

    const round = this.game.rounds[this.roundIndex];
    this.round = round;
    const n = round.size;
    const rows = round.grid.map((row, r) => `<div class="ws-row" role="row">${row.map((letter, c) =>
      `<button class="ws-cell" type="button" role="gridcell" data-r="${r}" data-c="${c}" tabindex="${r === 0 && c === 0 ? 0 : -1}" aria-label="${letter}, fila ${r + 1}, columna ${c + 1}">${letter}</button>`
    ).join('')}</div>`).join('');

    this.mountRound(this.roundShell({
      prompt: round.prompt,
      say: round.say || round.prompt,
      body: `<div class="ws-board">
          <div class="ws-grid-wrap">
            <div class="ws-grid ws-size-${n}" id="ws-grid" role="grid" aria-label="Sopa de letras de ${n} por ${n} letras">${rows}</div>
            <div class="ws-toast" id="ws-toast" role="status" aria-live="polite"></div>
          </div>
          <aside class="ws-side" aria-label="Palabras que hay que encontrar">
            <div class="ws-theme">${round.theme.img ? `<span class="ws-theme-img" aria-hidden="true">${round.theme.img}</span>` : ''}<span>${round.theme.title}</span></div>
            <p class="ws-count" id="ws-count">0 de ${round.words.length} encontradas</p>
            <ul class="ws-list" id="ws-list">
              ${round.words.map(w => `<li class="ws-word" data-word="${w.key}"><span class="ws-word-text">${w.label}</span></li>`).join('')}
            </ul>
            <button class="btn btn-ghost ws-hint-btn" type="button" id="ws-hint"><span aria-hidden="true">💡</span> Pista</button>
          </aside>
        </div>`
    }), { say: round.say || round.prompt });

    const grid = document.getElementById('ws-grid');
    grid.addEventListener('pointerdown', e => this.onPointerDown(e));
    grid.addEventListener('pointermove', e => this.onPointerMove(e));
    grid.addEventListener('pointerup', e => this.onPointerUp(e));
    grid.addEventListener('pointercancel', () => this.cancelDrag());
    grid.addEventListener('click', e => this.onClick(e));
    grid.addEventListener('keydown', e => this.onKeyDown(e));
    document.getElementById('ws-hint').addEventListener('click', () => this.giveHint());
  }

  /* ---------- Celdas y líneas ---------- */

  cell(r, c) {
    return this.stage().querySelector(`.ws-cell[data-r="${r}"][data-c="${c}"]`);
  }

  pos(el) {
    return [Number(el.dataset.r), Number(el.dataset.c)];
  }

  /**
   * Celdas en línea recta desde `from` hacia `to`, ajustadas a la dirección más cercana
   * de las 8 posibles y recortadas al borde de la cuadrícula.
   */
  snapLine(from, to) {
    const [r0, c0] = from, [r1, c1] = to;
    const dr = r1 - r0, dc = c1 - c0;
    if (!dr && !dc) return [[r0, c0]];
    const angle = Math.round(Math.atan2(dr, dc) / (Math.PI / 4)) * (Math.PI / 4);
    const sr = Math.round(Math.sin(angle)), sc = Math.round(Math.cos(angle));
    const len = Math.max(Math.abs(dr), Math.abs(dc));
    const cells = [];
    for (let i = 0; i <= len; i++) {
      const r = r0 + sr * i, c = c0 + sc * i;
      if (r < 0 || c < 0 || r >= this.round.size || c >= this.round.size) break;
      cells.push([r, c]);
    }
    return cells;
  }

  preview(cells) {
    this.stage().querySelectorAll('.ws-cell.is-selecting').forEach(el => el.classList.remove('is-selecting'));
    (cells || []).forEach(([r, c]) => this.cell(r, c).classList.add('is-selecting'));
  }

  sameCells(a, b) {
    if (a.length !== b.length) return false;
    const set = new Set(a.map(([r, c]) => `${r},${c}`));
    return b.every(([r, c]) => set.has(`${r},${c}`));
  }

  /* ---------- Arrastrar ---------- */

  onPointerDown(e) {
    const el = e.target.closest('.ws-cell');
    this.suppressClick = false;
    if (this.locked || !el || (e.pointerType === 'mouse' && e.button !== 0)) return;
    e.preventDefault();
    // la cuadrícula recibe el resto del gesto aunque el dedo salga de ella
    try { e.currentTarget.setPointerCapture(e.pointerId); } catch (err) { /* sin captura */ }
    this.drag = { start: this.pos(el), end: this.pos(el), moved: false };
  }

  onPointerMove(e) {
    if (!this.drag) return;
    const hit = document.elementFromPoint(e.clientX, e.clientY);
    const el = hit && hit.closest('.ws-cell');
    if (!el) return;
    const end = this.pos(el);
    if (end[0] === this.drag.end[0] && end[1] === this.drag.end[1]) return;
    this.drag.end = end;
    this.drag.moved = true;
    this.clearAnchor();
    this.preview(this.snapLine(this.drag.start, end));
  }

  onPointerUp() {
    if (!this.drag) return;
    const { start, end, moved } = this.drag;
    this.drag = null;
    if (!moved) return; // un toque: lo gestiona el click
    this.suppressClick = true;
    this.preview(null);
    this.select(this.snapLine(start, end));
  }

  cancelDrag() {
    this.drag = null;
    this.preview(null);
  }

  /* ---------- Tocar primera y última letra (y teclado) ---------- */

  onClick(e) {
    const el = e.target.closest('.ws-cell');
    if (this.suppressClick) { this.suppressClick = false; return; }
    if (this.locked || !el) return;
    if (!this.anchor) {
      this.anchor = this.pos(el);
      el.classList.add('is-anchor');
      return;
    }
    const [ar, ac] = this.anchor;
    const target = this.pos(el);
    this.clearAnchor();
    if (ar === target[0] && ac === target[1]) return;
    this.select(this.snapLine([ar, ac], target));
  }

  clearAnchor() {
    if (!this.anchor) return;
    const el = this.cell(this.anchor[0], this.anchor[1]);
    if (el) el.classList.remove('is-anchor');
    this.anchor = null;
  }

  onKeyDown(e) {
    const moves = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] };
    const el = e.target.closest('.ws-cell');
    if (!el || !moves[e.key]) return;
    e.preventDefault();
    const [r, c] = this.pos(el);
    const n = this.round.size;
    const next = this.cell(Math.min(n - 1, Math.max(0, r + moves[e.key][0])), Math.min(n - 1, Math.max(0, c + moves[e.key][1])));
    el.tabIndex = -1;
    next.tabIndex = 0;
    next.focus();
  }

  /* ---------- Resolver una selección ---------- */

  select(cells) {
    if (this.locked || cells.length < 2) return;
    const word = this.round.words.find(w => !this.found.has(w.key) && this.sameCells(w.cells, cells));
    if (word) {
      this.markFound(word);
      return;
    }
    if (this.round.words.some(w => this.sameCells(w.cells, cells))) return; // ya encontrada
    cells.forEach(([r, c]) => {
      const el = this.cell(r, c);
      el.classList.remove('is-wrong');
      void el.offsetWidth;
      el.classList.add('is-wrong');
    });
    if (cells.length < 3) return; // selecciones muy cortas: probablemente sin querer
    this.registerMistake();
    this.showHint(this.round.texts.wrong);
  }

  markFound(word) {
    this.found.add(word.key);
    const color = (this.found.size - 1) % 6;
    word.cells.forEach(([r, c], i) => {
      const el = this.cell(r, c);
      el.classList.remove('is-wrong', 'is-hint', 'ws-pop');
      void el.offsetWidth;
      el.classList.add('is-found', `ws-c${color}`, 'ws-pop');
      el.style.setProperty('--i', String(i));
    });
    const item = this.stage().querySelector(`.ws-word[data-word="${word.key}"]`);
    item.classList.add('is-found', `ws-c${color}`);
    item.setAttribute('aria-label', `${word.label}, encontrada`);
    document.getElementById('ws-count').textContent = `${this.found.size} de ${this.round.words.length} encontradas`;
    const slot = document.getElementById('feedback-slot');
    if (slot) slot.innerHTML = '';
    this.toast(this.round.texts.found.split('{word}').join(word.label));

    if (this.found.size === this.round.words.length) {
      document.getElementById('ws-grid').classList.add('is-done');
      document.getElementById('ws-hint').disabled = true;
      this.completeRound(this.round.explanation);
    } else {
      Cole.sfx('correct');
      Cole.speak(word.word, 'es-ES');
    }
  }

  toast(text) {
    const el = document.getElementById('ws-toast');
    if (!el) return;
    el.textContent = text;
    el.classList.remove('is-on');
    void el.offsetWidth;
    el.classList.add('is-on');
    window.clearTimeout(this.toastTimer);
    this.toastTimer = window.setTimeout(() => el.classList.remove('is-on'), 1800);
  }

  giveHint() {
    if (this.locked) return;
    const word = this.round.words.find(w => !this.found.has(w.key));
    if (!word) return;
    this.attemptsThisRound++;
    const [r, c] = word.cells[0];
    const el = this.cell(r, c);
    el.classList.remove('is-hint');
    void el.offsetWidth;
    el.classList.add('is-hint');
    Cole.speak(this.round.texts.hint, 'es-ES');
    this.toast(this.round.texts.hint);
  }
}

registerEngine('wordsearch', WordSearchEngine);
