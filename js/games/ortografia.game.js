/**
 * @fileoverview Juego: Cazador de erratas
 * @description Detecta errores de b/v, g/j y h.
 * @area len (Lengua castellana)
 * @courses p4, p5, p6
 * @engine QuizEngine
 * @dataSource ortografia (carga datos desde /data/games/ortografia.json)
 */

const OrtografiaGame = {
  id: 'ortografia',
  title: 'Cazador de erratas',
  subtitle: 'B/V, G/J y H en su sitio',
  learn: 'Detecta errores de b/v, g/j y h.',
  area: 'len',
  courses: ['p4', 'p5', 'p6'],
  duration: '4 min',
  level: 3,
  emoji: '✏️',
  mode: 'quiz',
  instructions: [
    'Lee la palabra con atención.',
    'Decide si está bien escrita o tiene un error.',
    'Toca la opción correcta.'
  ],
  curriculum: {
    etapa: 'Educación Primaria',
    ciclo: 'Segundo y tercer ciclo (4º-6º)',
    area: 'Lengua castellana y Literatura',
    competencias: [
      { code: 'CE5', text: 'Producir textos escritos y multimodales, con corrección gramatical y ortográfica básicas, secuenciando correctamente los contenidos y aplicando estrategias elementales de planificación, redacción, revisión y edición.' },
      { code: 'CE9', text: 'Reflexionar de forma guiada sobre el lenguaje a partir de procesos de producción y comprensión de textos en contextos significativos, utilizando la terminología elemental adecuada.' }
    ],
    criterios: [
      '5.2. Revisar los textos propios de manera guiada y hacer propuestas de mejora argumentando los cambios.',
      '9.1. Formular conclusiones elementales sobre el funcionamiento de la lengua, prestando especial atención a las relaciones de concordancia, a las reglas ortográficas básicas y a los signos de puntuación.'
    ],
    saberes: [
      'D. Reflexión sobre la lengua y sus usos: estrategias de observación de las reglas ortográficas básicas.',
      'D. Uso de diccionarios, en distintos soportes, para la corrección ortográfica.'
    ],
    clave: ['CCL', 'CPSAA'],
    source: 'https://educagob.educacionfpydeportes.gob.es/curriculo/curriculo-lomloe/menu-curriculos-basicos/ed-primaria/areas/lengua-castellana/criterios-evaluacion-segundo-ciclo.html'
  },
  // Textos de búsqueda solo en 4º (Curriculum.pageCopy): su banco tiene b/v, g/j y h. En 5º y 6º,
  // ficha general hasta revisar sus bancos. No es un dictado: se elige la palabra bien escrita.
  seo: {
    title: 'Juego de ortografía para {curso} | ColeJuegos',
    h1: 'Ortografía para {curso}: b/v, g/j y h',
    lead: 'Elige la palabra bien escrita y repasa b/v, g/j y h con reglas como -bir, -aje o hue-. {curso} · {duracion} · sin registro.',
    description: 'Juego online de ortografía para {curso}: elige la palabra bien escrita y practica {practica}. Gratis, sin registro ni anuncios.',
    anchor: 'Juego de ortografía para {curso}',
    enCasa: [
      'Una partida son 6 palabras y dura unos {duracion}: sirve para repasar antes de escribir un texto o al corregirlo.',
      'Antes de elegir, decid en voz alta qué regla ayuda: hue- lleva H, -aje lleva J, br- y bl- llevan B.',
      'Al terminar, apuntad las palabras que han costado y buscadlas en el diccionario.'
    ],
    cursos: {
      p4: {
        practica: 'b/v, g/j y h, además de ll/y y m antes de p y b',
        ejemplos: [
          { title: 'B o V', match: 'se escriben? con [BV]\\b', explain: true, n: 2 },
          { title: 'G o J', match: 'se escriben? con [GJ]\\b', explain: true, n: 2 },
          { title: 'H', match: 'se escribe con H|llevan? H', explain: true, n: 2 }
        ]
      }
    }
  },
  dataSource: 'ortografia',
  roundCount: 6,
  rounds: []
};

GameRegistry.add(OrtografiaGame);
