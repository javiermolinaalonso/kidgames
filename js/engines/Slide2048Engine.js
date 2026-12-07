/* ==========================================================================
   ColeJuegos · Motor "slide2048"
   ========================================================================== */

/**
 * Slide2048Engine - 2048: las fichas se deslizan y las iguales se suman al chocar.
 * La lógica pura (move2048, spawn2048, canMove2048) vive en js/data/rounds.js.
 *
 * - Se juega con botones en cruz bajo el tablero, con las flechas (o WASD) y
 *   arrastrando o deslizando sobre el tablero (Pointer Events, umbral de 30 px).
 * - Cada orden nueva da por terminada la animación anterior antes de moverse:
 *   las animaciones no se mezclan y no se pierde ninguna orden.
 * - «Ver sumas» muestra la operación de cada fusión (y en 1º-2º se lee en voz alta).
 * - Meta del curso: felicitación con «Seguir jugando» o «Terminar». Sin movimientos:
 *   mensaje positivo. Estrellas según la ficha más alta frente a la meta.
 *
 * Formato de ronda (lo genera generateSlide2048Rounds):
 * { prompt, say, explanation, size, target, fourChance, showSums, speakSums, stars: [3★, 2★], texts }
 */
const SLIDE2048_KEYS = {
  ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down',
  a: 'left', d: 'right', w: 'up', s: 'down', A: 'left', D: 'right', W: 'up', S: 'down'
};

class Slide2048Engine extends GameEngine {
  constructor(game, course) {
    super(game, course);
    this.round = null;
    this.rng = Math.random;
    this.onDocKey = e => this.onKeyDown(e);
  }

  renderRound() {
    if (this.roundIndex >= this.totalRounds) {
      this.renderResults();
      return;
    }
    this.round = this.game.rounds[this.roundIndex];
    this.locked = false;
    this.attemptsThisRound = 0;
    this.updateProgress();
    const t = this.round.texts;
    const n = this.round.size;
    const holes = Array.from({ length: n * n }, () => '<span class="s2k-hole"></span>').join('');
    const btn = (dir, label, arrow) => `<button class="s2k-dir s2k-dir-${dir}" type="button" data-dir="${dir}" aria-label="${label}">${arrow}</button>`;

    this.mountRound(this.roundShell({
      prompt: this.round.prompt,
      say: this.round.say || this.round.prompt,
      body: `<div class="s2k-wrap">
          <div class="s2k-board-wrap">
            <div class="s2k-board s2k-size-${n}" id="s2k-board" style="--n:${n}" role="application" aria-label="${Cole.escapeHTML(t.board)}" aria-describedby="s2k-status" tabindex="0">
              <div class="s2k-holes" aria-hidden="true">${holes}</div>
              <div class="s2k-tiles" id="s2k-tiles" aria-hidden="true"></div>
            </div>
            <div class="s2k-overlay" id="s2k-overlay" hidden></div>
          </div>
          <div class="s2k-side">
            <div class="s2k-score">
              <span class="s2k-stat"><span class="s2k-stat-label">${t.points}</span><strong id="s2k-points">0</strong></span>
              <span class="s2k-stat"><span class="s2k-stat-label">${t.best}</span><strong id="s2k-max">0</strong></span>
              <span class="s2k-stat"><span class="s2k-stat-label">${t.moves}</span><strong id="s2k-moves">0</strong></span>
            </div>
            <p class="s2k-goal">${Cole.escapeHTML(t.goal.split('{target}').join(String(this.round.target)))} · <span id="s2k-record"></span></p>
            <p class="s2k-status" id="s2k-status" aria-live="polite"></p>
            <div class="s2k-pad" role="group" aria-label="${Cole.escapeHTML(t.pad)}">
              ${btn('up', 'Mover arriba', '↑')}${btn('left', 'Mover a la izquierda', '←')}${btn('right', 'Mover a la derecha', '→')}${btn('down', 'Mover abajo', '↓')}
            </div>
            <div class="s2k-options">
              <label class="s2k-switch"><input type="checkbox" id="s2k-sums" ${this.round.showSums ? 'checked' : ''}> ${Cole.escapeHTML(t.sums)}</label>
              <button class="btn btn-ghost" type="button" id="s2k-restart">${Cole.escapeHTML(t.restart)}</button>
            </div>
            <div class="s2k-confirm" id="s2k-confirm" role="alertdialog" aria-labelledby="s2k-confirm-text" hidden>
              <p id="s2k-confirm-text">${Cole.escapeHTML(t.confirm)}</p>
              <div class="s2k-actions">
                <button class="btn btn-primary" type="button" id="s2k-confirm-yes">${Cole.escapeHTML(t.confirmYes)}</button>
                <button class="btn btn-ghost" type="button" id="s2k-confirm-no">${Cole.escapeHTML(t.confirmNo)}</button>
              </div>
            </div>
          </div>
        </div>`
    }), { say: this.round.say || this.round.prompt });

    const board = document.getElementById('s2k-board');
    this.stage().querySelector('.s2k-pad').addEventListener('click', e => {
      const b = e.target.closest('.s2k-dir');
      if (b) this.move(b.dataset.dir);
    });
    // deslizar o arrastrar
    board.addEventListener('pointerdown', e => { this.drag = { x: e.clientX, y: e.clientY }; });
    board.addEventListener('pointerup', e => {
      if (!this.drag) return;
      const dx = e.clientX - this.drag.x, dy = e.clientY - this.drag.y;
      this.drag = null;
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 30) return;
      this.move(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up'));
    });
    board.addEventListener('pointercancel', () => { this.drag = null; });
    document.removeEventListener('keydown', this.onDocKey);
    document.addEventListener('keydown', this.onDocKey);
    document.getElementById('s2k-restart').addEventListener('click', () => this.askRestart());
    document.getElementById('s2k-confirm-yes').addEventListener('click', () => this.newGame());
    document.getElementById('s2k-confirm-no').addEventListener('click', () => { document.getElementById('s2k-confirm').hidden = true; });
    this.newGame();
  }

  /* ---------- Estado y pintado ---------- */

  newGame() {
    const { size, fourChance } = this.round;
    document.getElementById('s2k-confirm').hidden = true;
    document.getElementById('s2k-overlay').hidden = true;
    this.board = Array.from({ length: size }, () => Array(size).fill(0));
    this.ids = this.board.map(row => row.map(() => null));
    this.tiles = new Map();
    this.nextId = 1;
    this.points = 0;
    this.moves = 0;
    this.won = false;
    this.ended = false;
    this.locked = false;
    document.getElementById('s2k-tiles').innerHTML = '';
    for (let k = 0; k < 2; k++) this.spawn(fourChance);
    this.updateScore();
    this.setStatus('');
  }

  /** Carga un tablero concreto (tests y depuración) y vuelve a pintar las fichas. */
  setBoard(board) {
    this.board = board.map(row => row.slice());
    this.ids = this.board.map(row => row.map(() => null));
    this.tiles = new Map();
    document.getElementById('s2k-tiles').innerHTML = '';
    this.board.forEach((row, r) => row.forEach((v, c) => { if (v) this.addTile(r, c, v); }));
    this.updateScore();
  }

  tileHTML(id, v) {
    return `<span class="s2k-tile s2k-v${Math.min(v, 4096)} s2k-d${String(v).length}${v === this.round.target ? ' is-target' : ''}" data-id="${id}" data-v="${v}">${v}</span>`;
  }

  place(el, r, c) {
    el.style.setProperty('--r', r);
    el.style.setProperty('--c', c);
  }

  addTile(r, c, v, cls) {
    const id = this.nextId++;
    this.ids[r][c] = id;
    document.getElementById('s2k-tiles').insertAdjacentHTML('beforeend', this.tileHTML(id, v));
    const el = this.stage().querySelector(`.s2k-tile[data-id="${id}"]`);
    this.place(el, r, c);
    if (cls) el.classList.add(cls);
    this.tiles.set(id, el);
    return el;
  }

  spawn(fourChance) {
    const res = spawn2048(this.board, fourChance, this.rng);
    if (!res) return;
    this.board = res.board;
    this.addTile(res.r, res.c, res.value, 'is-new');
  }

  /** Da por terminada la animación anterior: quita las fichas absorbidas y las clases. */
  settle() {
    this.stage().querySelectorAll('.s2k-tile.is-dying').forEach(el => el.remove());
    this.stage().querySelectorAll('.s2k-tile.is-new, .s2k-tile.is-merged').forEach(el => el.classList.remove('is-new', 'is-merged'));
    this.stage().querySelectorAll('.s2k-sum').forEach(el => el.remove());
  }

  updateScore() {
    document.getElementById('s2k-points').textContent = String(this.points);
    document.getElementById('s2k-max').textContent = String(maxTile2048(this.board));
    document.getElementById('s2k-moves').textContent = String(this.moves);
    const record = Math.max(this.readRecord(), this.points);
    document.getElementById('s2k-record').textContent = this.round.texts.record.split('{record}').join(String(record));
  }

  setStatus(text) {
    document.getElementById('s2k-status').textContent = text;
  }

  /* ---------- Récord por curso ---------- */

  recordKey() {
    return `colejuegos-2048-${this.game.id}`;
  }

  readRecord() {
    try { return (JSON.parse(localStorage.getItem(this.recordKey()) || '{}')[this.course.id]) || 0; } catch (e) { return 0; }
  }

  saveRecord() {
    try {
      const all = JSON.parse(localStorage.getItem(this.recordKey()) || '{}');
      all[this.course.id] = Math.max(all[this.course.id] || 0, this.points);
      localStorage.setItem(this.recordKey(), JSON.stringify(all));
    } catch (e) { /* sin almacenamiento: no pasa nada */ }
  }

  /* ---------- Mover ---------- */

  move(dir) {
    if (this.locked || this.ended || !this.board) return;
    if (!document.getElementById('s2k-overlay').hidden) return;
    this.settle();
    const res = move2048(this.board, dir);
    const board = document.getElementById('s2k-board');
    if (!res.moved) {
      board.classList.remove('s2k-shake');
      void board.offsetWidth;
      board.classList.add('s2k-shake');
      return;
    }
    // mover las fichas: dos que llegan a la misma casilla se fusionan
    const ids = this.board.map(row => row.map(() => null));
    res.paths.forEach(p => {
      const id = this.ids[p.from[0]][p.from[1]];
      const el = this.tiles.get(id);
      this.place(el, p.to[0], p.to[1]);
      if (ids[p.to[0]][p.to[1]]) {
        el.classList.add('is-dying');
        this.tiles.delete(id);
      } else {
        ids[p.to[0]][p.to[1]] = id;
      }
    });
    this.ids = ids;
    const showSums = document.getElementById('s2k-sums').checked;
    let biggest = null;
    res.merges.forEach(m => {
      const el = this.tiles.get(this.ids[m.r][m.c]);
      el.className = `s2k-tile s2k-v${Math.min(m.value, 4096)} s2k-d${String(m.value).length}${m.value === this.round.target ? ' is-target' : ''} is-merged`;
      el.dataset.v = String(m.value);
      el.textContent = String(m.value);
      if (showSums) {
        const half = m.value / 2;
        el.insertAdjacentHTML('beforeend', `<span class="s2k-sum">${half} + ${half} = ${m.value}</span>`);
      }
      if (!biggest || m.value > biggest.value) biggest = m;
    });
    this.board = res.board;
    this.points += res.gained;
    this.moves++;
    if (biggest && showSums && this.round.speakSums) Cole.speak(`${biggest.value / 2} más ${biggest.value / 2}, ${biggest.value}`, 'es-ES');
    if (biggest) Cole.sfx('correct');
    this.spawn(this.round.fourChance);
    this.updateScore();
    this.setStatus(biggest ? `${biggest.value / 2} + ${biggest.value / 2} = ${biggest.value}` : '');

    if (!this.won && maxTile2048(this.board) >= this.round.target) {
      this.won = true;
      this.showGoal();
    } else if (!canMove2048(this.board)) {
      this.finish(this.round.texts.full.split('{max}').join(String(maxTile2048(this.board))));
    }
  }

  showGoal() {
    const t = this.round.texts;
    const overlay = document.getElementById('s2k-overlay');
    overlay.hidden = false;
    overlay.innerHTML = `<div class="s2k-overlay-card" role="alertdialog" aria-labelledby="s2k-goal-text">
        <p class="s2k-overlay-title" id="s2k-goal-text">${Cole.escapeHTML(t.won.split('{target}').join(String(this.round.target)))}</p>
        <div class="s2k-actions">
          <button class="btn btn-primary" type="button" id="s2k-continue">${Cole.escapeHTML(t.keepPlaying)}</button>
          <button class="btn btn-ghost" type="button" id="s2k-finish">${Cole.escapeHTML(t.finish)}</button>
        </div>
      </div>`;
    Cole.confetti(document.getElementById('s2k-board').parentElement);
    Cole.sfx('win');
    Cole.speak(t.won.split('{target}').join(String(this.round.target)), 'es-ES');
    document.getElementById('s2k-continue').addEventListener('click', () => {
      overlay.hidden = true;
      if (!canMove2048(this.board)) this.finish(this.round.texts.full.split('{max}').join(String(maxTile2048(this.board))));
      else document.getElementById('s2k-board').focus();
    });
    document.getElementById('s2k-finish').addEventListener('click', () => {
      overlay.hidden = true;
      this.finish(this.round.explanation);
    });
  }

  finish(text) {
    if (this.ended) return;
    this.ended = true;
    this.saveRecord();
    this.updateScore();
    this.stage().querySelectorAll('.s2k-dir').forEach(b => { b.disabled = true; });
    document.getElementById('s2k-restart').disabled = true;
    const max = maxTile2048(this.board);
    this.completeRound(`${text} ${this.round.texts.summary.split('{points}').join(String(this.points)).split('{max}').join(String(max))}`);
  }

  askRestart() {
    if (this.ended) return;
    if (this.moves < 10) { this.newGame(); return; }
    document.getElementById('s2k-confirm').hidden = false;
    document.getElementById('s2k-confirm-no').focus();
  }

  onKeyDown(e) {
    if (!document.getElementById('s2k-board')) {
      document.removeEventListener('keydown', this.onDocKey);
      return;
    }
    const dir = SLIDE2048_KEYS[e.key];
    if (!dir || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.target && e.target.closest && e.target.closest('input[type="text"], textarea')) return;
    e.preventDefault();
    this.move(dir);
  }

  /* ---------- Resultado: estrellas según la ficha más alta ---------- */

  resultSummary() {
    const max = this.board ? maxTile2048(this.board) : 0;
    const [three, two] = (this.round && this.round.stars) || [2048, 1024];
    const stars = max >= three ? 3 : max >= two ? 2 : 1;
    const t = (this.round && this.round.texts) || {};
    const detail = (t.detail || 'Has llegado hasta el {max} con {points} puntos.')
      .split('{max}').join(String(max)).split('{points}').join(String(this.points || 0));
    return { stars, score: this.points || 0, detail };
  }
}

registerEngine('slide2048', Slide2048Engine);
