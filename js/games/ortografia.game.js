/**
 * @fileoverview Juego: Cazador de erratas
 * @description Detecta errores de b/v, g/j y h.
 * @area len (Lengua castellana)
 * @courses p4, p5, p6
 * @engine QuizEngine
 * @dataSource ortografia (carga datos desde /data/games/ortografia.json)
 */

const OrtografiaGame = {
  id: 'ortografia',
  title: 'Cazador de erratas',
  subtitle: 'B/V, G/J y H en su sitio',
  learn: 'Detecta errores de b/v, g/j y h.',
  area: 'len',
  courses: ['p4', 'p5', 'p6'],
  duration: '4 min',
  level: 3,
  emoji: '✏️',
  mode: 'quiz',
  instructions: [
    'Lee la palabra con atención.',
    'Decide si está bien escrita o tiene un error.',
    'Toca la opción correcta.'
  ],
  curriculum: {
    etapa: 'Educación Primaria',
    ciclo: 'Segundo y tercer ciclo (4º-6º)',
    area: 'Lengua castellana y Literatura',
    competencias: [
      { code: 'CE5', text: 'Producir textos escritos y multimodales, con corrección gramatical y ortográfica básicas, secuenciando correctamente los contenidos y aplicando estrategias elementales de planificación, redacción, revisión y edición.' },
      { code: 'CE9', text: 'Reflexionar de forma guiada sobre el lenguaje a partir de procesos de producción y comprensión de textos en contextos significativos, utilizando la terminología elemental adecuada.' }
    ],
    criterios: [
      '5.2. Revisar los textos propios de manera guiada y hacer propuestas de mejora argumentando los cambios.',
      '9.1. Formular conclusiones elementales sobre el funcionamiento de la lengua, prestando especial atención a las relaciones de concordancia, a las reglas ortográficas básicas y a los signos de puntuación.'
    ],
    saberes: [
      'D. Reflexión sobre la lengua y sus usos: estrategias de observación de las reglas ortográficas básicas.',
      'D. Uso de diccionarios, en distintos soportes, para la corrección ortográfica.'
    ],
    clave: ['CCL', 'CPSAA'],
    source: 'https://educagob.educacionfpydeportes.gob.es/curriculo/curriculo-lomloe/menu-curriculos-basicos/ed-primaria/areas/lengua-castellana/criterios-evaluacion-segundo-ciclo.html'
  },
  dataSource: 'ortografia',
  roundCount: 6,
  rounds: []
};

GameRegistry.add(OrtografiaGame);
