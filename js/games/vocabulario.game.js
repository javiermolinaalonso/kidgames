/**
 * @fileoverview Juego: My House
 * @description Amplía vocabulario de la casa y la familia en inglés.
 * @area eng (Lengua extranjera)
 * @courses p1, p2, p3
 * @engine QuizEngine
 * @dataSource vocabulario (carga datos desde /data/games/vocabulario.json)
 */

const VocabularioGame = {
  id: 'vocabulario',
  title: 'My House',
  subtitle: 'Vocabulario de casa en inglés',
  learn: 'Amplía vocabulario de la casa y la familia en inglés.',
  area: 'eng',
  courses: ['p1', 'p2', 'p3'],
  duration: '4 min',
  level: 1,
  emoji: '🏠',
  mode: 'quiz',
  instructions: [
    'Mira el dibujo o escucha la palabra.',
    'Toca la traducción correcta en inglés.',
    'Puedes repetir el audio con el botón de altavoz.'
  ],
  curriculum: {
    etapa: 'Educación Primaria',
    ciclo: 'Primer y segundo ciclo (1º-3º)',
    area: 'Lengua extranjera (Inglés)',
    competencias: [
      { code: 'CE1', text: 'Comprender el sentido general e información específica y predecible de textos breves y sencillos, expresados de forma clara y en la lengua estándar, haciendo uso de diversas estrategias.' },
      { code: 'CE2', text: 'Producir textos sencillos de manera comprensible y estructurada, mediante el empleo de estrategias como la planificación o la compensación.' }
    ],
    criterios: [
      '1.1. Reconocer e interpretar palabras y expresiones habituales en textos orales, escritos y multimodales breves y sencillos sobre temas frecuentes y cotidianos.',
      '2.1. Expresar oralmente frases cortas con información básica sobre asuntos cotidianos y de relevancia para el alumnado.'
    ],
    saberes: [
      'A. Comunicación: léxico elemental relativo a la vivienda, la familia y relaciones interpersonales.',
      'A. Iniciación en patrones sonoros y acentuales elementales.'
    ],
    clave: ['CP', 'CCL'],
    source: 'https://educagob.educacionfpydeportes.gob.es/curriculo/curriculo-lomloe/menu-curriculos-basicos/ed-primaria/areas/lengua-extranjera/criterios-evaluacion-primer-ciclo.html'
  },
  dataSource: 'vocabulario',
  roundCount: 6,
  rounds: []
};

GameRegistry.add(VocabularioGame);
