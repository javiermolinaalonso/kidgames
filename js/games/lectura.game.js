/**
 * @fileoverview Juego: ¿Qué ha pasado?
 * @description Lee un texto corto y responde sobre lo que ha pasado.
 * @area len (Lengua castellana)
 * @courses p2, p3
 * @engine QuizEngine
 * @dataSource lectura (carga datos desde /data/games/lectura.json)
 */

const LecturaGame = {
  id: 'lectura',
  title: '¿Qué ha pasado?',
  subtitle: 'Comprensión lectora en pequeño',
  learn: 'Lee un texto corto y responde sobre lo que ha pasado.',
  area: 'len',
  courses: ['p2', 'p3'],
  duration: '4 min',
  level: 2,
  emoji: '🔍',
  mode: 'quiz',
  instructions: [
    'Lee el texto con atención.',
    'Piensa en lo que has leído.',
    'Toca la respuesta correcta.'
  ],
  curriculum: {
    etapa: 'Educación Primaria',
    ciclo: 'Primer y segundo ciclo (2º-3º)',
    area: 'Lengua castellana y Literatura',
    competencias: [
      { code: 'CE4', text: 'Comprender e interpretar textos escritos y multimodales, reconociendo el sentido global, las ideas principales y la información explícita e implícita.' },
      { code: 'CE7', text: 'Leer de manera autónoma obras diversas seleccionadas atendiendo a sus gustos e intereses, compartiendo las experiencias de lectura.' }
    ],
    criterios: [
      '4.1. Comprender el sentido global y la información relevante de textos cercanos, escritos y multimodales, a partir de estrategias básicas de comprensión.',
      '4.2. Identificar, de manera guiada, el contenido y aspectos formales y no verbales elementales de textos escritos y multimodales.'
    ],
    saberes: [
      'B. Comunicación: comprensión lectora; estrategias elementales de comprensión lectora antes, durante y después de la lectura.',
      'C. Educación literaria: lectura acompañada de obras o fragmentos variados.'
    ],
    clave: ['CCL', 'CPSAA'],
    source: 'https://educagob.educacionfpydeportes.gob.es/curriculo/curriculo-lomloe/menu-curriculos-basicos/ed-primaria/areas/lengua-castellana/criterios-evaluacion-primer-ciclo.html'
  },
  dataSource: 'lectura',
  roundCount: 6,
  rounds: []
};

GameRegistry.add(LecturaGame);
