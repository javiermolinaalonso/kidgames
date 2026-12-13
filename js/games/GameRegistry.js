/* ==========================================================================
   ColeJuegos · Registro de juegos
   Sistema centralizado para registrar y obtener juegos
   ========================================================================== */

/**
 * GameRegistry - Registro central de juegos.
 * Permite registrar juegos desde archivos individuales y obtenerlos por ID.
 */
/**
 * Carga un script de la app una sola vez (ruta relativa a la raíz, ver appUrl en paths.js).
 * @param {string} path
 * @returns {Promise<void>}
 */
const loadScriptOnce = (() => {
  const pending = {};
  return path => {
    if (!pending[path]) {
      pending[path] = new Promise((resolve, reject) => {
        const script = document.createElement('script');
        script.src = appUrl(path);
        script.onload = () => resolve();
        script.onerror = () => { delete pending[path]; script.remove(); reject(new Error(`No se pudo cargar ${path}`)); };
        document.head.appendChild(script);
      });
    }
    return pending[path];
  };
})();

const GameRegistry = {
  _games: [],
  _byId: {},

  /**
   * Registra un juego en el sistema.
   * @param {Object} game - Definición completa del juego
   */
  add(game) {
    if (!game.id) {
      console.error('GameRegistry: El juego debe tener un ID');
      return;
    }
    const existing = this._byId[game.id];
    if (existing && !existing.stub) {
      console.warn(`GameRegistry: El juego "${game.id}" ya está registrado`);
      return;
    }
    // La ficha completa sustituye a la entrada del índice ligero, en el mismo sitio de la lista
    if (existing) this._games[this._games.indexOf(existing)] = game;
    else this._games.push(game);
    this._byId[game.id] = game;
  },

  /**
   * Registra el índice ligero (js/data/catalog-index.js): solo id, título, emoji, área, cursos y nivel.
   * Basta para las estrellas y «Sorpréndeme»; la ficha completa (.game.js) se carga con loadFull().
   * @param {Object[]} entries
   */
  addIndex(entries) {
    entries.forEach(entry => {
      if (!this._byId[entry.id]) this.add({ ...entry, stub: true });
    });
  },

  _loading: {},

  /**
   * Garantiza que el juego tiene su ficha completa (carga js/games/<id>.game.js si solo está en el índice).
   * @param {string} id
   * @returns {Promise<Object|null>}
   */
  loadFull(id) {
    const game = this.get(id);
    if (!game) return Promise.resolve(null);
    if (!game.stub) return Promise.resolve(game);
    if (!this._loading[id]) {
      this._loading[id] = loadScriptOnce(`js/games/${id}.game.js`).then(() => this.get(id), error => {
        delete this._loading[id];
        throw error;
      });
    }
    return this._loading[id];
  },

  /**
   * Obtiene un juego por su ID.
   * @param {string} id - ID del juego
   * @returns {Object|null} Juego o null si no existe
   */
  get(id) {
    return this._byId[id] || null;
  },

  /**
   * Obtiene todos los juegos registrados.
   * @returns {Array} Lista de juegos
   */
  all() {
    return this._games.slice();
  },

  /**
   * Obtiene juegos filtrados por curso.
   * @param {string} courseId - ID del curso
   * @returns {Array} Lista de juegos del curso
   */
  forCourse(courseId) {
    return this._games
      .filter(game => game.courses.includes(courseId))
      .sort((a, b) => a.level - b.level || a.title.localeCompare(b.title, 'es'));
  },

  /**
   * Obtiene juegos filtrados por área.
   * @param {string} areaId - ID del área
   * @returns {Array} Lista de juegos del área
   */
  forArea(areaId) {
    return this._games.filter(game => game.area === areaId);
  },

  /**
   * Crea e inicia el motor apropiado para un juego.
   * Soporta carga asíncrona de datos JSON via DataProvider.
   * @param {string} gameId - ID del juego
   * @param {string} courseId - ID del curso
   * @returns {Promise<GameEngine>|null} Motor del juego o null
   */
  startGame(gameId, courseId) {
    const game = this.get(gameId);
    if (!game) {
      console.error(`GameRegistry: Juego "${gameId}" no encontrado`);
      return null;
    }
    const course = COURSE_BY_ID[courseId] || COURSE_BY_ID[game.courses[0]];
    if (!course) {
      console.error(`GameRegistry: Curso "${courseId}" no encontrado`);
      return null;
    }

    // Si el juego tiene dataSource, cargar datos JSON primero
    if (game.dataSource) {
      return this._startGameWithData(game, course);
    }

    // Si no tiene dataSource, iniciar directamente (retrocompatibilidad)
    return this._createAndStartEngine(game, course);
  },

  /**
   * Carga datos JSON y luego inicia el juego.
   * @param {Object} game - Definición del juego
   * @param {Object} course - Curso actual
   * @returns {Promise<GameEngine>} Motor del juego
   * @private
   */
  async _startGameWithData(game, course) {
    try {
      const data = await DataProvider.get(game.dataSource);

      // Cargar manifest de recursos si existe
      if (data.resourceManifest) {
        try {
          data._manifest = await ResourceCache.loadManifest(data.resourceManifest);
        } catch (e) {
          console.warn('No se pudo cargar manifest de recursos');
        }
      }

      // Adjuntar datos cargados al objeto del juego
      game.data = data.habitats ? { ...data, habitats: resolveTokens(data.habitats) } : data;

      // Juegos de arrastrar con rondas generadas desde entidades
      if (game.mode === 'match' && data.config && data.config.match) {
        game.rounds = generateMatchRounds(game.data, data.config.match.roundCount || 4, course.id);
      }
      // Juegos de ordenar con rondas generadas por tipo (números, tamaños, palabras)
      else if (game.mode === 'order' && data.config && data.config.order) {
        game.rounds = generateOrderRounds(game.data, data.config.roundCount || 6, course.id);
      }
      // Sudoku: el nº de sudokus por partida depende del curso (config.sudoku.byCourse.*.rounds)
      else if (game.mode === 'sudoku' && data.config && data.config.sudoku) {
        game.rounds = generateSudokuRounds(game.data, course.id);
      }
      // Robot programable: tableros fijos del curso y generados con semilla, con su máximo alcanzable
      else if (game.mode === 'program' && data.config && data.config.program) {
        game.rounds = generateProgramRounds(game.data, course.id);
      }
      // Colorear mandalas: galería de mandalas del curso, un mandala por partida
      else if (game.mode === 'coloring' && data.config && data.config.coloring) {
        game.rounds = generateColoringRounds(game.data, course.id);
      }
      // Memory: una partida con las parejas del tipo del curso
      else if (game.mode === 'memory' && data.config && data.config.memory) {
        game.rounds = generateMemoryRounds(game.data, course.id);
      }
      // 2048: una partida con el tablero y la meta del curso
      else if (game.mode === 'slide2048' && data.config && data.config.slide2048) {
        game.rounds = generateSlide2048Rounds(game.data, course.id);
      }
      // Crucigrama: uno por partida, con palabras de un tema
      else if (game.mode === 'crossword' && data.config && data.config.crossword) {
        game.rounds = generateCrosswordRounds(game.data, course.id);
      }
      // Mapas: tocar regiones o trazos de un SVG (data.map)
      else if (game.mode === 'map' && data.config && data.config.map) {
        game.mapSvg = await DataProvider.getText(data.map);
        game.rounds = generateMapRounds(game.data, data.config.roundCount || 8, course.id);
      }
      // Sopa de letras: una cuadrícula por tema
      else if (game.mode === 'wordsearch' && data.config && data.config.wordsearch) {
        game.rounds = generateWordSearchRounds(game.data, data.config.roundCount || 3, course.id);
      }
      // Juegos del intruso (quiz con rondas generadas desde categorías)
      else if (data.config && data.config.oddOneOut) {
        game.rounds = generateOddRounds(game.data, data.config.roundCount || 6, course.id);
      }
      // Juegos de relojes (quiz con rondas generadas)
      else if (data.config && data.config.clock) {
        game.rounds = generateClockRounds(game.data, data.config.roundCount || 6, course.id);
      }
      // Series numéricas (quiz con rondas generadas por patrones)
      else if (data.config && data.config.sequence) {
        game.rounds = generateSequenceRounds(game.data, data.config.roundCount || 6, course.id);
      }
      // Cálculo mental (quiz con operaciones generadas por curso)
      else if (data.config && data.config.calculo) {
        game.rounds = generateCalcRounds(game.data, data.config.roundCount || 10, course.id);
      }
      // Generar rondas dinamicamente si hay plantillas
      else if (data.roundTemplates && data.roundTemplates.length > 0) {
        const roundCount = (data.config && data.config.roundCount) || 10;
        game.rounds = generateRandomRounds(data, roundCount, course.id);
      }
      // O usar rondas fijas del JSON
      else if (data.rounds) {
        const roundCount = (data.config && data.config.roundCount) || 6;
        game.rounds = resolveTokens(selectRounds(data.rounds, course.id, roundCount));
      }

      // Datos auxiliares del juego (contenedores, opciones de color...)
      if (data.bins) game.bins = resolveTokens(data.bins.filter(bin => isAvailableFor(bin, course.id)));
      if (data.colourOptions) game.colourOptions = data.colourOptions;

      return this._createAndStartEngine(game, course);
    } catch (error) {
      console.error(`GameRegistry: Error cargando datos para "${game.id}":`, error);
      // Mostrar error al usuario
      const app = document.getElementById('game-app');
      if (app) {
        app.innerHTML = `
          <div class="stage-card" style="text-align:center; padding: 2rem;">
            <h2>Error al cargar el juego</h2>
            <p>No se pudieron cargar los datos. Inténtalo de nuevo.</p>
            <a class="btn btn-primary" href="${courseUrl(course.id)}">Volver a juegos</a>
          </div>`;
      }
      return null;
    }
  },

  /**
   * Crea e inicia el motor apropiado.
   * @param {Object} game - Definición del juego
   * @param {Object} course - Curso actual
   * @returns {GameEngine} Motor del juego
   * @private
   */
  _createAndStartEngine(game, course) {
    const Engine = ENGINES[game.mode];
    if (!Engine) {
      console.error(`GameRegistry: Modo "${game.mode}" no soportado (motores: ${Object.keys(ENGINES).join(', ')})`);
      return null;
    }
    const engine = new Engine(game, course);
    engine.start();
    return engine;
  }
};

// Alias para compatibilidad con código existente
const GAMES = GameRegistry._games;
const GAME_BY_ID = GameRegistry._byId;
