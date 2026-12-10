/* ==========================================================================
   ColeJuegos · Motor "order" (ordenar)
   Toca los elementos en el orden correcto para llenar los huecos numerados.
   ========================================================================== */

/**
 * OrderEngine - Motor para juegos de ordenar (números, tamaños, alfabético...).
 *
 * Formato de ronda (lo genera un builder de js/data/rounds.js):
 * {
 *   prompt, say, explanation,
 *   ends:  ['Menor', 'Mayor'],                // etiquetas de principio y final (opcional)
 *   items: [{ id, html, aria }],              // elementos, en cualquier orden
 *   order: [id, id, ...],                     // ids en el orden correcto
 *   visual: '<span>…</span>',                 // imagen sobre el tablero (opcional)
 *   keepOrder: true                           // la bandeja ya viene desordenada (opcional)
 * }
 *
 * Dos elementos pueden compartir id (letras repetidas): cualquiera de ellos vale.
 *
 * Accesible: son botones; no hace falta arrastrar. Si se toca un elemento que no
 * corresponde al hueco actual, se avisa; tras 2 fallos en el mismo hueco, el
 * elemento correcto se coloca solo.
 */
class OrderEngine extends GameEngine {
  constructor(game, course) {
    super(game, course);
    this.round = null;
    this.placed = 0;
    this.slotFailures = 0;
  }

  renderRound() {
    if (this.roundIndex >= this.totalRounds) {
      this.renderResults();
      return;
    }
    this.locked = false;
    this.attemptsThisRound = 0;
    this.placed = 0;
    this.slotFailures = 0;
    this.updateProgress();

    const round = this.game.rounds[this.roundIndex];
    this.round = round;
    const ends = round.ends || [];
    const items = round.keepOrder ? round.items : Cole.shuffle(round.items);

    this.mountRound(this.roundShell({
      prompt: round.prompt,
      say: round.say || round.prompt,
      visual: round.visual,
      body: `<div class="order-board" id="order-board">
          ${ends.length === 2 ? `<div class="order-ends"><span>${ends[0]}</span><span aria-hidden="true">→</span><span>${ends[1]}</span></div>` : ''}
          <div class="order-slots" role="list" aria-label="Orden correcto">
            ${round.order.map((id, index) => `<div class="order-slot" role="listitem" data-slot="${index}"><span class="order-slot-n">${index + 1}</span></div>`).join('')}
          </div>
          <div class="order-tray" role="group" aria-label="Elementos para ordenar">
            ${items.map(item => `<button class="order-item" type="button" data-item="${item.id}" aria-label="${Cole.escapeHTML(item.aria || item.id)}">${item.html}</button>`).join('')}
          </div>
        </div>`
    }), { say: round.say || round.prompt });

    this.stage().querySelectorAll('.order-item').forEach(el => {
      el.addEventListener('click', () => this.choose(el));
    });
  }

  choose(el) {
    if (this.locked || el.disabled) return;
    if (el.dataset.item === String(this.round.order[this.placed])) {
      this.place(el);
      Cole.sfx('correct');
      this.afterPlace();
      return;
    }
    this.registerMistake();
    this.slotFailures++;
    el.classList.remove('is-wrong');
    void el.offsetWidth;
    el.classList.add('is-wrong');

    if (this.slotFailures >= 2) {
      const right = this.stage().querySelector(`.order-item[data-item="${this.round.order[this.placed]}"]:not(.is-placed)`);
      this.place(right);
      if (!this.afterPlace()) this.showHint('Casi... ya te he puesto el que tocaba. ¡Sigue con los demás!', 'Casi. Mira cuál iba aquí.');
    } else {
      this.showHint('Casi... fíjate bien: ¿cuál va ahora? Puedes escuchar la pregunta otra vez.');
    }
  }

  place(el) {
    const slot = this.stage().querySelector(`.order-slot[data-slot="${this.placed}"]`);
    el.classList.remove('is-wrong');
    el.classList.add('is-placed');
    el.disabled = true;
    slot.appendChild(el);
    slot.classList.add('has-item');
    this.placed++;
    this.slotFailures = 0;
  }

  /** @returns {boolean} true si la ronda ha terminado */
  afterPlace() {
    if (this.placed < this.round.order.length) return false;
    this.completeRound(this.round.explanation || '¡Todo en orden!');
    return true;
  }
}

registerEngine('order', OrderEngine);
