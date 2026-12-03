/**
 * @fileoverview Juego: Problemas del día a día
 * @description Resuelve problemas cotidianos con sumas, restas y dinero.
 * @area mat (Matemáticas)
 * @courses p3, p4, p5
 * @engine QuizEngine
 * @dataSource problemas (carga datos desde /data/games/problemas.json)
 */

const ProblemasGame = {
  id: 'problemas',
  title: 'Problemas del día a día',
  subtitle: 'Suma, resta y calcula el cambio',
  learn: 'Resuelve problemas cotidianos con sumas, restas y dinero.',
  area: 'mat',
  courses: ['p3', 'p4', 'p5'],
  duration: '4 min',
  level: 2,
  emoji: '🧮',
  mode: 'quiz',
  instructions: [
    'Lee el problema con atención.',
    'Piensa qué operación necesitas.',
    'Calcula y toca la respuesta correcta.'
  ],
  curriculum: {
    etapa: 'Educación Primaria',
    ciclo: 'Segundo ciclo (3º-4º)',
    area: 'Matemáticas',
    competencias: [
      { code: 'CE1', text: 'Interpretar situaciones de la vida cotidiana, proporcionando una representación matemática de las mismas mediante conceptos, herramientas y estrategias, para analizar la información más relevante.' },
      { code: 'CE2', text: 'Resolver situaciones problematizadas, aplicando diferentes técnicas, estrategias y formas de razonamiento, para explorar distintas maneras de proceder y obtener soluciones.' }
    ],
    criterios: [
      '1.1. Comprender las preguntas planteadas a través de diferentes estrategias o herramientas, reconociendo la información contenida en problemas de la vida cotidiana.',
      '2.1. Emplear algunas estrategias adecuadas en la resolución de problemas.',
      '2.2. Obtener posibles soluciones a problemas aplicando estrategias básicas de resolución.'
    ],
    saberes: [
      'A.3. Operaciones: estrategias de cálculo mental; suma, resta, multiplicación y división.',
      'A.5. Educación financiera: sistema monetario europeo; resolución de problemas de la vida cotidiana.'
    ],
    clave: ['STEM', 'CE'],
    source: 'https://educagob.educacionfpydeportes.gob.es/curriculo/curriculo-lomloe/menu-curriculos-basicos/ed-primaria/areas/matematicas/criterios-evaluacion-segundo-ciclo.html'
  },
  dataSource: 'problemas',
  roundCount: 6,
  rounds: []
};

GameRegistry.add(ProblemasGame);
