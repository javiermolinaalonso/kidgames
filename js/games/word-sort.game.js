/**
 * @fileoverview Juego: Word sort
 * @description Clasifica palabras en inglés por categorías (food, clothes, animals, jobs, places in town) y, en 6º, por clase de palabra (noun, verb, adjective).
 * @area eng (Lengua extranjera)
 * @courses p4, p5, p6
 * @engine SortEngine
 * @dataSource word-sort (carga datos desde data/games/word-sort.json)
 */

const WordSortGame = {
  id: 'word-sort',
  title: 'Word sort',
  subtitle: 'Clasifica palabras en inglés',
  learn: 'Repasa vocabulario en inglés llevando cada palabra a su grupo: comida, ropa, animales, profesiones y lugares de la ciudad; en 6º, sustantivos, verbos y adjetivos.',
  area: 'eng',
  courses: ['p4', 'p5', 'p6'],
  duration: '4 min',
  level: 2,
  emoji: '🗃️',
  mode: 'sort',
  instructions: [
    'Escucha y lee la palabra en inglés.',
    'Piensa qué significa o qué hace en la frase.',
    'Toca el grupo donde va. Si te equivocas, puedes volver a intentarlo.'
  ],
  curriculum: {
    etapa: 'Educación Primaria',
    ciclo: 'Segundo ciclo (4º) y tercer ciclo (5º-6º)',
    area: 'Lengua Extranjera (Inglés)',
    competencias: [
      { code: 'CE1', text: 'Comprender el sentido general e información específica y predecible de textos breves y sencillos, expresados de forma clara y en la lengua estándar, haciendo uso de diversas estrategias y recurriendo, cuando sea necesario, al uso de distintos tipos de apoyo, para desarrollar el repertorio lingüístico y para responder a necesidades comunicativas cotidianas.' }
    ],
    criterios: [
      '1.1 (segundo ciclo). Reconocer e interpretar el sentido global, así como palabras y frases previamente indicadas, en textos orales, escritos y multimodales, breves y sencillos, sobre temas frecuentes y cotidianos de relevancia personal y próximos a su experiencia.',
      '1.1 (tercer ciclo). Reconocer, interpretar y analizar el sentido global, así como palabras y frases específicas de textos orales, escritos y multimodales breves y sencillos sobre temas frecuentes y cotidianos de relevancia personal y ámbitos próximos a su experiencia.'
    ],
    saberes: [
      'A. Comunicación (segundo ciclo): léxico elemental y de interés para el alumnado relativo a relaciones interpersonales próximas, vivienda, lugares y entornos cercanos.',
      'A. Comunicación (tercer ciclo): léxico básico y de interés para el alumnado relativo a identificación personal, relaciones interpersonales próximas, lugares y entornos cercanos, ocio y tiempo libre, vida cotidiana.',
      'A. Comunicación (tercer ciclo): unidades lingüísticas básicas y significados asociados a dichas unidades, tales como expresión de la entidad y sus propiedades.'
    ],
    clave: ['CCL', 'CP'],
    source: 'https://educagob.educacionfpydeportes.gob.es/curriculo/curriculo-lomloe/menu-curriculos-basicos/ed-primaria/areas/lengua-extranjera/criterios-evaluacion-tercer-ciclo.html'
  },
  dataSource: 'word-sort',
  roundCount: 8,
  rounds: []
};

GameRegistry.add(WordSortGame);
