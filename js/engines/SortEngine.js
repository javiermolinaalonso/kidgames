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
    // round.say sustituye a la frase hablada; config.sort.lang cambia el idioma de voz y del texto (p. ej. inglés)
    const say = round.say || (cfg.say || '¿Dónde va {name}?').split('{name}').join(round.name).split('{sentence}').join(round.sentence || '').trim();
    const lang = cfg.lang || 'es-ES';
    const langAttr = cfg.lang ? ` lang="${cfg.lang.split('-')[0]}"` : '';
    const binAria = bin => (cfg.binAria || 'Contenedor de {label}').split('{label}').join(bin.label);
    const gridMod = { 2: ' bins-grid--two', 6: ' bins-grid--six' }[this.game.bins.length] || '';
    this.mountRound(this.roundShell({
      prompt: cfg.prompt || '¿Dónde va este residuo?',
      say,
      lang,
      body: `<div class="waste-card"${langAttr}>
          ${round.item ? `<span class="waste-emoji" aria-hidden="true">${round.item}</span>` : ''}
          <strong>${round.name}</strong>
          ${round.sentence ? `<p class="sort-sentence">${SortEngine.markWord(round.sentence, round.name)}</p>` : ''}
        </div>
        <div class="bins-grid${gridMod}" id="bins">
          ${this.game.bins.map(bin => `
            <button class="bin" type="button" data-bin="${bin.id}"${langAttr} style="--bin:${bin.color}" aria-label="${binAria(bin)}">
              <span class="bin-emoji" aria-hidden="true">${bin.emoji}</span>
              <span class="bin-label">${bin.label}</span>
            </button>`).join('')}
        </div>`
    }), { say, lang });

    this.stage().querySelectorAll('[data-bin]').forEach(button => {
      button.addEventListener('click', () => this.handleBinClick(button, round));
    });
  }

  /**
   * Frase de ejemplo con la palabra resaltada (palabra completa, sin distinguir mayúsculas).
   * @param {string} sentence
   * @param {string} word
   * @returns {string} HTML escapado con la palabra dentro de <mark>
   */
  static markWord(sentence, word) {
    const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const re = new RegExp(`(^|[^\\p{L}])(${esc(word)})(?![\\p{L}])`, 'iu');
    const m = sentence.match(re);
    if (!m) return Cole.escapeHTML(sentence);
    const start = m.index + m[1].length, end = start + m[2].length;
    return `${Cole.escapeHTML(sentence.slice(0, start))}<mark class="sort-word">${Cole.escapeHTML(sentence.slice(start, end))}</mark>${Cole.escapeHTML(sentence.slice(end))}`;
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
