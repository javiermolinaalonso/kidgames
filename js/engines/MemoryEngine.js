/* ==========================================================================
   ColeJuegos · Motor "memory"
   ========================================================================== */

/**
 * MemoryEngine - Memory de parejas: las cartas están boca abajo; se levantan de dos en
 * dos y, si forman pareja, se quedan descubiertas. Equivocarse no es un fallo: las
 * estrellas dependen de los intentos frente al número de parejas (umbrales `stars`).
 *
 * - Vista previa opcional (`preview` en segundos): al empezar se ven todas las cartas
 *   y luego se tapan. Tocar una carta durante la vista previa la termina antes.
 * - Con dos cartas levantadas el tablero se bloquea. Si no son pareja se tapan solas
 *   tras ~1 s (o al tocar otra carta, para no esperar).
 * - Pareja: se queda descubierta con animación y sonido, se lee en voz alta y aparece
 *   en la zona de parejas encontradas (con una frase que la explica si es de relación).
 * - Teclado: Tab o flechas para moverse e Intro o espacio para levantar.
 *
 * Formato de ronda (lo genera generateMemoryRounds en js/data/rounds.js):
 * {
 *   prompt, say, explanation, kind,
 *   pairs: [{ id, a: {html, label}, b: {html, label}, say, explain }],
 *   cards: [{ pair: 0, side: 'a' }, ...],     // ya barajadas
 *   columns: 4, preview: 2, stars: [1.5, 2.5],  // 3★ si intentos ≤ parejas×1,5; 2★ si ≤ ×2,5
 *   texts: { pairs, tries, found, preview, detail }
 * }
 */
class MemoryEngine extends GameEngine {
  constructor(game, course) {
    super(game, course);
    this.round = null;
    this.up = [];
    this.matched = new Set();
    this.tries = 0;
    this.totalTries = 0;
    this.totalPairs = 0;
    this.missTimer = null;
    this.previewTimer = null;
    this.previewing = false;
  }

  renderRound() {
    if (this.roundIndex >= this.totalRounds) {
      this.renderResults();
      return;
    }
    if (this.roundIndex === 0) { this.totalTries = 0; this.totalPairs = 0; }
    this.locked = false;
    this.attemptsThisRound = 0;
    this.up = [];
    this.matched = new Set();
    this.tries = 0;
    window.clearTimeout(this.missTimer);
    window.clearTimeout(this.previewTimer);
    this.missTimer = null;
    this.updateProgress();

    const round = this.game.rounds[this.roundIndex];
    this.round = round;
    const cards = round.cards.map((card, i) => {
      const content = round.pairs[card.pair][card.side];
      return `<button class="mem-card" type="button" data-i="${i}" data-pair="${card.pair}" aria-label="${this.cardLabel(i)}">
          <span class="mem-inner">
            <span class="mem-face mem-back" aria-hidden="true"><span class="mem-q">?</span></span>
            <span class="mem-face mem-front${content.text && content.html.includes('mem-img') ? ' has-both' : ''}${content.text && !content.html.includes('mem-img') ? ' is-text' : ''}" aria-hidden="true">${content.html}</span>
          </span>
        </button>`;
    }).join('');

    this.mountRound(this.roundShell({
      prompt: round.prompt,
      say: round.say || round.prompt,
      body: `<div class="mem-wrap mem-kind-${round.kind}">
          <div class="mem-counters" aria-live="polite">
            <span class="mem-counter" id="mem-pairs"></span>
            <span class="mem-counter" id="mem-tries"></span>
          </div>
          <p class="mem-preview-note" id="mem-preview-note" hidden>${Cole.escapeHTML(round.texts.preview)}</p>
          <div class="mem-board" id="mem-board" style="--cols:${round.columns}" data-count="${round.cards.length}">${cards}</div>
          <div class="mem-found" id="mem-found" hidden>
            <h3 class="mem-found-title">${Cole.escapeHTML(round.texts.found)}</h3>
            <ul class="mem-found-list" id="mem-found-list"></ul>
          </div>
        </div>`
    }), { say: round.say || round.prompt });

    this.updateCounters();
    const board = document.getElementById('mem-board');
    board.addEventListener('click', e => {
      const el = e.target.closest('.mem-card');
      if (el) this.tap(Number(el.dataset.i));
    });
    board.addEventListener('keydown', e => this.onKeyDown(e));

    if (round.preview > 0) this.startPreview(round.preview);
  }

  /* ---------- Presentación ---------- */

  card(i) {
    return this.stage().querySelector(`.mem-card[data-i="${i}"]`);
  }

  content(i) {
    const card = this.round.cards[i];
    return this.round.pairs[card.pair][card.side];
  }

  cardLabel(i) {
    const n = i + 1;
    if (this.matched && this.matched.has(this.round.cards[i].pair)) return `Carta ${n}, pareja encontrada: ${this.content(i).label}`;
    if ((this.up && this.up.includes(i)) || this.previewing) return `Carta ${n}: ${this.content(i).label}`;
    return `Carta ${n}, boca abajo`;
  }

  setFace(i, up) {
    const el = this.card(i);
    el.classList.toggle('is-up', up);
    el.querySelector('.mem-front').setAttribute('aria-hidden', up ? 'false' : 'true');
    el.setAttribute('aria-label', this.cardLabel(i));
  }

  updateCounters() {
    const fill = (text, vars) => Object.keys(vars).reduce((acc, k) => acc.split(`{${k}}`).join(vars[k]), text);
    document.getElementById('mem-pairs').textContent = fill(this.round.texts.pairs, { found: this.matched.size, total: this.round.pairs.length });
    document.getElementById('mem-tries').textContent = fill(this.round.texts.tries, { tries: this.tries });
  }

  /* ---------- Vista previa ---------- */

  startPreview(seconds) {
    this.previewing = true;
    document.getElementById('mem-board').classList.add('is-preview');
    document.getElementById('mem-preview-note').hidden = false;
    this.round.cards.forEach((_, i) => this.setFace(i, true));
    this.previewTimer = window.setTimeout(() => this.endPreview(), seconds * 1000);
  }

  endPreview() {
    if (!this.previewing) return;
    window.clearTimeout(this.previewTimer);
    this.previewing = false;
    const board = document.getElementById('mem-board');
    if (!board) return;
    board.classList.remove('is-preview');
    document.getElementById('mem-preview-note').hidden = true;
    this.round.cards.forEach((_, i) => this.setFace(i, false));
  }

  /* ---------- Jugar ---------- */

  tap(i) {
    if (this.locked) return;
    if (this.previewing) { this.endPreview(); return; }
    // dos cartas que no eran pareja: tocar cualquier carta las tapa sin esperar
    if (this.missTimer) { this.coverMiss(); return; }
    if (this.matched.has(this.round.cards[i].pair) || this.up.includes(i)) return;
    this.up.push(i);
    this.setFace(i, true);
    if (this.up.length < 2) return;

    this.tries++;
    const [x, y] = this.up;
    const pair = this.round.cards[x].pair;
    if (pair === this.round.cards[y].pair) this.match(pair, x, y);
    else this.miss(x, y);
    this.updateCounters();
  }

  match(pair, x, y) {
    this.matched.add(pair);
    this.up = [];
    [x, y].forEach(i => {
      const el = this.card(i);
      el.classList.add('is-matched', 'mem-pop');
      el.setAttribute('aria-label', this.cardLabel(i));
    });
    const p = this.round.pairs[pair];
    const found = document.getElementById('mem-found');
    found.hidden = false;
    const same = this.round.kind === 'same';
    document.getElementById('mem-found-list').insertAdjacentHTML('beforeend',
      `<li class="mem-found-item"><span class="mem-mini">${p.a.html}</span>${same ? '' : `<span class="mem-mini">${p.b.html}</span>`}${p.explain ? `<span class="mem-found-text">${Cole.escapeHTML(p.explain)}</span>` : ''}</li>`);

    if (this.matched.size === this.round.pairs.length) {
      this.totalTries += this.tries;
      this.totalPairs += this.round.pairs.length;
      const board = document.getElementById('mem-board');
      board.classList.add('is-done');
      Cole.confetti(board.parentElement);
      this.completeRound(this.round.explanation);
      return;
    }
    Cole.sfx('correct');
    Cole.speak(p.say, 'es-ES');
  }

  miss(x, y) {
    [x, y].forEach(i => this.card(i).classList.add('is-miss'));
    this.missTimer = window.setTimeout(() => this.coverMiss(), 1000);
  }

  coverMiss() {
    window.clearTimeout(this.missTimer);
    this.missTimer = null;
    this.up.forEach(i => {
      const el = this.card(i);
      if (!el) return;
      el.classList.remove('is-miss');
      this.setFace(i, false);
    });
    this.up = [];
  }

  onKeyDown(e) {
    const el = e.target.closest('.mem-card');
    if (!el) return;
    const moves = { ArrowLeft: -1, ArrowRight: 1 };
    const cols = this.visibleColumns();
    const step = moves[e.key] || (e.key === 'ArrowUp' ? -cols : e.key === 'ArrowDown' ? cols : 0);
    if (!step) return;
    e.preventDefault();
    const next = this.card(Math.min(this.round.cards.length - 1, Math.max(0, Number(el.dataset.i) + step)));
    if (next) next.focus();
  }

  /** Columnas que se ven ahora (cambian en pantallas estrechas). */
  visibleColumns() {
    const board = document.getElementById('mem-board');
    const tpl = board && window.getComputedStyle ? window.getComputedStyle(board).gridTemplateColumns : '';
    const n = tpl ? tpl.split(' ').filter(Boolean).length : 0;
    return n > 1 && !tpl.includes('repeat') ? n : this.round.columns;
  }

  /* ---------- Resultado: estrellas según los intentos ---------- */

  resultSummary() {
    const pairs = this.totalPairs || 1;
    const [three, two] = (this.round && this.round.stars) || [1.5, 2.5];
    const stars = this.totalTries <= pairs * three ? 3 : this.totalTries <= pairs * two ? 2 : 1;
    const texts = (this.round && this.round.texts) || {};
    const detail = (texts.detail || 'Has encontrado las {total} parejas en {tries} intentos.')
      .split('{total}').join(String(this.totalPairs)).split('{tries}').join(String(this.totalTries));
    return { stars, score: stars, detail };
  }
}

registerEngine('memory', MemoryEngine);
