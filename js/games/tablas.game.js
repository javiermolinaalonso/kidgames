/**
 * @fileoverview Juego: Tablas de multiplicar
 * @description Repasa las tablas de multiplicar con retos rápidos.
 * @area mat (Matemáticas)
 * @courses p2, p3, p4
 * @engine QuizEngine
 * @dataSource tablas (carga datos desde /data/games/tablas.json)
 */

const TablasGame = {
  id: 'tablas',
  title: 'Tablas de multiplicar',
  subtitle: 'Repasa las tablas con retos rápidos',
  learn: 'Repasa las tablas de multiplicar con retos rápidos.',
  area: 'mat',
  courses: ['p2', 'p3', 'p4'],
  duration: '4 min',
  level: 2,
  emoji: '✖️',
  mode: 'quiz',
  instructions: [
    'Lee la multiplicación con atención.',
    'Calcula el resultado mentalmente.',
    'Toca la respuesta correcta.'
  ],
  curriculum: {
    etapa: 'Educación Primaria',
    ciclo: 'Primer y segundo ciclo (2º-4º)',
    area: 'Matemáticas',
    competencias: [
      { code: 'CE1', text: 'Interpretar situaciones de la vida cotidiana, proporcionando una representación matemática de las mismas mediante conceptos, herramientas y estrategias, para analizar la información más relevante.' },
      { code: 'CE6', text: 'Comunicar y representar, de forma individual y colectiva, conceptos, procedimientos y resultados matemáticos, utilizando el lenguaje oral, escrito, gráfico, multimodal y la terminología apropiados.' }
    ],
    criterios: [
      '1.1. Comprender las preguntas planteadas a través de diferentes estrategias o herramientas, reconociendo la información contenida en problemas de la vida cotidiana.',
      '6.1. Explicar los procesos e ideas matemáticas, los pasos seguidos en la resolución de un problema o los resultados obtenidos, utilizando un lenguaje matemático sencillo.'
    ],
    saberes: [
      'A.3. Operaciones: estrategias de cálculo mental con números naturales; la multiplicación; automatización de las tablas de multiplicar.',
      'A.4. Relaciones: relaciones entre la suma, la resta, la multiplicación y la división.'
    ],
    clave: ['STEM', 'CCL'],
    source: 'https://educagob.educacionfpydeportes.gob.es/curriculo/curriculo-lomloe/menu-curriculos-basicos/ed-primaria/areas/matematicas/criterios-evaluacion-primer-ciclo.html'
  },
  dataSource: 'tablas',
  roundCount: 6,
  rounds: []
};

GameRegistry.add(TablasGame);
