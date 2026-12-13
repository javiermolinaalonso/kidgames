/* ==========================================================================
   ColeJuegos · Motor de juego base
   Clase base para todos los motores de juego
   ========================================================================== */

/**
 * GameEngine - Motor base para todos los juegos de ColeJuegos.
 * Proporciona la estructura común: cabecera, intro, resultados y progreso.
 * Los motores específicos (QuizEngine, CoinsEngine, etc.) extienden esta clase.
 */
/**
 * Registro de motores por modo de juego (game.mode).
 * Cada motor se registra al final de su archivo: registerEngine('quiz', QuizEngine);
 */
const ENGINES = {};

function registerEngine(mode, EngineClass) {
  ENGINES[mode] = EngineClass;
}

class GameEngine {
  /**
   * @param {Object} game - Objeto del juego desde el registro
   * @param {Object} course - Objeto del curso actual
   */
  constructor(game, course) {
    this.game = game;
    this.course = course;
    this.area = AREAS[game.area] || { name: game.curriculum.area, emoji: '📚', color: '#5B5BD6', soft: '#EEEBFF' };
    this.totalRounds = game.rounds.length;
    this.roundIndex = 0;
    this.firstTryCorrect = 0;
    this.attemptsThisRound = 0;
    this.locked = false;
    this.root = document.getElementById('game-app');
    // textos de búsqueda del juego en este curso (seo del .game.js): h1 con habilidad y curso y entradilla
    this.copy = typeof Curriculum !== 'undefined' && Curriculum.pageCopy ? Curriculum.pageCopy(game, course) : null;
  }

  /**
   * Inicia el motor: renderiza cabecera e intro.
   */
  start() {
    // las fichas estáticas ya traen su título para buscadores: solo se pone si falta
    if (this.copy) document.title = this.copy.title;
    else if (!document.title.startsWith(this.game.title)) document.title = `${this.game.title} para ${this.course.name} · ColeJuegos`;
    document.documentElement.style.setProperty('--c', this.area.color);
    document.documentElement.style.setProperty('--soft', this.area.soft);
    this.renderHeader();
    this.renderIntro();
  }

  /**
   * Renderiza la cabecera del juego con progreso y controles.
   */
  renderHeader() {
    this.root.innerHTML = `
      <div class="game-shell">
        <header class="game-header">
          <a class="game-back" href="${courseUrl(this.course.id)}" aria-label="Volver a los juegos de ${this.course.name}">
            <span aria-hidden="true">←</span>
          </a>
          <div class="game-heading">
            <span class="game-area-pill" style="--c:${this.area.color};--soft:${this.area.soft}">
              <span aria-hidden="true">${this.area.emoji}</span> ${this.area.short}
            </span>
            ${this.copy ? `<h1 class="game-h1--seo">${this.copy.h1}</h1>` : `<h1>${this.game.title}</h1>`}
            <span class="game-course">${this.copy ? (this.copy.h1.includes(this.game.title) ? '' : `${this.game.title} · `) : `${this.course.name} · `}${this.game.duration}</span>
          </div>
          <div class="game-tools">
            <div class="game-progress-wrap">
              <span class="game-progress-label" id="progress-label" aria-live="polite">Preparados</span>
              <div class="game-progress" role="progressbar" aria-label="Progreso del juego" aria-valuemin="0" aria-valuemax="${this.totalRounds}" aria-valuenow="0">
                <span id="progress-bar" style="width:0%"></span>
              </div>
            </div>
            <button class="sound-toggle" type="button" data-sound-toggle aria-pressed="true" aria-label="Silenciar sonidos y voz">
              <span aria-hidden="true">🔊</span><span class="sound-label">Sonido</span>
            </button>
            <button class="btn btn-icon btn-icon--header" type="button" data-open-curriculum="${this.game.id}" aria-label="Ver ficha curricular" title="Qué se aprende">ⓘ</button>
          </div>
        </header>
        <main id="stage" class="stage" aria-live="polite"></main>
      </div>`;
    Cole.setSound(Cole.isSoundOn());
  }

  /**
   * Reinicia la barra de progreso al estado inicial.
   */
  resetProgress() {
    const label = document.getElementById('progress-label');
    const bar = document.getElementById('progress-bar');
    const progressbar = document.querySelector('.game-progress');
    if (!label || !bar || !progressbar) return;
    label.textContent = 'Preparados';
    bar.style.width = '0%';
    progressbar.setAttribute('aria-valuenow', '0');
  }

  /**
   * Actualiza la barra de progreso según la ronda actual.
   */
  updateProgress() {
    const label = document.getElementById('progress-label');
    const bar = document.getElementById('progress-bar');
    const progressbar = document.querySelector('.game-progress');
    if (!label || !bar || !progressbar) return;
    if (this.roundIndex >= this.totalRounds) {
      label.textContent = '¡Completado!';
      bar.style.width = '100%';
      progressbar.setAttribute('aria-valuenow', String(this.totalRounds));
    } else {
      label.textContent = `Reto ${this.roundIndex + 1} de ${this.totalRounds}`;
      bar.style.width = `${(this.roundIndex / this.totalRounds) * 100}%`;
      progressbar.setAttribute('aria-valuenow', String(this.roundIndex));
    }
  }

  /**
   * Obtiene el elemento stage donde se renderiza el contenido del juego.
   * @returns {HTMLElement}
   */
  stage() {
    return document.getElementById('stage');
  }

  /**
   * Cambio de pantalla (ronda nueva, resultados, «Jugar otra vez»): si el inicio del juego
   * quedó por encima de la vista, vuelve a él. El destino es el borde superior de #game-app:
   * la cabecera del juego queda en su sitio y justo debajo empieza la tarjeta con el contador
   * y el enunciado de la ronda (también en 390 px). Nunca baja la vista, y dentro de una ronda
   * (respuestas, pistas, feedback) no se llama. Con prefers-reduced-motion el salto es instantáneo.
   */
  scrollToGameTop() {
    if (!this.root || typeof window.scrollTo !== 'function') return;
    const current = window.scrollY || window.pageYOffset || 0;
    const top = Math.max(0, Math.floor(this.root.getBoundingClientRect().top + current));
    if (current <= top) return;
    const reduce = typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top, behavior: reduce ? 'auto' : 'smooth' });
  }

  /**
   * Vincula eventos comunes del stage: botones de voz y curriculum.
   */
  bindCommonStage() {
    this.stage().querySelectorAll('[data-speak]').forEach(btn => {
      btn.addEventListener('click', event => {
        event.stopPropagation();
        Cole.speak(btn.dataset.speak, btn.dataset.lang || 'es-ES');
      });
    });
    this.stage().querySelectorAll('[data-open-curriculum]').forEach(btn => {
      btn.addEventListener('click', () => Cole.openCurriculum(this.game.id, this.course.id));
    });
  }

  /**
   * Renderiza la pantalla de instrucciones.
   */
  renderIntro() {
    this.roundIndex = 0;
    this.firstTryCorrect = 0;
    this.resetProgress();
    this.stage().innerHTML = `
      <section class="stage-card intro-card${this.copy ? ' intro-card--seo' : ''}">
        <div class="intro-art" aria-hidden="true">
          <span class="intro-blob" style="--c:${this.area.color};--soft:${this.area.soft}"></span>
          <span class="intro-emoji">${this.game.emoji}</span>
        </div>
        <span class="eyebrow" style="--pill:${this.area.color};--pill-soft:${this.area.soft}">
          <span aria-hidden="true">${this.area.emoji}</span> ${this.area.name}
        </span>
        <h2>${this.game.title}</h2>
        <p class="intro-subtitle${this.copy ? ' intro-lead' : ''}">${this.copy ? this.copy.lead : this.game.subtitle}</p>
        <ul class="instruction-list">
          ${this.game.instructions.map((item, index) => `<li><span class="step-num">${index + 1}</span><span>${item}</span></li>`).join('')}
        </ul>
        <div class="intro-actions">
          <button class="btn btn-primary btn-lg" type="button" id="start-game">¡Empezar! <span aria-hidden="true">▶</span></button>
          <button class="btn btn-ghost" type="button" data-speak="${this.game.instructions.join(' ')}">🔊 Escuchar instrucciones</button>
        </div>
        <p class="intro-footnote">Puedes repetir cada reto las veces que necesites. El error forma parte de aprender.</p>
      </section>`;
    this.bindCommonStage();
    const start = document.getElementById('start-game');
    start.addEventListener('click', () => {
      Cole.sfx('click');
      this.renderRound();
    });
  }

  /**
   * Genera el HTML para feedback de respuesta.
   * @param {string} state - Estado: 'ok', 'hint', 'reveal'
   * @param {string} text - Texto del feedback
   * @param {string} nextLabel - Etiqueta del botón siguiente
   * @returns {string} HTML del feedback
   */
  feedbackMarkup(state, text, nextLabel = 'Siguiente') {
    const showNext = state === 'ok' || state === 'reveal';
    return `<div class="feedback feedback--${state}" role="status">
      <span class="feedback-icon" aria-hidden="true">${state === 'ok' ? '🎉' : '💡'}</span>
      <p>${text}</p>
      ${showNext ? `<button class="btn btn-primary" type="button" id="next-round">${nextLabel} <span aria-hidden="true">→</span></button>` : ''}
    </div>`;
  }

  /**
   * ¿Es la última ronda?
   * @returns {boolean}
   */
  isLastRound() {
    return this.roundIndex + 1 >= this.totalRounds;
  }

  /**
   * Esqueleto común de una ronda: contador, enunciado con botón de voz,
   * zona visual opcional, cuerpo específico del motor y hueco de feedback.
   * @param {Object} parts - { prompt, say, lang, visual, body }
   * @returns {string} HTML
   */
  roundShell({ prompt, say, lang = 'es-ES', visual = '', body = '' }) {
    return `
      <section class="stage-card">
        <div class="round-kicker">Reto ${this.roundIndex + 1} de ${this.totalRounds}</div>
        <div class="prompt-row">
          <h2 class="prompt" id="game-prompt" tabindex="-1">${prompt}</h2>
          <button class="speak-btn" type="button" data-speak="${Cole.escapeHTML(say || '')}" data-lang="${lang}" aria-label="Escuchar la pregunta">🔊</button>
        </div>
        ${visual ? `<div class="round-visual">${visual}</div>` : ''}
        ${body}
        <div id="feedback-slot"></div>
      </section>`;
  }

  /**
   * Pinta la ronda en el stage, enlaza voz/ficha, lee el enunciado y enfoca el título.
   * @param {string} html - Resultado de roundShell() u otro markup
   * @param {Object} speech - { say, lang }
   */
  mountRound(html, { say, lang = 'es-ES' } = {}) {
    this.stage().innerHTML = html;
    this.scrollToGameTop();
    this.bindCommonStage();
    if (say) Cole.speak(say, lang);
    window.requestAnimationFrame(() => {
      const prompt = document.getElementById('game-prompt');
      if (prompt) prompt.focus({ preventScroll: true });
    });
  }

  /**
   * Ronda resuelta correctamente. Cuenta como acierto a la primera si no hubo fallos
   * (attemptsThisRound === 0). Muestra el feedback con el botón de siguiente.
   * @param {string} explanation
   * @param {string} [nextLabel]
   */
  completeRound(explanation, nextLabel) {
    this.locked = true;
    if (this.attemptsThisRound === 0) this.firstTryCorrect++;
    Cole.sfx('correct');
    Cole.speak(`¡Muy bien! ${explanation}`, 'es-ES');
    this.showFeedback('ok', explanation, nextLabel);
  }

  /**
   * Ronda agotada sin acertar: se revela la solución y se permite continuar.
   * @param {string} explanation
   */
  revealRound(explanation) {
    this.locked = true;
    Cole.speak(`La respuesta correcta es: ${explanation}`, 'es-ES');
    this.showFeedback('reveal', `Casi. ${explanation}`);
  }

  /**
   * Registra un fallo: suma intento, suena el error y devuelve el nº de fallos.
   * @returns {number}
   */
  registerMistake() {
    this.attemptsThisRound++;
    Cole.sfx('wrong');
    return this.attemptsThisRound;
  }

  /**
   * Pista tras un fallo (sin botón de siguiente).
   * @param {string} text - Texto visible
   * @param {string} [speech] - Texto hablado (por defecto "Casi. Inténtalo otra vez.")
   */
  showHint(text, speech = 'Casi. Inténtalo otra vez.') {
    Cole.speak(speech, 'es-ES');
    this.showFeedback('hint', text);
  }

  /**
   * Pinta el feedback en #feedback-slot y enlaza el botón de siguiente.
   * @param {string} state - 'ok' | 'reveal' | 'hint'
   * @param {string} text
   * @param {string} [nextLabel]
   */
  showFeedback(state, text, nextLabel) {
    const slot = document.getElementById('feedback-slot') || this.createFeedbackSlot();
    const label = nextLabel || (this.isLastRound() ? 'Ver resultado' : 'Siguiente');
    slot.innerHTML = this.feedbackMarkup(state, text, label);
    const next = document.getElementById('next-round');
    if (next) {
      next.addEventListener('click', () => this.nextRound());
      next.focus();
    }
  }

  createFeedbackSlot() {
    const slot = document.createElement('div');
    slot.id = 'feedback-slot';
    this.stage().querySelector('.stage-card').appendChild(slot);
    return slot;
  }

  /**
   * Renderiza la ronda actual. Debe ser implementado por subclases.
   */
  renderRound() {
    throw new Error('renderRound() debe ser implementado por la subclase');
  }

  /**
   * Avanza a la siguiente ronda o muestra resultados.
   */
  nextRound() {
    this.roundIndex++;
    if (this.roundIndex >= this.totalRounds) {
      this.updateProgress();
      this.renderResults();
    } else {
      this.renderRound();
    }
  }

  /**
   * Renderiza la pantalla de resultados final.
   */
  /**
   * Resultado de la partida: estrellas, puntuación que se guarda y frase de detalle.
   * Por defecto, aciertos a la primera frente a rondas; un motor puede sobrescribirlo.
   * @returns {{stars: number, score: number, detail: string}}
   */
  resultSummary() {
    return {
      stars: Cole.starsForScore(this.firstTryCorrect, this.totalRounds),
      score: this.firstTryCorrect,
      detail: `Has acertado ${this.firstTryCorrect} de ${this.totalRounds} retos a la primera.`
    };
  }

  renderResults() {
    const { stars, score, detail } = this.resultSummary();
    const result = Cole.recordResult(this.game.id, stars, score);
    const messages = {
      3: '¡Genial! Has dominado este reto.',
      2: '¡Muy bien! Ya casi lo tienes.',
      1: '¡Buen trabajo! Repite y mejorarás.'
    };
    const message = messages[stars];

    this.stage().innerHTML = `
      <section class="stage-card results-card">
        <div class="results-art" aria-hidden="true">
          <span class="results-emoji">${stars === 3 ? '🏆' : stars === 2 ? '🌟' : '💪'}</span>
        </div>
        <span class="eyebrow" style="--pill:${this.area.color};--pill-soft:${this.area.soft}">${this.area.emoji} ${this.area.name}</span>
        <h2>${stars === 3 ? '¡Reto superado!' : stars === 2 ? '¡Muy bien!' : '¡Buen intento!'}</h2>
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
    if (stars >= 2) {
      Cole.sfx('win');
      Cole.confetti(this.stage().querySelector('.results-card'));
    }
  }
}
