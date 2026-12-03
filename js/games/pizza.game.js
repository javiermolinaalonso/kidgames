/**
 * @fileoverview Juego: Pizza de fracciones
 * @description Lee fracciones sencillas y compara partes de un todo.
 * @area mat (Matemáticas)
 * @courses p3, p4
 * @engine QuizEngine
 * @dataSource pizza (carga datos desde /data/games/pizza.json)
 */

const PizzaGame = {
  id: 'pizza',
  title: 'Pizza de fracciones',
  subtitle: '¿Qué parte de la pizza está tomada?',
  learn: 'Lee fracciones sencillas y compara partes de un todo.',
  area: 'mat',
  courses: ['p3', 'p4'],
  duration: '4 min',
  level: 2,
  emoji: '🍕',
  mode: 'quiz',
  instructions: [
    'Mira la pizza y cuenta las porciones.',
    'Fíjate en las porciones más oscuras.',
    'Toca la fracción que representa esa parte.'
  ],
  curriculum: {
    etapa: 'Educación Primaria',
    ciclo: 'Segundo ciclo (3º-4º)',
    area: 'Matemáticas',
    competencias: [
      { code: 'CE1', text: 'Interpretar situaciones de la vida cotidiana, proporcionando una representación matemática de las mismas mediante conceptos, herramientas y estrategias.' },
      { code: 'CE2', text: 'Resolver situaciones problematizadas, aplicando diferentes técnicas, estrategias y formas de razonamiento.' }
    ],
    criterios: [
      '1.1. Comprender las preguntas planteadas a través de diferentes estrategias o herramientas, reconociendo la información contenida en problemas de la vida cotidiana.',
      '2.1. Emplear algunas estrategias adecuadas en la resolución de problemas.'
    ],
    saberes: [
      'A.2. Cantidad: fracciones propias con denominador hasta 12 en contextos de la vida cotidiana.',
      'A.4. Relaciones: números naturales y fracciones en contextos de la vida cotidiana: comparación y ordenación.'
    ],
    clave: ['STEM', 'CCL'],
    source: 'https://educagob.educacionfpydeportes.gob.es/curriculo/curriculo-lomloe/menu-curriculos-basicos/ed-primaria/areas/matematicas/criterios-evaluacion-segundo-ciclo.html'
  },
  dataSource: 'pizza',
  roundCount: 6,
  rounds: []
};

GameRegistry.add(PizzaGame);
