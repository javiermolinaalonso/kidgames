/**
 * @fileoverview Juego: Listen & Find: Colours
 * @description Aprende los colores en inglés con instrucciones orales.
 * @area eng (Lengua extranjera)
 * @courses p1, p2
 * @engine QuizEngine
 * @dataSource english (carga datos desde /data/games/english.json)
 */

const EnglishGame = {
  id: 'english',
  title: 'Listen & Find: Colours',
  subtitle: 'Escucha y toca el color en inglés',
  learn: 'Aprende los colores en inglés con instrucciones orales.',
  area: 'eng',
  courses: ['p1', 'p2'],
  duration: '3 min',
  level: 1,
  emoji: '🎨',
  mode: 'quiz',
  instructions: [
    'Pulsa el altavoz para escuchar el color en inglés.',
    'Toca la mancha del color correcto.',
    'Puedes repetir el audio todas las veces que quieras.'
  ],
  curriculum: {
    etapa: 'Educación Primaria',
    ciclo: 'Primer ciclo (1º-2º)',
    area: 'Lengua extranjera (Inglés)',
    competencias: [
      { code: 'CE1', text: 'Comprender el sentido general e información específica y predecible de textos breves y sencillos, expresados de forma clara y en la lengua estándar, haciendo uso de diversas estrategias.' }
    ],
    criterios: [
      '1.1. Reconocer e interpretar palabras y expresiones habituales en textos orales, escritos y multimodales breves y sencillos sobre temas frecuentes y cotidianos de relevancia personal.'
    ],
    saberes: [
      'A. Comunicación: funciones comunicativas elementales; léxico elemental relativo a relaciones interpersonales, vivienda, lugares y entornos cercanos.',
      'Iniciación en patrones sonoros y acentuales elementales.'
    ],
    clave: ['CP', 'CCL'],
    source: 'https://educagob.educacionfpydeportes.gob.es/curriculo/curriculo-lomloe/menu-curriculos-basicos/ed-primaria/areas/lengua-extranjera/criterios-evaluacion-primer-ciclo.html'
  },
  dataSource: 'english',
  roundCount: 6,
  rounds: []
};

GameRegistry.add(EnglishGame);
