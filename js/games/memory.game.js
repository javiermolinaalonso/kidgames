/**
 * @fileoverview Juego: Memory de parejas
 * @description Levanta cartas de dos en dos y encuentra las parejas de imágenes iguales;
 *   más parejas, menos vista previa e imágenes más parecidas según el curso.
 * @area mat (Matemáticas; Descubrimiento del entorno en Infantil)
 * @courses inf3, inf4, inf5, p1, p2, p3, p4, p5, p6
 * @engine MemoryEngine
 * @dataSource memory (carga datos desde data/games/memory.json)
 */

const MemoryGame = {
  id: 'memory',
  title: 'Memory de parejas',
  subtitle: 'Encuentra las parejas de imágenes iguales',
  learn: 'Entrena la atención y la memoria visual: recuerda dónde está cada imagen para encontrar su pareja.',
  area: 'mat',
  courses: ['inf3', 'inf4', 'inf5', 'p1', 'p2', 'p3', 'p4', 'p5', 'p6'],
  duration: '4 min',
  level: 1,
  emoji: '🃏',
  mode: 'memory',
  instructions: [
    'Toca una carta para darle la vuelta y después otra.',
    'Si las dos imágenes son iguales, se quedan descubiertas. Si no, se vuelven a tapar: ¡recuerda dónde estaban!',
    'Encuentra todas las parejas con los menos intentos posibles.'
  ],
  curriculum: {
    etapa: 'Educación Infantil y Primaria',
    ciclo: 'Segundo ciclo de Infantil (3 a 5 años) y Educación Primaria (1º a 6º)',
    area: 'Matemáticas (Primaria) / Descubrimiento y Exploración del Entorno (Infantil)',
    competencias: [
      { code: 'CE7', text: 'Desarrollar destrezas personales que ayuden a identificar y gestionar emociones al enfrentarse a retos matemáticos, fomentando la confianza en las propias posibilidades, aceptando el error como parte del proceso de aprendizaje y adaptándose a las situaciones de incertidumbre, para mejorar la perseverancia y disfrutar en el aprendizaje de las matemáticas.' },
      { code: 'Infantil CE1', text: 'Identificar las características de materiales, objetos y colecciones y establecer relaciones entre ellos, mediante la exploración, la manipulación sensorial, el manejo de herramientas sencillas y el desarrollo de destrezas lógico-matemáticas para descubrir y crear una idea cada vez más compleja del mundo.' }
    ],
    criterios: [
      'Infantil 1.1. Establecer distintas relaciones entre los objetos a partir de sus cualidades o atributos, mostrando curiosidad e interés.',
      '7.2. (1º-2º) Expresar actitudes positivas ante retos matemáticos, valorando el error como una oportunidad de aprendizaje.',
      '7.2. (3º-4º) Mostrar actitudes positivas ante retos matemáticos tales como el esfuerzo y la flexibilidad, valorando el error como una oportunidad de aprendizaje.',
      '7.2. (5º-6º) Elegir actitudes positivas ante retos matemáticos, tales como la perseverancia y la responsabilidad, valorando el error como una oportunidad de aprendizaje.'
    ],
    saberes: [
      'Infantil, Descubrimiento, A. Diálogo corporal con el entorno: cualidades o atributos de objetos y materiales. Relaciones de orden, correspondencia, clasificación y comparación.',
      'C. Sentido espacial, 2. Localización y sistemas de representación (1º-2º): posición relativa de objetos en el espacio e interpretación de movimientos.',
      'C. Sentido espacial, 2. Localización y sistemas de representación (3º-4º): descripción de la posición relativa de objetos en el espacio o de sus representaciones.',
      'F. Sentido socioafectivo, 1. Creencias, actitudes y emociones (1º-2º): gestión emocional: estrategias de identificación y expresión de las propias emociones ante las matemáticas. Curiosidad e iniciativa en el aprendizaje de las matemáticas.',
      'F. Sentido socioafectivo, 1. Creencias, actitudes y emociones (3º-4º): iniciativa y tolerancia ante la frustración en el aprendizaje de las matemáticas.',
      'F. Sentido socioafectivo, 1. Creencias, actitudes y emociones (5º-6º): estrategias de mejora de la perseverancia y el sentido de la responsabilidad hacia el aprendizaje de las matemáticas. Flexibilidad cognitiva, adaptación y cambio de estrategia en caso necesario. Valoración del error como oportunidad de aprendizaje.'
    ],
    clave: ['STEM', 'CPSAA'],
    source: 'https://educagob.educacionfpydeportes.gob.es/curriculo/curriculo-lomloe/menu-curriculos-basicos/ed-primaria/areas/matematicas.html'
  },
  dataSource: 'memory',
  roundCount: 1,
  rounds: []
};

GameRegistry.add(MemoryGame);
