/* ==========================================================================
   ColeJuegos · Motor de juego tipo Quiz
   Para juegos de preguntas con múltiples opciones
   ========================================================================== */

/**
 * QuizEngine - Motor para juegos de tipo quiz.
 * Gestiona preguntas con múltiples opciones, 2 intentos máximo,
 * y feedback educativo.
 */
class QuizEngine extends GameEngine {
  constructor(game, course) {
    super(game, course);
  }

  /**
   * Normaliza las opciones de una ronda según su tipo.
   * Soporta múltiples formatos:
   * - options: Array de opciones HTML (formato legacy)
   * - answer + distractors: Referencias a entities en data JSON
   * - syllables: Genera opciones 1-4 para contar sílabas
   * - colour: Genera opciones de colores en inglés
   * - type: Genera opciones Aguda/Llana/Esdrújula
   *
   * @param {Object} round - Ronda actual
   * @returns {Array} Opciones normalizadas y mezcladas
   */
  getOptions(round) {
    // Formato legacy: opciones HTML directas (keepOrder: en el orden del JSON, p. ej. «Línea 1, Línea 2…»)
    if (round.options) {
      const copy = round.options.map(option => ({ ...option }));
      return round.keepOrder ? copy : Cole.shuffle(copy);
    }

    // Formato data-driven: opciones de habitat
    if (round._useHabitatOptions && this.game.data && this.game.data.habitats) {
      return buildHabitatOptions(this.game.data, round);
    }

    // Formato data-driven: answer + distractors referenciando entities
    if (round.answer && round.distractors && this.game.data) {
      return buildQuizOptions(this.game.data, round);
    }

    // Rondas de sílabas
    if (typeof round.syllables === 'number') {
      return Cole.shuffle([1, 2, 3, 4].map(number => ({
        label: String(number),
        aria: `${number} ${number === 1 ? 'sílaba' : 'sílabas'}`,
        correct: number === round.syllables
      })));
    }

    // Rondas de colores en inglés
    if (round.colour) {
      const correctColour = this.game.colourOptions.find(colour => colour.id === round.colour);
      const distractors = Cole.shuffle(this.game.colourOptions.filter(colour => colour.id !== round.colour)).slice(0, 3);
      return Cole.shuffle([correctColour, ...distractors]).map(colour => ({
        html: swatch(colour.hex, colour.label),
        aria: colour.label,
        lang: 'en',
        correct: colour.id === round.colour
      }));
    }

    // Rondas de acentos (type debe ser Aguda/Llana/Esdrújula, no un type genérico como "sound")
    const ACCENT_TYPES = ['Aguda', 'Llana', 'Esdrújula'];
    if (round.word && ACCENT_TYPES.includes(round.type)) {
      return Cole.shuffle(ACCENT_TYPES.map(type => ({
        label: type,
        correct: type === round.type
      })));
    }

    return [];
  }

  /**
   * Enunciado con programa (round.code): lista numerada de líneas de pseudocódigo, con la
   * sangría (4 espacios por nivel) visible y un color suave por tipo de bloque.
   * @param {string[]} lines - Líneas del programa
   * @returns {string} HTML
   */
  codeMarkup(lines) {
    const kind = text => {
      if (/^repetir /.test(text)) return 'loop';
      if (/^si( |$)/.test(text)) return 'cond';
      if (/^mostrar /.test(text)) return 'out';
      return 'var';
    };
    const items = lines.map(line => {
      const text = line.trim();
      const indent = Math.min(3, Math.floor((line.length - line.trimStart().length) / 4));
      return `<li class="code-line code-line--${kind(text)} code-indent-${indent}"><code>${Cole.escapeHTML(text)}</code></li>`;
    });
    return `<ol class="code-block" aria-label="Programa de ${lines.length} líneas">${items.join('')}</ol>`;
  }

  /**
   * Genera HTML para una opción.
   * @param {Object} option - Opción
   * @param {number} index - Índice
   * @returns {string} HTML
   */
  optionMarkup(option, index) {
    const content = option.html || `<span class="option-text">${option.label || ''}</span>`;
    const lang = option.lang ? ` lang="${option.lang}"` : '';
    return `<button class="option" type="button" data-option="${index}"${lang} aria-label="${Cole.escapeHTML(option.aria || option.label || 'Opción')}">${content}</button>`;
  }

  /**
   * Clase de rejilla según el número de opciones (3 o menos en fila, 5 en una fila de letras).
   * @param {number} count - Número de opciones
   * @returns {string} Clase CSS
   */
  optionsLayout(count) {
    if (count === 5) return 'options--five';
    return count <= 3 ? 'options--three' : '';
  }

  /**
   * Renderiza una ronda de quiz.
   */
  renderRound() {
    if (this.roundIndex >= this.totalRounds) {
      this.renderResults();
      return;
    }
    this.locked = false;
    this.attemptsThisRound = 0;
    this.updateProgress();

    const round = this.game.rounds[this.roundIndex];
    const options = this.getOptions(round);
    const visual = Array.isArray(round.code) ? this.codeMarkup(round.code) : (round.visual || '');
    let prompt = round.prompt;
    let say = round.say || round.prompt;
    let lang = round.lang || 'es-ES';

    // Rondas de sílabas
    if (round.word && typeof round.syllables === 'number') {
      prompt = `¿Cuántas sílabas tiene «${round.word}»?`;
      say = `${round.word}. ¿Cuántas sílabas tiene ${round.word}?`;
    }
    // Rondas de colores en inglés
    if (round.colour) {
      prompt = `Listen and find: <strong lang="en">${round.colour.toUpperCase()}</strong>`;
      say = round.say;
      lang = 'en-GB';
    }
    // Rondas de acentos (type debe ser Aguda/Llana/Esdrújula)
    const ACCENT_TYPES = ['Aguda', 'Llana', 'Esdrújula'];
    if (round.word && ACCENT_TYPES.includes(round.type)) {
      prompt = `¿Cómo es la palabra «${round.word}»?`;
      say = `¿Cómo es la palabra ${round.word}? ¿Aguda, llana o esdrújula?`;
    }

    const visualHTML = round.colour
      ? `<div class="listen-visual"><span class="listen-emoji" aria-hidden="true">🔊</span><span class="listen-word" lang="en">${round.colour}</span></div>`
      : visual;

    this.mountRound(this.roundShell({
      prompt,
      say,
      lang,
      visual: visualHTML,
      body: `<div class="options ${this.optionsLayout(options.length)}" id="options">
          ${options.map((opt, i) => this.optionMarkup(opt, i)).join('')}
        </div>`
    }), { say, lang });

    const optionButtons = Array.from(this.stage().querySelectorAll('[data-option]'));
    optionButtons.forEach((button, index) => {
      button.addEventListener('click', () => this.handleAnswer(button, options[index], optionButtons, options, round));
    });
  }

  /**
   * Gestiona la respuesta del usuario: 2 intentos como máximo.
   */
  handleAnswer(button, option, optionButtons, options, round) {
    if (this.locked) return;
    if (option.correct) {
      button.classList.add('is-correct');
      optionButtons.forEach(btn => { btn.disabled = true; });
      this.completeRound(round.explanation);
      return;
    }
    button.classList.add('is-wrong');
    button.disabled = true;
    if (this.registerMistake() >= 2) {
      optionButtons.forEach(btn => { btn.disabled = true; });
      const correctButton = optionButtons[options.findIndex(item => item.correct)];
      if (correctButton) correctButton.classList.add('is-correct');
      this.revealRound(round.explanation);
    } else {
      this.showHint('Casi... prueba con otra opción. Puedes escuchar la pregunta otra vez.');
    }
  }
}

registerEngine('quiz', QuizEngine);
