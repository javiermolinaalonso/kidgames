/**
 * @fileoverview Juego: Colorear mandalas
 * @description Elige un mandala y píntalo rellenando cada sección con el bote de pintura.
 * @area art (Educación Artística)
 * @courses inf3, inf4, inf5, p1, p2, p3, p4, p5, p6
 * @engine ColoringEngine
 * @dataSource mandalas (carga datos desde data/games/mandalas.json)
 */

const MandalasGame = {
  id: 'mandalas',
  title: 'Colorear mandalas',
  subtitle: 'Pinta mandalas con el bote de pintura',
  learn: 'Explora el color, la forma y la simetría creando tu propia composición, sin respuestas buenas ni malas.',
  area: 'art',
  courses: ['inf3', 'inf4', 'inf5', 'p1', 'p2', 'p3', 'p4', 'p5', 'p6'],
  duration: '5 min',
  level: 1,
  emoji: '🎨',
  mode: 'coloring',
  instructions: [
    'Elige el mandala que más te guste.',
    'Toca un color y después toca una parte del mandala: se pinta entera.',
    'Puedes repintar y deshacer. Cuando pintes todas las partes, ¡habrás terminado tu obra!'
  ],
  curriculum: {
    etapa: 'Educación Infantil y Primaria',
    ciclo: 'Segundo ciclo de Infantil (3 a 5 años) y Educación Primaria (1º a 6º)',
    area: 'Educación Artística, Educación Plástica y Visual (Primaria) / Comunicación y Representación de la Realidad (Infantil)',
    competencias: [
      { code: 'CE3', text: 'Expresar y comunicar de manera creativa ideas, sentimientos y emociones, experimentando con las posibilidades del sonido, la imagen, el cuerpo y los medios digitales, para producir obras propias.' },
      { code: 'Infantil CE3', text: 'Producir mensajes de manera eficaz, personal y creativa utilizando diferentes lenguajes, descubriendo los códigos de cada uno de ellos y explorando sus posibilidades expresivas para responder a diferentes necesidades comunicativas.' }
    ],
    criterios: [
      'Infantil 3.4. Elaborar creaciones plásticas, explorando y utilizando diferentes materiales y técnicas y participando activamente en el trabajo en grupo cuando se precise.',
      '3.1. (1º-2º) Producir obras propias de manera guiada, utilizando algunas de las posibilidades expresivas del cuerpo, el sonido, la imagen y los medios digitales básicos, y mostrando confianza en las capacidades propias.',
      '3.2. (3º-4º) Expresar con creatividad ideas, sentimientos y emociones a través de manifestaciones artísticas básicas, experimentando con los diferentes lenguajes e instrumentos a su alcance.',
      '3.2. (5º-6º) Expresar con creatividad ideas, sentimientos y emociones a través de diversas manifestaciones artísticas, utilizando los diferentes lenguajes e instrumentos a su alcance, mostrando confianza en las propias capacidades y perfeccionando la ejecución.'
    ],
    saberes: [
      'Infantil, Comunicación, G. El lenguaje y la expresión plásticos y visuales: materiales específicos e inespecíficos, elementos, técnicas y procedimientos plásticos.',
      'C. Artes plásticas, visuales y audiovisuales (1º-2º): elementos configurativos básicos del lenguaje visual: punto, línea, plano, textura, color.',
      'C. Artes plásticas, visuales y audiovisuales (3º-4º): elementos configurativos básicos del lenguaje visual y sus posibilidades expresivas: punto, línea, plano, textura, color.',
      'C. Artes plásticas, visuales y audiovisuales (5º-6º): elementos configurativos del lenguaje visual y sus posibilidades expresivas: punto, línea, plano, textura, color.',
      'B. Creación e interpretación (1º-2º): interés tanto por el proceso como por el producto final en producciones plásticas, visuales, audiovisuales, musicales, escénicas y performativas.'
    ],
    clave: ['CCEC', 'CD', 'CPSAA'],
    source: 'https://educagob.educacionfpydeportes.gob.es/curriculo/curriculo-lomloe/menu-curriculos-basicos/ed-primaria/areas/educacion-artistica.html'
  },
  dataSource: 'mandalas',
  roundCount: 1,
  rounds: []
};

GameRegistry.add(MandalasGame);
