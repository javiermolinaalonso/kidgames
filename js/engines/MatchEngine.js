/* ==========================================================================
   ColeJuegos · Motor de juego tipo Emparejar (arrastrar)
   Arrastra cada elemento de la izquierda a su destino de la derecha.
   ========================================================================== */

/**
 * MatchEngine - Motor para juegos de arrastrar y soltar.
 *
 * Formato de ronda:
 * {
 *   prompt, say, explanation,
 *   items:   [{ id, html, aria, target }],   // elementos arrastrables (izquierda)
 *   targets: [{ id, html, aria }]            // destinos (derecha); puede haber más que items
 * }
 *
 * Accesible: además de arrastrar (ratón y táctil), se puede tocar un elemento
 * y luego su destino, o usar el teclado (Enter/Espacio).
 * Tras 2 fallos con el mismo elemento, se coloca solo y se explica el motivo.
 */
class MatchEngine extends GameEngine {
  constructor(game, course) {
    super(game, course);
    this.round = null;
    this.selected = null;
    this.remaining = 0;
    this.itemFailures = {};
    this.suppressClick = false;
  }

  renderRound() {
    if (this.roundIndex >= this.totalRounds) {
      this.renderResults();
      return;
    }
    this.locked = false;
    this.attemptsThisRound = 0;
    this.itemFailures = {};
    this.selected = null;
    this.updateProgress();

    const round = this.game.rounds[this.roundIndex];
    this.round = round;
    this.remaining = round.items.length;
    const items = Cole.shuffle(round.items);
    const targets = Cole.shuffle(round.targets);

    this.mountRound(this.roundShell({
      prompt: round.prompt,
      say: round.say || round.prompt,
      body: `<p class="match-help">Arrastra cada uno a su sitio, o toca uno y luego su sitio.</p>
        <div class="match-board" id="match-board">
          <div class="match-items" role="group" aria-label="Elementos para colocar">
            ${items.map(item => `
              <button class="match-item" type="button" data-item="${item.id}" aria-pressed="false" aria-label="${Cole.escapeHTML(item.aria || item.id)}">${item.html}</button>`).join('')}
          </div>
          <div class="match-targets" role="group" aria-label="Sitios">
            ${targets.map(target => `
              <div class="match-target" data-target="${target.id}">
                <button class="match-target-btn" type="button" aria-label="${Cole.escapeHTML(target.aria || target.id)}">${target.html}</button>
                <div class="match-slot"></div>
              </div>`).join('')}
          </div>
        </div>`
    }), { say: round.say || round.prompt });

    this.stage().querySelectorAll('.match-item').forEach(el => this.bindItem(el));
    this.stage().querySelectorAll('.match-target').forEach(el => {
      el.addEventListener('click', () => {
        if (this.selected) this.place(this.selected, el);
      });
    });
  }

  bindItem(el) {
    let drag = null;

    el.addEventListener('pointerdown', event => {
      if (this.locked || el.disabled || (event.pointerType === 'mouse' && event.button !== 0)) return;
      drag = { x: event.clientX, y: event.clientY, moved: false };
      el.setPointerCapture(event.pointerId);
    });

    el.addEventListener('pointermove', event => {
      if (!drag) return;
      const dx = event.clientX - drag.x;
      const dy = event.clientY - drag.y;
      if (!drag.moved && Math.hypot(dx, dy) > 6) {
        drag.moved = true;
        el.classList.add('is-dragging');
        this.select(null);
      }
      if (drag.moved) {
        el.style.transform = `translate(${dx}px, ${dy}px)`;
        this.highlightTarget(this.targetAt(event.clientX, event.clientY));
      }
    });

    const finish = event => {
      if (!drag) return;
      const wasDrag = drag.moved;
      drag = null;
      el.classList.remove('is-dragging');
      el.style.transform = '';
      this.highlightTarget(null);
      if (wasDrag) {
        this.suppressClick = true;
        window.setTimeout(() => { this.suppressClick = false; }, 0);
        if (event.type === 'pointerup') {
          const target = this.targetAt(event.clientX, event.clientY);
          if (target) this.place(el, target);
        }
      }
    };
    el.addEventListener('pointerup', finish);
    el.addEventListener('pointercancel', finish);

    el.addEventListener('click', () => {
      if (this.suppressClick || this.locked || el.disabled) return;
      this.select(this.selected === el ? null : el);
    });
  }

  targetAt(x, y) {
    const hit = document.elementsFromPoint(x, y).find(node => node.classList && node.classList.contains('match-target'));
    return hit || null;
  }

  highlightTarget(target) {
    this.stage().querySelectorAll('.match-target').forEach(el => el.classList.toggle('is-over', el === target));
  }

  select(el) {
    this.stage().querySelectorAll('.match-item').forEach(item => {
      const on = item === el;
      item.classList.toggle('is-selected', on);
      item.setAttribute('aria-pressed', String(on));
    });
    this.selected = el;
  }

  place(itemEl, targetEl) {
    if (this.locked || itemEl.disabled) return;
    const item = this.round.items.find(candidate => String(candidate.id) === itemEl.dataset.item);
    this.select(null);

    if (String(item.target) === targetEl.dataset.target) {
      this.settle(itemEl, targetEl);
      Cole.sfx('correct');
      this.remaining--;
      if (this.remaining === 0) this.finishRound();
      return;
    }

    this.registerMistake();
    this.itemFailures[item.id] = (this.itemFailures[item.id] || 0) + 1;
    [itemEl, targetEl].forEach(el => {
      el.classList.remove('is-wrong');
      void el.offsetWidth;
      el.classList.add('is-wrong');
    });

    if (this.itemFailures[item.id] >= 2) {
      const correct = this.stage().querySelector(`.match-target[data-target="${item.target}"]`);
      this.settle(itemEl, correct);
      this.remaining--;
      if (this.remaining === 0) this.finishRound();
      else this.showHint('Casi... ya te lo he colocado. ¡Sigue con los demás!', 'Casi. Mira dónde va.');
    } else {
      this.showHint('Casi... prueba con otro sitio. Puedes escuchar la pregunta otra vez.');
    }
  }

  settle(itemEl, targetEl) {
    const slot = targetEl.querySelector('.match-slot');
    itemEl.classList.remove('is-selected', 'is-wrong');
    itemEl.classList.add('is-placed');
    itemEl.disabled = true;
    slot.appendChild(itemEl);
    targetEl.classList.add('has-item');
  }

  finishRound() {
    this.completeRound(this.round.explanation || '¡Todo en su sitio!');
  }
}

registerEngine('match', MatchEngine);
