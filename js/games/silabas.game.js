/**
 * @fileoverview Juego: Detective de sílabas
 * @description Cuenta sílabas y descubre palabras del día a día.
 * @area len (Lengua castellana)
 * @courses p1, p2
 * @engine QuizEngine
 * @dataSource silabas (carga datos desde /data/games/silabas.json)
 */

const SilabasGame = {
  id: 'silabas',
  title: 'Detective de sílabas',
  subtitle: 'Aplaude y cuenta las sílabas',
  learn: 'Cuenta sílabas y descubre palabras del día a día.',
  area: 'len',
  courses: ['p1', 'p2'],
  duration: '3 min',
  level: 1,
  emoji: '👏',
  mode: 'quiz',
  instructions: [
    'Escucha la palabra despacio.',
    'Aplaude o cuenta sus golpes de voz.',
    'Toca el número de sílabas.'
  ],
  curriculum: {
    etapa: 'Educación Primaria',
    ciclo: 'Primer ciclo (1º-2º)',
    area: 'Lengua castellana y Literatura',
    competencias: [
      { code: 'CE4', text: 'Comprender e interpretar textos escritos y multimodales, reconociendo el sentido global, las ideas principales y la información explícita e implícita.' },
      { code: 'CE9', text: 'Reflexionar de forma guiada sobre el lenguaje a partir de procesos de producción y comprensión de textos en contextos significativos, utilizando la terminología elemental adecuada.' }
    ],
    criterios: [
      '4.1. Comprender el sentido global y la información relevante de textos cercanos, escritos y multimodales, a partir de estrategias básicas de comprensión.',
      '9.1. Formular conclusiones elementales sobre el funcionamiento de la lengua, a partir de la observación, comparación y transformación de palabras y enunciados.'
    ],
    saberes: [
      'D. Reflexión sobre la lengua y sus usos: aproximación a la lengua como sistema con distintos niveles: sonidos y letras, palabras, oraciones y textos.',
      'Procedimientos elementales de adquisición de vocabulario.'
    ],
    clave: ['CCL', 'CPSAA'],
    source: 'https://educagob.educacionfpydeportes.gob.es/curriculo/curriculo-lomloe/menu-curriculos-basicos/ed-primaria/areas/lengua-castellana/criterios-evaluacion-primer-ciclo.html'
  },
  dataSource: 'silabas',
  roundCount: 6,
  rounds: []
};

GameRegistry.add(SilabasGame);
