/* ==========================================================================
   ColeJuegos · Motor de juego tipo Clasificación
   Para juegos de clasificar objetos en categorías
   ========================================================================== */

/**
 * SortEngine - Motor para juegos de tipo sort.
 * Gestiona la clasificación de elementos en contenedores/categorías.
 */
class SortEngine extends GameEngine {
  constructor(game, course) {
    super(game, course);
  }

  /**
   * Renderiza una ronda de clasificación.
   */
  renderRound() {
    if (this.roundIndex >= this.totalRounds) {
      this.renderResults();
      return;
    }
    this.attemptsThisRound = 0;
    this.locked = false;
    this.updateProgress();

    const round = this.game.rounds[this.roundIndex];

    const say = `¿Dónde va este residuo? ${round.name}.`;
    this.mountRound(this.roundShell({
      prompt: '¿Dónde va este residuo?',
      say,
      body: `<div class="waste-card">
          <span class="waste-emoji" aria-hidden="true">${round.item}</span>
          <strong>${round.name}</strong>
        </div>
        <div class="bins-grid" id="bins">
          ${this.game.bins.map(bin => `
            <button class="bin" type="button" data-bin="${bin.id}" style="--bin:${bin.color}" aria-label="Contenedor de ${bin.label}">
              <span class="bin-emoji" aria-hidden="true">${bin.emoji}</span>
              <span class="bin-label">${bin.label}</span>
            </button>`).join('')}
        </div>`
    }), { say: `¿Dónde va ${round.name}?` });

    this.stage().querySelectorAll('[data-bin]').forEach(button => {
      button.addEventListener('click', () => this.handleBinClick(button, round));
    });
  }

  /**
   * Gestiona el clic en un contenedor: 2 intentos como máximo.
   */
  handleBinClick(button, round) {
    if (this.locked) return;
    const bins = this.stage().querySelectorAll('[data-bin]');
    if (button.dataset.bin === round.bin) {
      button.classList.add('is-correct');
      bins.forEach(btn => { btn.disabled = true; });
      this.completeRound(round.explanation);
      return;
    }
    button.classList.add('is-wrong');
    button.disabled = true;
    if (this.registerMistake() >= 2) {
      const correctBin = this.stage().querySelector(`[data-bin="${round.bin}"]`);
      if (correctBin) correctBin.classList.add('is-correct');
      bins.forEach(btn => { btn.disabled = true; });
      this.revealRound(round.explanation);
    } else {
      this.showHint('Casi... fíjate en el color del contenedor y prueba otra vez.', 'Casi. Prueba con otro contenedor.');
    }
  }
}

registerEngine('sort', SortEngine);
