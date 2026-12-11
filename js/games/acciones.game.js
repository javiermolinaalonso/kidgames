/**
 * @fileoverview Juego: What are they doing?
 * @description Acciones, rutinas y pasado simple en inglés con dibujos.
 * @area eng (Lengua extranjera)
 * @courses p4, p5, p6
 * @engine QuizEngine
 * @dataSource acciones (carga datos desde /data/games/acciones.json)
 */

const AccionesGame = {
  id: 'acciones',
  title: 'What are they doing?',
  subtitle: 'Acciones y rutinas en inglés',
  learn: 'Reconoce acciones y rutinas en inglés: verbos, presente continuo y pasado de verbos irregulares.',
  area: 'eng',
  courses: ['p4', 'p5', 'p6'],
  duration: '4 min',
  level: 2,
  emoji: '🏊',
  mode: 'quiz',
  instructions: [
    'Mira el dibujo y escucha la pregunta en inglés.',
    'Toca la frase que dice lo que pasa.',
    'Puedes repetir el audio con el botón de altavoz.'
  ],
  curriculum: {
    etapa: 'Educación Primaria',
    ciclo: 'Segundo y tercer ciclo (4º-6º)',
    area: 'Lengua extranjera (Inglés)',
    competencias: [
      { code: 'CE1', text: 'Comprender el sentido general e información específica y predecible de textos breves y sencillos, expresados de forma clara y en la lengua estándar, haciendo uso de diversas estrategias y recurriendo, cuando sea necesario, al uso de distintos tipos de apoyo, para desarrollar el repertorio lingüístico y para responder a necesidades comunicativas cotidianas.' }
    ],
    criterios: [
      '1.1. (2.º ciclo) Reconocer e interpretar el sentido global, así como palabras y frases previamente indicadas, en textos orales, escritos y multimodales, breves y sencillos, sobre temas frecuentes y cotidianos de relevancia personal y próximos a su experiencia.',
      '1.1. (3.er ciclo) Reconocer, interpretar y analizar el sentido global, así como palabras y frases específicas de textos orales, escritos y multimodales breves y sencillos sobre temas frecuentes y cotidianos de relevancia personal y ámbitos próximos a su experiencia.',
      '1.2. Seleccionar y aplicar, de forma guiada, estrategias adecuadas en situaciones comunicativas cotidianas y de relevancia para el alumnado, para captar el sentido global y procesar informaciones explícitas en textos breves y sencillos.'
    ],
    saberes: [
      'A. Comunicación: funciones comunicativas básicas: describir personas, objetos y lugares; pedir e intercambiar información sobre cuestiones cotidianas; describir rutinas.',
      'A. Comunicación (3.er ciclo): situar eventos en el tiempo; unidades lingüísticas básicas como la expresión del tiempo.',
      'A. Comunicación (3.er ciclo): léxico básico relativo a ocio y tiempo libre y vida cotidiana.'
    ],
    clave: ['CCL', 'CP', 'CD'],
    source: 'https://educagob.educacionfpydeportes.gob.es/curriculo/curriculo-lomloe/menu-curriculos-basicos/ed-primaria/areas/lengua-extranjera/criterios-evaluacion-tercer-ciclo.html'
  },
  dataSource: 'acciones',
  roundCount: 6,
  rounds: []
};

GameRegistry.add(AccionesGame);
