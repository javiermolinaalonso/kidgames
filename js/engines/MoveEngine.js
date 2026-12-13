/* ==========================================================================
   ColeJuegos · Motor de juego tipo Movimiento
   Para pausas activas y ejercicios físicos
   ========================================================================== */

/**
 * MoveEngine - Motor para juegos de tipo move.
 * Gestiona retos físicos con temporizador.
 * Siempre otorga 3 estrellas al completar (el movimiento siempre es positivo).
 */
class MoveEngine extends GameEngine {
  constructor(game, course) {
    super(game, course);
    this.timerId = null;
    this.roundDone = false;
  }

  /**
   * Renderiza una ronda de movimiento.
   */
  renderRound() {
    if (this.roundIndex >= this.totalRounds) {
      this.renderResults();
      return;
    }
    this.roundDone = false;
    if (this.timerId) window.clearInterval(this.timerId);
    this.updateProgress();

    const round = this.game.rounds[this.roundIndex];
    let remaining = round.seconds;

    this.stage().innerHTML = `
      <section class="stage-card move-card">
        <div class="round-kicker">Reto ${this.roundIndex + 1} de ${this.totalRounds}</div>
        <div class="move-emoji" aria-hidden="true">${round.emoji}</div>
        <h2 class="prompt" id="game-prompt" tabindex="-1">${round.title}</h2>
        <p class="move-detail">${round.detail}</p>
        <div class="move-timer" id="move-timer" aria-live="polite">${remaining} s</div>
        <div class="round-actions">
          <button class="btn btn-ghost" type="button" id="start-timer">▶ Empezar el tiempo</button>
          <button class="btn btn-primary btn-lg" type="button" id="move-done">¡Reto conseguido! <span aria-hidden="true">✓</span></button>
        </div>
        <p class="move-safety">Hazlo despacio y en un espacio libre. Si algo te molesta, para y descansa.</p>
      </section>`;
    this.scrollToGameTop();

    this.bindCommonStage();
    Cole.speak(`${round.title}. ${round.detail}`, 'es-ES');
    window.requestAnimationFrame(() => {
      const prompt = document.getElementById('game-prompt');
      if (prompt) prompt.focus({ preventScroll: true });
    });

    const timer = document.getElementById('move-timer');
    document.getElementById('start-timer').addEventListener('click', event => {
      if (this.timerId) window.clearInterval(this.timerId);
      remaining = round.seconds;
      timer.textContent = `${remaining} s`;
      event.currentTarget.disabled = true;
      Cole.sfx('click');
      this.timerId = window.setInterval(() => {
        remaining--;
        timer.textContent = `${Math.max(remaining, 0)} s`;
        if (remaining <= 0) {
          window.clearInterval(this.timerId);
          this.timerId = null;
          timer.textContent = '¡Tiempo!';
          Cole.speak('¡Tiempo! ¿Lo has conseguido?', 'es-ES');
        }
      }, 1000);
    });

    document.getElementById('move-done').addEventListener('click', () => {
      if (this.roundDone) return;
      this.roundDone = true;
      if (this.timerId) window.clearInterval(this.timerId);
      this.firstTryCorrect++;
      Cole.sfx('correct');
      Cole.speak('¡Muy bien! Reto conseguido.', 'es-ES');
      this.showFeedback('ok', '¡Reto conseguido! Ahora respira y prepárate para el siguiente.', this.isLastRound() ? 'Ver resultado' : 'Siguiente reto');
      document.getElementById('move-done').disabled = true;
    });
  }

  /**
   * Renderiza resultados especiales para movimiento (siempre 3 estrellas).
   */
  renderResults() {
    if (this.timerId) window.clearInterval(this.timerId);
    const stars = 3; // El movimiento siempre es positivo
    const result = Cole.recordResult(this.game.id, stars, this.firstTryCorrect);
    const message = '¡Cuerpo despejado! Vuelve cuando quieras.';
    const detail = `Has completado los ${this.totalRounds} retos de movimiento.`;

    this.stage().innerHTML = `
      <section class="stage-card results-card">
        <div class="results-art" aria-hidden="true">
          <span class="results-emoji">🏆</span>
        </div>
        <span class="eyebrow" style="--pill:${this.area.color};--pill-soft:${this.area.soft}">${this.area.emoji} ${this.area.name}</span>
        <h2>¡Reto superado!</h2>
        <div class="results-stars">${Cole.starsMarkup(stars, 'stars--large')}</div>
        <p class="results-message">${message}</p>
        <p class="results-detail">${detail}</p>
        <div class="results-best">Tu mejor resultado: <strong>${result.stars} ★</strong> · Partidas jugadas: <strong>${result.plays}</strong></div>
        <div class="results-actions">
          <button class="btn btn-primary btn-lg" type="button" id="play-again">Jugar otra vez <span aria-hidden="true">↻</span></button>
          <a class="btn btn-ghost" href="${courseUrl(this.course.id)}">Elegir otro juego</a>
          <button class="btn btn-ghost" type="button" data-open-curriculum="${this.game.id}">Ver lo que he aprendido</button>
        </div>
      </section>`;
    this.scrollToGameTop();

    this.bindCommonStage();
    document.getElementById('play-again').addEventListener('click', () => {
      this.roundIndex = 0;
      this.firstTryCorrect = 0;
      this.renderRound();
    });
    Cole.sfx('win');
    Cole.confetti(this.stage().querySelector('.results-card'));
  }
}

registerEngine('move', MoveEngine);
