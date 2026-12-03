/**
 * @fileoverview Juego: ¿Qué hora es?
 * @description Lee la hora en un reloj analógico.
 * @area mat (Matemáticas)
 * @courses p1, p2, p3
 * @engine QuizEngine
 * @dataSource reloj (carga datos desde data/games/reloj.json)
 */

const RelojGame = {
  id: 'reloj',
  title: '¿Qué hora es?',
  subtitle: 'Lee la hora en el reloj',
  learn: 'Aprende a leer la hora en un reloj de agujas.',
  area: 'mat',
  courses: ['p1', 'p2', 'p3'],
  duration: '3 min',
  level: 2,
  emoji: '🕒',
  mode: 'quiz',
  instructions: [
    'Mira el reloj: la aguja corta marca la hora y la larga los minutos.',
    'Toca la hora que marca el reloj.',
    'Si te equivocas, puedes volver a intentarlo.'
  ],
  curriculum: {
    etapa: 'Educación Primaria',
    ciclo: 'Primer ciclo (1º-2º) y segundo ciclo (3º)',
    area: 'Matemáticas',
    competencias: [
      { code: 'CE6', text: 'Comunicar y representar, de forma individual y colectiva, conceptos, procedimientos y resultados matemáticos, utilizando el lenguaje oral, escrito, gráfico, multimodal y la terminología apropiados, para dar significado y permanencia a las ideas matemáticas.' }
    ],
    criterios: [
      '6.1. (1º-2º) Reconocer lenguaje matemático sencillo presente en la vida cotidiana, adquiriendo vocabulario específico básico.',
      '6.1. (3º-4º) Reconocer el lenguaje matemático sencillo presente en la vida cotidiana en diferentes formatos, adquiriendo vocabulario específico básico y mostrando la comprensión del mensaje.'
    ],
    saberes: [
      'B. Sentido de la medida, 1. Magnitud (1º-2º): unidades de medida del tiempo (año, mes, semana, día y hora) en situaciones de la vida cotidiana.',
      'B. Sentido de la medida, 1. y 2. (3º-4º): medida del tiempo (año, mes, semana, día, hora y minutos) y procesos de medición mediante instrumentos convencionales, entre ellos el reloj analógico y digital.'
    ],
    clave: ['STEM', 'CCL'],
    source: 'https://educagob.educacionfpydeportes.gob.es/curriculo/curriculo-lomloe/menu-curriculos-basicos/ed-primaria/areas/matematicas/criterios-evaluacion-primer-ciclo.html'
  },
  dataSource: 'reloj',
  roundCount: 6,
  rounds: []
};

GameRegistry.add(RelojGame);
