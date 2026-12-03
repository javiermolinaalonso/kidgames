/**
 * @fileoverview Juego: Cazador de acentos
 * @description Clasifica palabras en agudas, llanas y esdrújulas.
 * @area len (Lengua castellana)
 * @courses p5, p6
 * @engine QuizEngine
 * @dataSource acentos (carga datos desde /data/games/acentos.json)
 */

const AcentosGame = {
  id: 'acentos',
  title: 'Cazador de acentos',
  subtitle: 'Aguda, llana o esdrújula',
  learn: 'Clasifica palabras en agudas, llanas y esdrújulas.',
  area: 'len',
  courses: ['p5', 'p6'],
  duration: '4 min',
  level: 3,
  emoji: '🎯',
  mode: 'quiz',
  instructions: [
    'Lee la palabra y escucha dónde suena más fuerte.',
    'Decide si es aguda, llana o esdrújula.',
    'Toca la opción correcta.'
  ],
  curriculum: {
    etapa: 'Educación Primaria',
    ciclo: 'Tercer ciclo (5º-6º)',
    area: 'Lengua castellana y Literatura',
    competencias: [
      { code: 'CE9', text: 'Reflexionar de forma guiada sobre el lenguaje a partir de procesos de producción y comprensión de textos en contextos significativos, utilizando la terminología elemental adecuada.' }
    ],
    criterios: [
      '9.1. Formular conclusiones elementales sobre el funcionamiento de la lengua, a partir de la observación, comparación y transformación de palabras y enunciados.'
    ],
    saberes: [
      'D. Reflexión sobre la lengua y sus usos: estrategias de observación y formulación de generalizaciones sobre la acentuación.',
      'Los signos de puntuación como mecanismos para organizar el texto y expresar intención comunicativa.'
    ],
    clave: ['CCL', 'CPSAA'],
    source: 'https://educagob.educacionfpydeportes.gob.es/curriculo/curriculo-lomloe/menu-curriculos-basicos/ed-primaria/areas/lengua-castellana/criterios-evaluacion-tercer-ciclo.html'
  },
  dataSource: 'acentos',
  roundCount: 6,
  rounds: []
};

GameRegistry.add(AcentosGame);
