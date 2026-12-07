/* ==========================================================================
   ColeJuegos · Motor "coloring"
   ========================================================================== */

/**
 * ColoringEngine - Colorear mandalas con bote de pintura: se elige un mandala en una
 * galería y cada toque rellena una sección entera con el color elegido. No hay
 * respuestas buenas ni malas: cuando todas las secciones tienen color, se felicita.
 *
 * - La galería forma parte de la ronda (no hace falta ningún gancho en GameEngine).
 * - Repintar una sección cambia su color; Deshacer quita el último relleno.
 * - Cambiar de mandala con algo pintado pide confirmación con un aviso propio.
 * - Teclado: cada sección es enfocable; Intro o espacio pintan y las flechas pasan
 *   a la sección siguiente o anterior.
 * - Resultado: sin fallos ni pistas; resultSummary() da siempre 3 estrellas (pintar
 *   el mandala entero es completar el reto) con una frase propia.
 *
 * Formato de ronda (lo genera generateColoringRounds en js/data/rounds.js):
 * {
 *   prompt, say, explanation,
 *   options: [{ id, name, sections: [{ id, d, hole }] }],   // galería (6 mandalas)
 *   palette: [{ id, color, label }],
 *   texts: { paint, progress, undo, change, confirm, confirmYes, confirmNo, again, save, done, detail }
 * }
 */
class ColoringEngine extends GameEngine {
  constructor(game, course) {
    super(game, course);
    this.round = null;
    this.mandala = null;
    this.fills = [];
    this.undoStack = [];
    this.color = null;
    this.finished = null;
  }

  renderRound() {
    if (this.roundIndex >= this.totalRounds) {
      this.renderResults();
      return;
    }
    this.locked = false;
    this.attemptsThisRound = 0;
    this.round = this.game.rounds[this.roundIndex];
    this.updateProgress();
    this.renderGallery();
  }

  fill(text, vars) {
    return Object.keys(vars).reduce((acc, k) => acc.split(`{${k}}`).join(vars[k]), text || '');
  }

  svg(option, { painted = null, interactive = false, cls = '' } = {}) {
    const total = option.sections.length;
    const paths = option.sections.map((s, i) => {
      const color = painted && painted[i];
      const attrs = interactive
        ? ` tabindex="${i === 0 ? 0 : -1}" role="button" data-s="${i}" aria-label="${this.sectionLabel(i, total, color)}"`
        : '';
      return `<path class="clr-section${color ? ' is-painted' : ''}" d="${s.d}" fill="${color ? color.color : '#FFFDF8'}" fill-rule="evenodd"${attrs}/>`;
    }).join('');
    return `<svg class="clr-svg ${cls}" viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg"${interactive ? ` role="group" aria-label="Mandala ${Cole.escapeHTML(option.name)}"` : ' aria-hidden="true" focusable="false"'}>${paths}</svg>`;
  }

  sectionLabel(i, total, color) {
    return `Sección ${i + 1} de ${total}, ${color ? `pintada de ${color.label.toLowerCase()}` : 'sin pintar'}`;
  }

  /* ---------- Galería ---------- */

  renderGallery() {
    this.mandala = null;
    const round = this.round;
    const cards = round.options.map((o, i) => `
      <button class="clr-option" type="button" data-option-i="${i}" aria-label="Mandala ${Cole.escapeHTML(o.name)}">
        ${this.svg(o)}
        <span class="clr-option-name">${Cole.escapeHTML(o.name)}</span>
      </button>`).join('');
    this.mountRound(this.roundShell({
      prompt: round.prompt,
      say: round.say || round.prompt,
      body: `<div class="clr-gallery" id="clr-gallery">${cards}</div>`
    }), { say: round.say || round.prompt });
    document.getElementById('clr-gallery').addEventListener('click', e => {
      const el = e.target.closest('.clr-option');
      if (el) this.openMandala(Number(el.dataset.optionI));
    });
  }

  /* ---------- Pintar ---------- */

  openMandala(i) {
    const round = this.round;
    const option = round.options[i];
    this.mandala = option;
    this.fills = option.sections.map(() => null);
    this.undoStack = [];
    this.color = round.palette[0];
    this.locked = false;
    const prompt = this.fill(round.texts.paint, { name: option.name });
    const colors = round.palette.map((p, k) => `
      <button class="clr-color${k === 0 ? ' is-active' : ''}" type="button" data-color="${k}" aria-label="${Cole.escapeHTML(p.label)}" aria-pressed="${k === 0}">
        <span class="clr-swatch" data-fill="${p.color}"></span><span class="clr-check" aria-hidden="true">✓</span>
      </button>`).join('');
    this.mountRound(this.roundShell({
      prompt,
      say: prompt,
      body: `<div class="clr-wrap" id="clr-wrap">
          <div class="clr-canvas" id="clr-canvas">${this.svg(option, { painted: this.fills, interactive: true, cls: 'clr-main' })}</div>
          <div class="clr-side">
            <div class="clr-progress">
              <span id="clr-count" aria-live="polite"></span>
              <span class="clr-bar"><span class="clr-bar-fill" id="clr-bar"></span></span>
            </div>
            <div class="clr-palette" id="clr-palette" role="group" aria-label="Colores">${colors}</div>
            <div class="clr-actions">
              <button class="btn btn-ghost" type="button" id="clr-undo" disabled><span aria-hidden="true">↶</span> ${Cole.escapeHTML(round.texts.undo)}</button>
              <button class="btn btn-ghost" type="button" id="clr-change">${Cole.escapeHTML(round.texts.change)}</button>
            </div>
            <div class="clr-confirm" id="clr-confirm" role="alertdialog" aria-labelledby="clr-confirm-text" hidden>
              <p id="clr-confirm-text">${Cole.escapeHTML(round.texts.confirm)}</p>
              <div class="clr-actions">
                <button class="btn btn-primary" type="button" id="clr-confirm-yes">${Cole.escapeHTML(round.texts.confirmYes)}</button>
                <button class="btn btn-ghost" type="button" id="clr-confirm-no">${Cole.escapeHTML(round.texts.confirmNo)}</button>
              </div>
            </div>
          </div>
        </div>`
    }), { say: prompt });

    // los colores de la paleta vienen de los datos: se aplican desde aquí, sin style= en el HTML
    this.stage().querySelectorAll('.clr-swatch').forEach(el => { el.style.background = el.dataset.fill; });
    const svg = this.stage().querySelector('.clr-main');
    svg.addEventListener('click', e => {
      const el = e.target.closest('.clr-section');
      if (el) this.paint(Number(el.dataset.s));
    });
    svg.addEventListener('keydown', e => this.onKeyDown(e));
    document.getElementById('clr-palette').addEventListener('click', e => {
      const el = e.target.closest('.clr-color');
      if (el) this.pickColor(Number(el.dataset.color));
    });
    document.getElementById('clr-undo').addEventListener('click', () => this.undo());
    document.getElementById('clr-change').addEventListener('click', () => this.askChange());
    document.getElementById('clr-confirm-yes').addEventListener('click', () => this.renderGallery());
    document.getElementById('clr-confirm-no').addEventListener('click', () => { document.getElementById('clr-confirm').hidden = true; });
    this.updateCount();
  }

  section(i) {
    return this.stage().querySelector(`.clr-main .clr-section[data-s="${i}"]`);
  }

  pickColor(k) {
    this.color = this.round.palette[k];
    this.stage().querySelectorAll('.clr-color').forEach(el => {
      const on = Number(el.dataset.color) === k;
      el.classList.toggle('is-active', on);
      el.setAttribute('aria-pressed', String(on));
    });
  }

  setFill(i, color) {
    this.fills[i] = color;
    const el = this.section(i);
    el.setAttribute('fill', color ? color.color : '#FFFDF8');
    el.classList.toggle('is-painted', !!color);
    el.setAttribute('aria-label', this.sectionLabel(i, this.fills.length, color));
  }

  paint(i) {
    if (this.locked || !this.mandala || !this.color) return;
    if (this.fills[i] === this.color) return;
    this.undoStack.push({ i, prev: this.fills[i] });
    this.setFill(i, this.color);
    this.updateCount();
    if (this.fills.every(Boolean)) this.finish();
  }

  undo() {
    if (this.locked) return;
    const last = this.undoStack.pop();
    if (!last) return;
    this.setFill(last.i, last.prev);
    this.updateCount();
  }

  askChange() {
    if (this.locked) return;
    if (!this.fills.some(Boolean)) { this.renderGallery(); return; }
    document.getElementById('clr-confirm').hidden = false;
    document.getElementById('clr-confirm-no').focus();
  }

  updateCount() {
    const done = this.fills.filter(Boolean).length, total = this.fills.length;
    document.getElementById('clr-count').textContent = this.fill(this.round.texts.progress, { done, total });
    document.getElementById('clr-bar').style.width = `${Math.round(done / total * 100)}%`;
    document.getElementById('clr-undo').disabled = !this.undoStack.length || this.locked;
  }

  finish() {
    this.finished = { name: this.mandala.name, total: this.fills.length };
    document.getElementById('clr-undo').disabled = true;
    document.getElementById('clr-change').hidden = true;
    const canvas = document.getElementById('clr-canvas');
    canvas.classList.add('is-done');
    Cole.confetti(canvas);
    Cole.sfx('win');
    this.completeRound(this.round.explanation, 'Terminar');
    this.locked = true;
    const actions = this.stage().querySelector('.clr-side .clr-actions');
    actions.insertAdjacentHTML('beforeend', `
      <button class="btn btn-ghost" type="button" id="clr-again">${Cole.escapeHTML(this.round.texts.again)}</button>
      <button class="btn btn-ghost" type="button" id="clr-save"><span aria-hidden="true">⬇</span> ${Cole.escapeHTML(this.round.texts.save)}</button>`);
    document.getElementById('clr-again').addEventListener('click', () => this.renderGallery());
    document.getElementById('clr-save').addEventListener('click', () => this.saveImage());
  }

  /** Exporta el mandala pintado a PNG y lo descarga. */
  saveImage() {
    const svg = this.stage().querySelector('.clr-main');
    if (!svg || typeof XMLSerializer === 'undefined' || !window.URL || !URL.createObjectURL) return;
    const clone = svg.cloneNode(true);
    clone.setAttribute('width', '800');
    clone.setAttribute('height', '800');
    clone.querySelectorAll('.clr-section').forEach(p => { p.setAttribute('stroke', '#28243D'); p.setAttribute('stroke-width', '0.8'); });
    const blob = new Blob([new XMLSerializer().serializeToString(clone)], { type: 'image/svg+xml' });
    const url = URL.createObjectURL(blob);
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = 800; canvas.height = 800;
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = '#FFFDF8';
      ctx.fillRect(0, 0, 800, 800);
      ctx.drawImage(img, 0, 0, 800, 800);
      URL.revokeObjectURL(url);
      const a = document.createElement('a');
      a.download = `mandala-${(this.finished && this.finished.name || 'colejuegos').toLowerCase().replace(/[^a-z0-9ñáéíóú]+/g, '-')}.png`;
      a.href = canvas.toDataURL('image/png');
      a.click();
    };
    img.src = url;
  }

  onKeyDown(e) {
    const el = e.target.closest('.clr-section');
    if (!el) return;
    const i = Number(el.dataset.s);
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      this.paint(i);
      return;
    }
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    if (!step) return;
    e.preventDefault();
    const next = this.section((i + step + this.fills.length) % this.fills.length);
    el.setAttribute('tabindex', '-1');
    next.setAttribute('tabindex', '0');
    next.focus();
  }

  /* ---------- Resultado: sin bueno ni malo ---------- */

  resultSummary() {
    const f = this.finished || { name: '', total: 0 };
    const detail = this.round
      ? this.fill(this.round.texts.detail, { name: f.name, total: f.total })
      : 'Has pintado el mandala entero.';
    return { stars: 3, score: 1, detail };
  }
}

registerEngine('coloring', ColoringEngine);
