/* ==========================================================================
   ColeJuegos · Motor "program"
   Robot de suelo programable: primero se escribe el programa entero y después
   se ejecuta paso a paso.
   ========================================================================== */

/**
 * ProgramEngine - El niño escribe un programa con botones de instrucciones y pulsa
 * «¡Adelante!» para ver cómo el robot lo ejecuta casilla a casilla, recogiendo los
 * objetos del tablero. Las reglas (sin repetir casilla, límite de movimientos, choque
 * con obstáculos o bordes) y el buscador del máximo alcanzable son funciones puras de
 * js/data/rounds.js (runProgram, programMaxCoins…), comunes a todas las temáticas.
 *
 * Formato de ronda (lo genera generateProgramRounds):
 * {
 *   prompt, say, explanation,
 *   controls: 'absolute' | 'relative',      // flechas ↑ ↓ ← → o avanza/retrocede/giros
 *   board: { size, start: {x, y, dir}, coins: [[x, y]…], walls: [[x, y]…], maxMoves, goal?: [x, y] },
 *   max,                                      // objetos que se pueden recoger como máximo
 *   repeat,                                   // multiplicador máximo de una ficha (1 = sin bucles)
 *   sprites: { robot, item, wall, goal? },    // HTML ya resuelto de la temática
 *   texts                                     // config.program.texts del JSON
 * }
 *
 * - «Otra vez» repite el mismo tablero con el mismo programa para corregirlo. No resta:
 *   de cada tablero cuenta el mejor intento.
 * - Estrellas: objetos recogidos frente al máximo alcanzable de los tableros de la partida
 *   (3 = el máximo; 2 = al menos el 60 %; 1 en otro caso, como el resto de juegos).
 * - Con teclado: los botones se usan con Tab y Enter, y además las flechas añaden
 *   instrucciones y Retroceso borra la última mientras se escribe el programa.
 * - Con repetición (repeat > 1, bucles): al pulsar una ficha se abre un selector ×1…×repeat
 *   (y «Quitar paso»); con teclado, las cifras 1…repeat cambian las veces de la última ficha.
 *   Las fichas son entonces { instr, times }; sin repetición siguen siendo texto.
 * - Con meta (board.goal), lo recogido solo cuenta si el robot termina el programa en ella.
 */
const PROGRAM_ICONS = {
  up: '↑', down: '↓', left: '←', right: '→',
  forward: '↑', back: '↓', turnLeft: '↺', turnRight: '↻'
};
const PROGRAM_KEYS = {
  absolute: { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right' },
  relative: { ArrowUp: 'forward', ArrowDown: 'back', ArrowLeft: 'turnLeft', ArrowRight: 'turnRight' }
};

class ProgramEngine extends GameEngine {
  constructor(game, course) {
    super(game, course);
    this.round = null;
    this.program = [];
    this.best = [];
    this.stepMs = 450;
    this.timer = null;
    this.onDocKey = e => this.onKeyDown(e);
  }

  renderRound() {
    if (this.roundIndex >= this.totalRounds) {
      this.renderResults();
      return;
    }
    if (this.roundIndex === 0) this.best = Array(this.totalRounds).fill(0);
    window.clearTimeout(this.timer);
    this.locked = false;
    this.attemptsThisRound = 0;
    this.updateProgress();
    const round = this.game.rounds[this.roundIndex];
    this.round = round;
    this.program = [];
    this.editing = -1;
    this.running = false;
    this.done = false;
    const { board, texts: t, controls } = round;
    const n = board.size;

    const cells = [];
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const isWall = board.walls.some(p => p[0] === x && p[1] === y);
      const isCoin = board.coins.some(p => p[0] === x && p[1] === y);
      const isStart = board.start.x === x && board.start.y === y;
      const isGoal = !!board.goal && board.goal[0] === x && board.goal[1] === y;
      const inner = isWall ? round.sprites.wall : isCoin ? `<span class="prg-item">${round.sprites.item}</span>` : isGoal ? `<span class="prg-goal">${round.sprites.goal || ''}</span>` : '';
      cells.push(`<div class="prg-cell${isWall ? ' is-wall' : ''}${isCoin ? ' is-coin' : ''}${isStart ? ' is-start' : ''}${isGoal ? ' is-goal' : ''}" data-x="${x}" data-y="${y}">${inner}</div>`);
    }
    const keys = PROGRAM_SETS[controls].map(instr =>
      `<button class="prg-key prg-key-${instr}" type="button" data-instr="${instr}" aria-label="${Cole.escapeHTML(t.add.split('{label}').join(t.instructions[instr]))}"><span class="prg-key-icon" aria-hidden="true">${PROGRAM_ICONS[instr]}</span><span class="prg-key-label">${t.instructions[instr]}</span></button>`
    ).join('');

    const repeat = this.repeatMax();
    const timesPanel = repeat > 1 ? `<div class="prg-times" id="prg-times" role="group" aria-labelledby="prg-times-title" hidden>
              <p class="prg-times-title" id="prg-times-title"></p>
              <div class="prg-times-opts">${Array.from({ length: repeat }, (_, i) => `<button class="prg-times-opt" type="button" data-times="${i + 1}" aria-label="${Cole.escapeHTML(t.timesOption.split('{times}').join(String(i + 1)))}">×${i + 1}</button>`).join('')}</div>
              <div class="prg-times-more">
                <button class="btn btn-ghost prg-times-remove" type="button" id="prg-times-remove">${Cole.escapeHTML(t.removeStep)}</button>
                <button class="btn btn-ghost prg-times-close" type="button" id="prg-times-close">${Cole.escapeHTML(t.closeTimes)}</button>
              </div>
            </div>` : '';

    this.mountRound(this.roundShell({
      prompt: round.prompt,
      say: round.say || round.prompt,
      body: `<div class="prg-wrap prg-${controls}">
          <div class="prg-board-col">
            <div class="prg-board" id="prg-board" style="--n:${n}" role="img" aria-label="${Cole.escapeHTML(this.boardLabel())}" data-size="${n}" data-moves="${board.maxMoves}" data-controls="${controls}" data-repeat="${repeat}">
              <div class="prg-cells" aria-hidden="true">${cells.join('')}</div>
              <div class="prg-robot" id="prg-robot" aria-hidden="true"><span class="prg-robot-body">${round.sprites.robot}</span><span class="prg-robot-dir"></span></div>
            </div>
            <p class="prg-score"><span>${Cole.escapeHTML(t.collected)}</span> <strong id="prg-got">0</strong></p>
          </div>
          <div class="prg-side">
            <p class="prg-counter" id="prg-counter" aria-live="polite"></p>
            <ol class="prg-program" id="prg-program" aria-label="${Cole.escapeHTML(t.program)}"></ol>
            ${timesPanel}
            <div class="prg-pad" id="prg-pad" role="group" aria-label="${Cole.escapeHTML(t.pad)}">${keys}</div>
            <div class="prg-edit">
              <button class="btn btn-ghost prg-undo" type="button" id="prg-undo">${Cole.escapeHTML(t.undo)}</button>
              <button class="btn btn-ghost prg-clear" type="button" id="prg-clear">${Cole.escapeHTML(t.clear)}</button>
            </div>
            <div class="prg-actions">
              <button class="btn btn-primary btn-lg prg-run" type="button" id="prg-run">${Cole.escapeHTML(t.run)} <span aria-hidden="true">▶</span></button>
              <button class="btn btn-ghost prg-skip" type="button" id="prg-skip" hidden>${Cole.escapeHTML(t.skip)}</button>
            </div>
            <p class="prg-msg" id="prg-msg" aria-live="polite">${Cole.escapeHTML(t.idle)}</p>
          </div>
        </div>`
    }), { say: round.say || round.prompt });

    document.getElementById('prg-pad').addEventListener('click', e => {
      const key = e.target.closest('.prg-key');
      if (key && !key.disabled) this.add(key.dataset.instr);
    });
    document.getElementById('prg-program').addEventListener('click', e => {
      const tile = e.target.closest('.prg-tile');
      if (!tile || tile.disabled) return;
      if (this.repeatMax() > 1) this.openTimes(Number(tile.dataset.index));
      else this.removeAt(Number(tile.dataset.index));
    });
    if (repeat > 1) {
      document.getElementById('prg-times').addEventListener('click', e => {
        const opt = e.target.closest('.prg-times-opt');
        if (opt) this.setTimes(this.editing, Number(opt.dataset.times), true);
      });
      document.getElementById('prg-times-remove').addEventListener('click', () => {
        const index = this.editing;
        this.closeTimes(false);
        this.removeAt(index, true);
      });
      document.getElementById('prg-times-close').addEventListener('click', () => this.closeTimes(true));
    }
    document.getElementById('prg-undo').addEventListener('click', () => this.removeAt(this.program.length - 1));
    document.getElementById('prg-clear').addEventListener('click', () => this.clear());
    document.getElementById('prg-run').addEventListener('click', () => this.run());
    document.getElementById('prg-skip').addEventListener('click', () => this.skip());
    document.removeEventListener('keydown', this.onDocKey);
    document.addEventListener('keydown', this.onDocKey);
    this.resetBoard();
    this.renderProgram();
  }

  /* ---------- Presentación ---------- */

  /** Multiplicador máximo de una ficha en esta ronda (1 = sin bucles). */
  repeatMax() {
    return Math.max(1, (this.round && this.round.repeat) || 1);
  }

  dirName(dir) {
    return this.round.texts.dirs[dir];
  }

  boardLabel() {
    const { board, texts: t, controls } = this.round;
    const pos = ([x, y]) => t.cell.split('{row}').join(String(y + 1)).split('{col}').join(String(x + 1));
    const fill = (text, vars) => Object.keys(vars).reduce((acc, k) => acc.split(`{${k}}`).join(vars[k]), text);
    return fill(t.boardLabel, {
      goal: board.goal ? pos(board.goal) : '-',
      n: String(board.size),
      start: pos([board.start.x, board.start.y]) + (controls === 'relative' ? `, ${t.facing} ${this.dirName(board.start.dir)}` : ''),
      items: board.coins.map(pos).join('; '),
      walls: board.walls.map(pos).join('; ') || '-'
    });
  }

  cell(x, y) {
    return this.stage().querySelector(`.prg-cell[data-x="${x}"][data-y="${y}"]`);
  }

  placeRobot(state) {
    const robot = document.getElementById('prg-robot');
    robot.style.setProperty('--x', state.x);
    robot.style.setProperty('--y', state.y);
    robot.dataset.dir = state.dir;
    robot.dataset.x = String(state.x);
    robot.dataset.y = String(state.y);
  }

  /** Robot en la salida, monedas en su sitio y sin huellas. */
  resetBoard() {
    const { board } = this.round;
    this.stage().querySelectorAll('.prg-cell').forEach(el => {
      el.classList.remove('is-trail', 'is-crash', 'is-collected', 'is-here', 'is-reached');
      delete el.dataset.step;
    });
    const robot = document.getElementById('prg-robot');
    robot.classList.remove('is-bump', 'is-stopped');
    this.placeRobot(board.start);
    this.cell(board.start.x, board.start.y).classList.add('is-trail');
    this.got = 0;
    document.getElementById('prg-got').textContent = '0';
  }

  renderProgram() {
    const { board, texts: t } = this.round;
    const editable = !this.running && !this.done;
    const repeat = this.repeatMax() > 1;
    const tiles = this.program.map((entry, i) => {
      const { instr, times } = programStep(entry);
      const label = (repeat ? t.tileRepeat : t.tile).split('{n}').join(String(i + 1)).split('{label}').join(t.instructions[instr]).split('{times}').join(String(times));
      const badge = repeat && times > 1 ? `<span class="prg-tile-times" aria-hidden="true">×${times}</span>` : '';
      return `<li class="prg-step"><button class="prg-tile prg-tile-${instr}${times > 1 ? ' has-times' : ''}" type="button" data-index="${i}" data-instr="${instr}" data-times="${times}"${editable ? '' : ' disabled'} aria-label="${Cole.escapeHTML(label)}"><span aria-hidden="true">${PROGRAM_ICONS[instr]}</span>${badge}</button></li>`;
    });
    const slots = Array.from({ length: board.maxMoves - this.program.length }, () => '<li class="prg-slot" aria-hidden="true"></li>');
    document.getElementById('prg-program').innerHTML = tiles.concat(slots).join('');
    document.getElementById('prg-counter').textContent = t.counter.split('{used}').join(String(this.program.length)).split('{max}').join(String(board.maxMoves));
    const full = !programCanAdd(this.program, board.maxMoves);
    this.stage().querySelectorAll('.prg-key').forEach(key => { key.disabled = !editable || full; });
    document.getElementById('prg-undo').disabled = !editable || !this.program.length;
    document.getElementById('prg-clear').disabled = !editable || !this.program.length;
    document.getElementById('prg-run').disabled = !editable || !this.program.length;
    document.getElementById('prg-counter').classList.toggle('is-full', full);
  }

  setMessage(text, state = '') {
    const msg = document.getElementById('prg-msg');
    msg.textContent = text;
    msg.className = `prg-msg${state ? ` is-${state}` : ''}`;
  }

  /* ---------- Escribir el programa ---------- */

  add(instr) {
    if (this.running || this.done || !PROGRAM_SETS[this.round.controls].includes(instr)) return;
    if (!programCanAdd(this.program, this.round.board.maxMoves)) {
      this.setMessage(this.round.texts.full, 'warn');
      return;
    }
    this.program.push(this.repeatMax() > 1 ? { instr, times: 1 } : instr);
    Cole.sfx('click');
    this.renderProgram();
    this.setMessage(programCanAdd(this.program, this.round.board.maxMoves) ? this.round.texts.idle : this.round.texts.full);
  }

  removeAt(index, keepFocus = false) {
    if (this.running || this.done || index < 0 || index >= this.program.length) return;
    this.closeTimes(false);
    this.program.splice(index, 1);
    this.renderProgram();
    this.setMessage(this.round.texts.idle);
    // el foco no se pierde al quitar una ficha: pasa a la siguiente o a los botones
    const next = this.stage().querySelector(`.prg-tile[data-index="${Math.min(index, this.program.length - 1)}"]`);
    const focusTarget = next || this.stage().querySelector('.prg-key:not([disabled])');
    const active = document.activeElement;
    if (focusTarget && (keepFocus || (active && active.closest && !active.closest('.prg-edit')))) focusTarget.focus();
  }

  /* ---------- Repetición (bucles): selector ×1…×repeat de una ficha ---------- */

  openTimes(index) {
    if (this.running || this.done || this.repeatMax() < 2 || index < 0 || index >= this.program.length) return;
    const t = this.round.texts;
    const { instr, times } = programStep(this.program[index]);
    this.editing = index;
    const panel = document.getElementById('prg-times');
    document.getElementById('prg-times-title').textContent = t.timesTitle.split('{n}').join(String(index + 1)).split('{label}').join(t.instructions[instr]);
    panel.querySelectorAll('.prg-times-opt').forEach(opt => opt.setAttribute('aria-pressed', String(Number(opt.dataset.times) === times)));
    panel.hidden = false;
    this.stage().querySelectorAll('.prg-tile').forEach(el => el.classList.toggle('is-editing', Number(el.dataset.index) === index));
    const current = panel.querySelector(`.prg-times-opt[data-times="${times}"]`);
    if (current) current.focus();
  }

  closeTimes(focusTile = true) {
    const panel = document.getElementById('prg-times');
    const index = this.editing;
    this.editing = -1;
    if (!panel || panel.hidden) return;
    panel.hidden = true;
    this.stage().querySelectorAll('.prg-tile.is-editing').forEach(el => el.classList.remove('is-editing'));
    const tile = focusTile && this.stage().querySelector(`.prg-tile[data-index="${index}"]`);
    if (tile) tile.focus();
  }

  /** Cambia las veces que se repite una ficha (cuenta igual: un solo movimiento). */
  setTimes(index, times, close = false) {
    if (this.running || this.done || index < 0 || index >= this.program.length) return;
    const max = this.repeatMax();
    if (max < 2 || !Number.isInteger(times) || times < 1 || times > max) return;
    const { instr } = programStep(this.program[index]);
    this.program[index] = { instr, times };
    Cole.sfx('click');
    this.renderProgram();
    if (close) this.closeTimes(true);
    else if (this.editing === index) this.openTimes(index);
  }

  clear() {
    if (this.running || this.done) return;
    this.closeTimes(false);
    this.program = [];
    this.renderProgram();
    this.setMessage(this.round.texts.idle);
  }

  /* ---------- Ejecutar ---------- */

  run() {
    if (this.running || this.done) return;
    if (!this.program.length) {
      this.setMessage(this.round.texts.empty, 'warn');
      return;
    }
    this.closeTimes(false);
    this.result = runProgram(this.round.board, this.program);
    this.running = true;
    this.cursor = 0;
    this.resetBoard();
    this.renderProgram();
    document.getElementById('prg-run').hidden = true;
    const skip = document.getElementById('prg-skip');
    skip.hidden = false;
    skip.focus();
    this.setMessage(this.round.texts.running);
    Cole.sfx('click');
    this.tick();
  }

  /** Un paso de la animación (o, si ya no quedan, el final). */
  tick() {
    if (!this.running) return;
    if (this.cursor < this.result.steps.length) {
      this.showStep(this.result.steps[this.cursor]);
      this.cursor++;
      this.timer = window.setTimeout(() => this.tick(), this.stepMs);
    } else {
      this.finish();
    }
  }

  showStep(step) {
    this.stage().querySelectorAll('.prg-tile').forEach(el => el.classList.toggle('is-current', Number(el.dataset.index) === step.index));
    this.placeRobot(step);
    if (step.moved) {
      const el = this.cell(step.x, step.y);
      el.classList.add('is-trail');
      el.dataset.step = String(step.index + 1);
    }
    if (step.coin >= 0) {
      const [x, y] = this.round.board.coins[step.coin];
      this.cell(x, y).classList.add('is-collected');
      this.got++;
      document.getElementById('prg-got').textContent = String(this.got);
      Cole.sfx('correct');
    }
  }

  /** «Ver el final»: termina la animación de golpe. */
  skip() {
    if (!this.running) return;
    window.clearTimeout(this.timer);
    while (this.cursor < this.result.steps.length) this.showStep(this.result.steps[this.cursor++]);
    this.finish();
  }

  finish() {
    if (!this.running) return;
    window.clearTimeout(this.timer);
    this.running = false;
    this.done = true;
    const { texts: t, max } = this.round;
    const { stop } = this.result;
    const goal = this.round.board.goal;
    const robot = document.getElementById('prg-robot');
    let stopText = '';
    if (stop) {
      robot.classList.add('is-stopped');
      const crash = this.cell(stop.x, stop.y);
      if (crash) crash.classList.add('is-crash');
      if (stop.reason === 'edge' || stop.reason === 'wall') {
        const at = programApply(this.result.end, programStep(this.program[stop.index]).instr);
        robot.dataset.bump = at.x > this.result.end.x ? 'right' : at.x < this.result.end.x ? 'left' : at.y > this.result.end.y ? 'down' : 'up';
        robot.classList.remove('is-bump');
        void robot.offsetWidth;
        robot.classList.add('is-bump');
      }
      stopText = `${t.stops[stop.reason] || ''} `;
      Cole.sfx('wrong');
    }
    if (goal && !this.result.atGoal) stopText += `${t.noGoal || ''} `;
    if (goal && this.result.atGoal) this.cell(goal[0], goal[1]).classList.add('is-reached');
    const got = this.result.score;
    if (this.attemptsThisRound === 0 && got >= max) this.firstTryCorrect++;
    this.attemptsThisRound++;
    this.best[this.roundIndex] = Math.max(this.best[this.roundIndex] || 0, got);
    document.getElementById('prg-skip').hidden = true;
    const run = document.getElementById('prg-run');
    run.hidden = false;
    this.renderProgram();
    const errorTile = stop && this.stage().querySelector(`.prg-tile[data-index="${stop.index}"]`);
    if (errorTile) errorTile.classList.add('is-error');

    const fill = text => text.split('{got}').join(String(got)).split('{max}').join(String(max));
    const summary = got >= max ? fill(t.resultAll) : fill(t.result);
    const text = `${stopText}${summary}`;
    this.setMessage('');   // el resultado se lee en el recuadro de abajo (sin repetirlo)
    const slot = document.getElementById('feedback-slot');
    const nextLabel = this.isLastRound() ? 'Ver resultado' : 'Siguiente';
    slot.innerHTML = `<div class="feedback feedback--${got >= max ? 'ok' : 'hint'} prg-result" role="status" data-got="${got}" data-max="${max}">
        <span class="feedback-icon" aria-hidden="true">${got >= max ? '🎉' : '💡'}</span>
        <p>${Cole.escapeHTML(text)}${got >= max ? ` ${Cole.escapeHTML(this.round.explanation)}` : ''}</p>
        <div class="prg-result-actions">
          <button class="btn btn-ghost" type="button" id="prg-retry">${Cole.escapeHTML(t.retry)} <span aria-hidden="true">↻</span></button>
          <button class="btn btn-primary" type="button" id="next-round">${nextLabel} <span aria-hidden="true">→</span></button>
        </div>
      </div>`;
    document.getElementById('prg-retry').addEventListener('click', () => this.retry());
    document.getElementById('next-round').addEventListener('click', () => {
      window.clearTimeout(this.timer);
      this.nextRound();
    });
    if (got >= max) {
      Cole.sfx('win');
      Cole.confetti(document.getElementById('prg-board').parentElement);
    }
    Cole.speak(text, 'es-ES');
    document.getElementById('next-round').focus();
  }

  /** «Otra vez»: el mismo tablero, con el programa escrito para poder corregirlo. */
  retry() {
    if (this.running) return;
    this.done = false;
    this.resetBoard();
    this.stage().querySelectorAll('.prg-tile.is-error').forEach(el => el.classList.remove('is-error'));
    document.getElementById('feedback-slot').innerHTML = '';
    this.renderProgram();
    this.setMessage(this.round.texts.idle);
    const first = this.stage().querySelector('.prg-key:not([disabled])') || document.getElementById('prg-clear');
    if (first) first.focus();
  }

  onKeyDown(e) {
    if (!document.getElementById('prg-board')) {
      document.removeEventListener('keydown', this.onDocKey);
      return;
    }
    if (this.running || this.done || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.target && e.target.closest && e.target.closest('input, textarea, select, [contenteditable="true"]')) return;
    const modal = document.getElementById('cole-modal');
    if (modal && !modal.hidden) return;
    const repeat = this.repeatMax();
    if (repeat > 1) {
      const panel = document.getElementById('prg-times');
      const open = panel && !panel.hidden;
      if (open && e.key === 'Escape') { e.preventDefault(); this.closeTimes(true); return; }
      if (/^[1-9]$/.test(e.key) && Number(e.key) <= repeat) {
        e.preventDefault();
        this.setTimes(open ? this.editing : this.program.length - 1, Number(e.key), open);
        return;
      }
      if (open) return;
    }
    const instr = PROGRAM_KEYS[this.round.controls][e.key];
    if (instr) {
      e.preventDefault();
      this.add(instr);
    } else if (e.key === 'Backspace') {
      e.preventDefault();
      this.removeAt(this.program.length - 1);
    }
  }

  /* ---------- Resultado: objetos recogidos frente al máximo alcanzable ---------- */

  resultSummary() {
    const rounds = this.game.rounds;
    const max = rounds.reduce((sum, r) => sum + (r.max || 0), 0);
    const got = rounds.reduce((sum, r, i) => sum + Math.min(this.best[i] || 0, r.max || 0), 0);
    const stars = max && got >= max ? 3 : max && got / max >= 0.6 ? 2 : 1;
    const t = (rounds[0] && rounds[0].texts) || {};
    const detail = (t.detail || 'Has recogido {got} de {max} monedas posibles.')
      .split('{got}').join(String(got)).split('{max}').join(String(max)).split('{n}').join(String(rounds.length));
    return { stars, score: got, detail };
  }
}

registerEngine('program', ProgramEngine);
