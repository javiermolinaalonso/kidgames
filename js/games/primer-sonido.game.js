/**
 * @fileoverview Juego: Phonics: primer sonido
 * @description Asocia sonidos y grafías del inglés.
 * @area eng (Lengua extranjera)
 * @courses p1, p2
 * @engine QuizEngine
 * @dataSource primer-sonido (carga datos desde /data/games/primer-sonido.json)
 */

const PhonicsGame = {
  id: 'primer-sonido',
  title: 'Phonics: primer sonido',
  subtitle: 'Escucha y elige la letra',
  learn: 'Asocia sonidos y grafías del inglés.',
  area: 'eng',
  courses: ['p1', 'p2'],
  duration: '3 min',
  level: 1,
  emoji: '🔤',
  mode: 'quiz',
  instructions: [
    'Escucha la palabra en inglés.',
    'Piensa con qué sonido empieza.',
    'Toca la letra correcta.'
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
      'A. Comunicación: fonemas y letras del alfabeto inglés; discriminación fonética.',
      'A. Iniciación en patrones sonoros y acentuales elementales.'
    ],
    clave: ['CP', 'CCL'],
    source: 'https://educagob.educacionfpydeportes.gob.es/curriculo/curriculo-lomloe/menu-curriculos-basicos/ed-primaria/areas/lengua-extranjera/criterios-evaluacion-primer-ciclo.html'
  },
  dataSource: 'primer-sonido',
  roundCount: 6,
  rounds: []
};

GameRegistry.add(PhonicsGame);
