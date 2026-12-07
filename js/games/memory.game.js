/**
 * @fileoverview Juego: Memory de parejas
 * @description Levanta cartas de dos en dos y encuentra las parejas: iguales, dibujo y palabra,
 *   relaciones, sinónimos, antónimos y familias de palabras según el curso.
 * @area len (Lengua castellana)
 * @courses inf3, inf4, inf5, p1, p2, p3, p4, p5, p6
 * @engine MemoryEngine
 * @dataSource memory (carga datos desde data/games/memory.json)
 */

const MemoryGame = {
  id: 'memory',
  title: 'Memory de parejas',
  subtitle: 'Encuentra las parejas escondidas',
  learn: 'Entrena la atención y la memoria mientras relacionas dibujos, palabras y significados.',
  area: 'len',
  courses: ['inf3', 'inf4', 'inf5', 'p1', 'p2', 'p3', 'p4', 'p5', 'p6'],
  duration: '4 min',
  level: 1,
  emoji: '🃏',
  mode: 'memory',
  instructions: [
    'Toca una carta para darle la vuelta y después otra.',
    'Si forman pareja, se quedan descubiertas. Si no, se vuelven a tapar: ¡recuerda dónde estaban!',
    'Encuentra todas las parejas con los menos intentos posibles.'
  ],
  curriculum: {
    etapa: 'Educación Infantil y Primaria',
    ciclo: 'Segundo ciclo de Infantil (3 a 5 años) y Educación Primaria (1º a 6º)',
    area: 'Lengua Castellana y Literatura (Primaria) / Descubrimiento y Exploración del Entorno y Comunicación y Representación de la Realidad (Infantil)',
    competencias: [
      { code: 'CE4', text: 'Comprender e interpretar textos escritos y multimodales, reconociendo el sentido global, las ideas principales y la información explícita e implícita, y realizando con ayuda reflexiones elementales sobre aspectos formales y de contenido, para adquirir y construir conocimiento y para responder a necesidades e intereses comunicativos diversos.' },
      { code: 'CE9', text: 'Reflexionar de forma guiada sobre el lenguaje a partir de procesos de producción y comprensión de textos en contextos significativos, utilizando la terminología elemental adecuada, para iniciarse en el desarrollo de la conciencia lingüística y para mejorar las destrezas de producción y comprensión oral y escrita.' },
      { code: 'Infantil CE1', text: 'Identificar las características de materiales, objetos y colecciones y establecer relaciones entre ellos, mediante la exploración, la manipulación sensorial, el manejo de herramientas sencillas y el desarrollo de destrezas lógico-matemáticas para descubrir y crear una idea cada vez más compleja del mundo.' }
    ],
    criterios: [
      'Infantil 1.1. Establecer distintas relaciones entre los objetos a partir de sus cualidades o atributos, mostrando curiosidad e interés.',
      '4.1. (1º-2º) Comprender el sentido global y la información relevante de textos cercanos, escritos y multimodales, a partir de estrategias básicas de comprensión antes, durante y después de la lectura.',
      '9.1. (1º-2º) Formular conclusiones elementales sobre el funcionamiento de la lengua, prestando especial atención a la concordancia y a las relaciones de significado entre las palabras, a partir de la observación, comparación y transformación de palabras y enunciados, en un proceso acompañado de producción o comprensión de textos en contextos significativos.',
      '9.1. (3º-4º) Formular conclusiones elementales sobre el funcionamiento de la lengua, prestando especial atención a la relación entre sustantivos, adjetivos y verbos, a partir de la observación, comparación y transformación de palabras, enunciados y textos, en un proceso acompañado de producción o comprensión de textos en contextos significativos.',
      '9.1. (5º-6º) Establecer generalizaciones sobre aspectos básicos del funcionamiento de la lengua de manera acompañada, formulando hipótesis y buscando contraejemplos, a partir de la observación, comparación y transformación de palabras, enunciados y textos, en un proceso acompañado de producción o comprensión de textos en contextos significativos.'
    ],
    saberes: [
      'Infantil, Descubrimiento, A. Diálogo corporal con el entorno: cualidades o atributos de objetos y materiales. Relaciones de orden, correspondencia, clasificación y comparación.',
      'Infantil, Comunicación, D. Aproximación al lenguaje escrito: otros códigos de representación gráfica: imágenes, símbolos, números…',
      'D. Reflexión sobre la lengua (1º-2º): procedimientos elementales de adquisición de vocabulario. Reflexión contextualizada sobre la relación de significado entre unas palabras y otras.',
      'D. Reflexión sobre la lengua (3º-4º): procedimientos elementales de adquisición de vocabulario. Similitudes y diferencias de forma y significado entre palabras de la misma familia léxica o semántica.',
      'D. Reflexión sobre la lengua (5º-6º): procedimientos básicos de adquisición de vocabulario.'
    ],
    clave: ['CCL', 'CPSAA', 'STEM'],
    source: 'https://educagob.educacionfpydeportes.gob.es/curriculo/curriculo-lomloe/menu-curriculos-basicos/ed-primaria/areas/lengua-castellana.html'
  },
  dataSource: 'memory',
  roundCount: 1,
  rounds: []
};

GameRegistry.add(MemoryGame);
