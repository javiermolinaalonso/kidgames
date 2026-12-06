/**
 * @fileoverview Juego: Sudoku
 * @description Completa el tablero sin repetir en filas, columnas ni bloques; el teclado solo deja los valores posibles.
 * @area mat (Matemáticas)
 * @courses inf5, p1, p2, p3, p4, p5, p6
 * @engine SudokuEngine
 * @dataSource sudoku (carga datos desde data/games/sudoku.json)
 */

const SudokuGame = {
  id: 'sudoku',
  title: 'Sudoku',
  subtitle: 'Sin repetir en filas, columnas ni bloques',
  learn: 'Razona con reglas lógicas: cada fila, columna y bloque lleva cada número una sola vez.',
  area: 'mat',
  courses: ['inf5', 'p1', 'p2', 'p3', 'p4', 'p5', 'p6'],
  duration: '5 min',
  level: 2,
  emoji: '🧩',
  mode: 'sudoku',
  instructions: [
    'En cada fila, cada columna y cada bloque van todos los números (o dibujos) una sola vez.',
    'Toca una casilla vacía y elige qué va ahí: piensa qué falta en su fila, su columna y su bloque.',
    'Si te equivocas, el número se quita solo. Si te atascas, pulsa la pista.'
  ],
  curriculum: {
    etapa: 'Educación Infantil y Primaria',
    ciclo: 'Segundo ciclo de Infantil (5 años) y Educación Primaria (1º a 6º)',
    area: 'Matemáticas (Primaria) / Descubrimiento y Exploración del Entorno (Infantil)',
    competencias: [
      { code: 'CE2', text: 'Resolver situaciones problematizadas, aplicando diferentes técnicas, estrategias y formas de razonamiento, para explorar distintas maneras de proceder, obtener soluciones y asegurar su validez desde un punto de vista formal y en relación con el contexto planteado.' },
      { code: 'CE7', text: 'Desarrollar destrezas personales que ayuden a identificar y gestionar emociones al enfrentarse a retos matemáticos, fomentando la confianza en las propias posibilidades, aceptando el error como parte del proceso de aprendizaje y adaptándose a las situaciones de incertidumbre, para mejorar la perseverancia y disfrutar en el aprendizaje de las matemáticas.' },
      { code: 'Infantil CE2', text: 'Desarrollar, de manera progresiva, los procedimientos del método científico y las destrezas del pensamiento computacional, a través de procesos de observación y manipulación de objetos, para iniciarse en la interpretación del entorno y responder de forma creativa a las situaciones y retos que se plantean.' }
    ],
    criterios: [
      '2.2. (1º-2º) Obtener posibles soluciones a problemas, de forma guiada, aplicando estrategias básicas de resolución.',
      '2.2. (3º-4º) Obtener posibles soluciones de un problema siguiendo alguna estrategia conocida.',
      '2.2. (5º-6º) Obtener posibles soluciones de un problema, seleccionando entre varias estrategias conocidas de forma autónoma.',
      '7.2. (1º-2º) Expresar actitudes positivas ante retos matemáticos, valorando el error como una oportunidad de aprendizaje.',
      '7.2. (5º-6º) Elegir actitudes positivas ante retos matemáticos, tales como la perseverancia y la responsabilidad, valorando el error como una oportunidad de aprendizaje.',
      'Infantil 2.2. Canalizar progresivamente la frustración ante las dificultades o problemas mediante la aplicación de diferentes estrategias.'
    ],
    saberes: [
      'D. Sentido algebraico, 4. Pensamiento computacional (3º-4º): estrategias para la interpretación y modificación de algoritmos sencillos (reglas de juegos, instrucciones secuenciales, bucles, patrones repetitivos...).',
      'F. Sentido socioafectivo (3º-4º): fomento de la autonomía y estrategias para la toma de decisiones en situaciones de resolución de problemas.',
      'F. Sentido socioafectivo (5º-6º): flexibilidad cognitiva, adaptación y cambio de estrategia en caso necesario. Valoración del error como oportunidad de aprendizaje.',
      'Infantil, B. Experimentación en el entorno: estrategias y técnicas de investigación: ensayo-error, observación, experimentación, formulación y comprobación de hipótesis.'
    ],
    clave: ['STEM', 'CPSAA', 'CE'],
    source: 'https://educagob.educacionfpydeportes.gob.es/curriculo/curriculo-lomloe/menu-curriculos-basicos/ed-primaria/areas/matematicas/criterios-evaluacion-segundo-ciclo.html'
  },
  dataSource: 'sudoku',
  // los sudokus por partida dependen del curso (config.sudoku.byCourse.*.rounds): 3 en 4×4, 2 en 6×6, 1 en 9×9
  roundCount: '1-3',
  rounds: []
};

GameRegistry.add(SudokuGame);
