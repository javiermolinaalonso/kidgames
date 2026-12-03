/**
 * @fileoverview Juego: El taller de colores
 * @description Experimenta con mezclas de pintura y descubre colores nuevos.
 * @area art (Educación Artística)
 * @courses p1, p2
 * @engine QuizEngine
 * @dataSource colores (carga datos desde /data/games/colores.json)
 */

const ColoresGame = {
  id: 'colores',
  title: 'El taller de colores',
  subtitle: 'Mezcla pintura y descubre el color',
  learn: 'Experimenta con mezclas de pintura y descubre colores nuevos.',
  area: 'art',
  courses: ['p1', 'p2'],
  duration: '3 min',
  level: 1,
  emoji: '🖌️',
  mode: 'quiz',
  instructions: [
    'Mira los dos colores que se mezclan.',
    'Toca el color que aparece al mezclarlos.',
    'Puedes experimentar con pintura de verdad después.'
  ],
  curriculum: {
    etapa: 'Educación Primaria',
    ciclo: 'Primer ciclo (1º-2º)',
    area: 'Educación Artística',
    competencias: [
      { code: 'CE3', text: 'Expresar y comunicar de manera creativa ideas, sentimientos y emociones, experimentando con las posibilidades del sonido, la imagen, el cuerpo y los medios digitales, para producir obras propias.' }
    ],
    criterios: [
      '3.1. Producir obras propias de manera guiada, utilizando algunas de las posibilidades expresivas del cuerpo, el sonido, la imagen y los medios digitales básicos.',
      '3.2. Expresar de forma guiada ideas, sentimientos y emociones a través de manifestaciones artísticas sencillas.'
    ],
    saberes: [
      'C. Artes plásticas, visuales y audiovisuales: elementos configurativos básicos del lenguaje visual: punto, línea, plano, textura, color.',
      'Materiales, instrumentos, soportes y técnicas elementales utilizados en la expresión plástica y visual.'
    ],
    clave: ['CCEC', 'STEM'],
    source: 'https://educagob.educacionfpydeportes.gob.es/curriculo/curriculo-lomloe/menu-curriculos-basicos/ed-primaria/areas/educacion-artistica/criterios-evaluacion-primer-ciclo.html'
  },
  dataSource: 'colores',
  roundCount: 6,
  rounds: []
};

GameRegistry.add(ColoresGame);
