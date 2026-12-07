/**
 * @fileoverview Juego: 2048, dobla y suma
 * @description Desliza las fichas y junta las iguales: cada fusión es un doble (2 + 2 = 4, 4 + 4 = 8…).
 *   Mecánica del 2048 original de Gabriele Cirulli (licencia MIT), implementada desde cero.
 * @area mat (Matemáticas)
 * @courses p1, p2, p3, p4, p5, p6
 * @engine Slide2048Engine
 * @dataSource suma-dobles (carga datos desde data/games/suma-dobles.json)
 */

const SumaDoblesGame = {
  id: 'suma-dobles',
  title: '2048: dobla y suma',
  subtitle: 'Junta fichas iguales y llega a la meta',
  learn: 'Practica el cálculo mental de dobles y las potencias de 2 mientras planificas cada movimiento.',
  area: 'mat',
  courses: ['p1', 'p2', 'p3', 'p4', 'p5', 'p6'],
  duration: '5 min',
  level: 2,
  emoji: '🔢',
  mode: 'slide2048',
  instructions: [
    'Mueve todas las fichas a la vez con los botones de flecha, con las flechas del teclado o deslizando el dedo.',
    'Cuando dos fichas iguales chocan, se suman en una: 2 + 2 = 4, 4 + 4 = 8…',
    'Después de cada movimiento aparece una ficha nueva. ¡Intenta llegar a la meta antes de que se llene el tablero!'
  ],
  curriculum: {
    etapa: 'Educación Primaria',
    ciclo: 'Todos los ciclos (1º a 6º)',
    area: 'Matemáticas',
    competencias: [
      { code: 'CE2', text: 'Resolver situaciones problematizadas, aplicando diferentes técnicas, estrategias y formas de razonamiento, para explorar distintas maneras de proceder, obtener soluciones y asegurar su validez desde un punto de vista formal y en relación con el contexto planteado.' },
      { code: 'CE7', text: 'Desarrollar destrezas personales que ayuden a identificar y gestionar emociones al enfrentarse a retos matemáticos, fomentando la confianza en las propias posibilidades, aceptando el error como parte del proceso de aprendizaje y adaptándose a las situaciones de incertidumbre, para mejorar la perseverancia y disfrutar en el aprendizaje de las matemáticas.' }
    ],
    criterios: [
      '2.2. (1º-2º) Obtener posibles soluciones a problemas, de forma guiada, aplicando estrategias básicas de resolución.',
      '2.2. (3º-4º) Obtener posibles soluciones de un problema siguiendo alguna estrategia conocida.',
      '2.2. (5º-6º) Obtener posibles soluciones de un problema, seleccionando entre varias estrategias conocidas de forma autónoma.',
      '7.2. (1º-2º) Expresar actitudes positivas ante retos matemáticos, valorando el error como una oportunidad de aprendizaje.',
      '7.2. (5º-6º) Elegir actitudes positivas ante retos matemáticos, tales como la perseverancia y la responsabilidad, valorando el error como una oportunidad de aprendizaje.'
    ],
    saberes: [
      'A. Sentido numérico, 3. Sentido de las operaciones (1º-2º): estrategias de cálculo mental con números naturales hasta 999.',
      'A. Sentido numérico, 3. Sentido de las operaciones (3º-4º): estrategias de cálculo mental con números naturales y fracciones.',
      'A. Sentido numérico, 3. Sentido de las operaciones (5º-6º): estrategias de cálculo mental con números naturales, fracciones y decimales. Potencia como producto de factores iguales. Cuadrados y cubos.'
    ],
    clave: ['STEM', 'CPSAA'],
    source: 'https://educagob.educacionfpydeportes.gob.es/curriculo/curriculo-lomloe/menu-curriculos-basicos/ed-primaria/areas/matematicas.html'
  },
  dataSource: 'suma-dobles',
  roundCount: 1,
  rounds: []
};

GameRegistry.add(SumaDoblesGame);
