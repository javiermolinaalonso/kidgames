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

    // Textos configurables desde el JSON (config.sort); por defecto, los de reciclaje
    const cfg = (this.game.data && this.game.data.config && this.game.data.config.sort) || {};
    const say = (cfg.say || '¿Dónde va {name}?').split('{name}').join(round.name);
    const binAria = bin => (cfg.binAria || 'Contenedor de {label}').split('{label}').join(bin.label);
    this.mountRound(this.roundShell({
      prompt: cfg.prompt || '¿Dónde va este residuo?',
      say,
      body: `<div class="waste-card">
          <span class="waste-emoji" aria-hidden="true">${round.item}</span>
          <strong>${round.name}</strong>
        </div>
        <div class="bins-grid" id="bins">
          ${this.game.bins.map(bin => `
            <button class="bin" type="button" data-bin="${bin.id}" style="--bin:${bin.color}" aria-label="${binAria(bin)}">
              <span class="bin-emoji" aria-hidden="true">${bin.emoji}</span>
              <span class="bin-label">${bin.label}</span>
            </button>`).join('')}
        </div>`
    }), { say });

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
      const cfg = (this.game.data && this.game.data.config && this.game.data.config.sort) || {};
      this.showHint(cfg.hint || 'Casi... fíjate en el color del contenedor y prueba otra vez.', 'Casi. Prueba con otro contenedor.');
    }
  }
}

registerEngine('sort', SortEngine);
