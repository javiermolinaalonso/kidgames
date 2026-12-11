/**
 * @fileoverview Juego: Cálculo mental
 * @description Aparece una operación y se toca el resultado entre cuatro opciones; las operaciones se generan por curso.
 * @area mat (Matemáticas)
 * @courses p1, p2, p3, p4, p5, p6
 * @engine QuizEngine
 * @dataSource calculo-mental (carga datos desde data/games/calculo-mental.json)
 */

const CalculoMentalGame = {
  id: 'calculo-mental',
  title: 'Cálculo mental',
  subtitle: 'Resuelve de cabeza y toca el resultado',
  learn: 'Practica estrategias de cálculo mental: sumas y restas, dobles y mitades, tablas, decimales, fracciones y porcentajes.',
  area: 'mat',
  courses: ['p1', 'p2', 'p3', 'p4', 'p5', 'p6'],
  duration: '3 min',
  level: 2,
  emoji: '🧮',
  mode: 'quiz',
  instructions: [
    'Lee la operación y resuélvela de cabeza, sin papel.',
    'Toca el resultado correcto entre las cuatro opciones.',
    'Si te equivocas, piénsalo otra vez: cada partida trae operaciones nuevas.'
  ],
  curriculum: {
    etapa: 'Educación Primaria',
    ciclo: 'Todos los ciclos (1º a 6º)',
    area: 'Matemáticas',
    competencias: [
      { code: 'CE2', text: 'Resolver situaciones problematizadas, aplicando diferentes técnicas, estrategias y formas de razonamiento, para explorar distintas maneras de proceder, obtener soluciones y asegurar su validez desde un punto de vista formal y en relación con el contexto planteado.' }
    ],
    criterios: [
      '2.2. (1º-2º) Obtener posibles soluciones a problemas, de forma guiada, aplicando estrategias básicas de resolución.',
      '2.2. (3º-4º) Obtener posibles soluciones de un problema siguiendo alguna estrategia conocida.',
      '2.2. (5º-6º) Obtener posibles soluciones de un problema, seleccionando entre varias estrategias conocidas de forma autónoma.'
    ],
    saberes: [
      'A. Sentido numérico, 3. Sentido de las operaciones (1º-2º): estrategias de cálculo mental con números naturales hasta 999.',
      'A. Sentido numérico, 3. Sentido de las operaciones (3º-4º): estrategias de cálculo mental con números naturales y fracciones. Construcción de las tablas de multiplicar.',
      'A. Sentido numérico, 3. Sentido de las operaciones (5º-6º): estrategias de cálculo mental con números naturales, fracciones y decimales.',
      'A. Sentido numérico, 4. Relaciones (5º-6º): relación entre fracciones sencillas, decimales y porcentajes.'
    ],
    clave: ['STEM', 'CPSAA'],
    source: 'https://educagob.educacionfpydeportes.gob.es/curriculo/curriculo-lomloe/menu-curriculos-basicos/ed-primaria/areas/matematicas.html'
  },
  dataSource: 'calculo-mental',
  roundCount: 10,
  rounds: []
};

GameRegistry.add(CalculoMentalGame);
