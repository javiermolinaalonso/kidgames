/**
 * @fileoverview Juego: Detective de sílabas
 * @description Cuenta sílabas y descubre palabras del día a día.
 * @area len (Lengua castellana)
 * @courses p1, p2
 * @engine QuizEngine
 * @dataSource silabas (carga datos desde /data/games/silabas.json)
 */

const SilabasGame = {
  id: 'silabas',
  title: 'Detective de sílabas',
  subtitle: 'Aplaude y cuenta las sílabas',
  learn: 'Cuenta sílabas y descubre palabras del día a día.',
  area: 'len',
  courses: ['p1', 'p2'],
  duration: '3 min',
  level: 1,
  emoji: '👏',
  mode: 'quiz',
  instructions: [
    'Escucha la palabra despacio.',
    'Aplaude o cuenta sus golpes de voz.',
    'Toca el número de sílabas.'
  ],
  curriculum: {
    etapa: 'Educación Primaria',
    ciclo: 'Primer ciclo (1º-2º)',
    area: 'Lengua castellana y Literatura',
    competencias: [
      { code: 'CE4', text: 'Comprender e interpretar textos escritos y multimodales, reconociendo el sentido global, las ideas principales y la información explícita e implícita.' },
      { code: 'CE9', text: 'Reflexionar de forma guiada sobre el lenguaje a partir de procesos de producción y comprensión de textos en contextos significativos, utilizando la terminología elemental adecuada.' }
    ],
    criterios: [
      '4.1. Comprender el sentido global y la información relevante de textos cercanos, escritos y multimodales, a partir de estrategias básicas de comprensión.',
      '9.1. Formular conclusiones elementales sobre el funcionamiento de la lengua, a partir de la observación, comparación y transformación de palabras y enunciados.'
    ],
    saberes: [
      'D. Reflexión sobre la lengua y sus usos: aproximación a la lengua como sistema con distintos niveles: sonidos y letras, palabras, oraciones y textos.',
      'Procedimientos elementales de adquisición de vocabulario.'
    ],
    clave: ['CCL', 'CPSAA'],
    source: 'https://educagob.educacionfpydeportes.gob.es/curriculo/curriculo-lomloe/menu-curriculos-basicos/ed-primaria/areas/lengua-castellana/criterios-evaluacion-primer-ciclo.html'
  },
  // Textos de búsqueda solo en 1º (Curriculum.pageCopy): la mecánica es escuchar la palabra y contar
  // sus sílabas (opciones 1-4); no se separan por escrito ni se forman palabras. En 2º, ficha general.
  seo: {
    title: 'Juego para contar sílabas en {curso} | ColeJuegos',
    h1: 'Contar sílabas en {curso}',
    lead: 'Escucha la palabra, da una palmada por cada sílaba y toca cuántas tiene: «pelota», pe-lo-ta, 3. Solo se cuentan; no se separan por escrito ni se forman palabras. {curso} · {duracion} · sin registro.',
    description: 'Juego online para contar sílabas en {curso}: escucha {practica}, da palmadas y toca cuántas sílabas tiene cada una. Gratis, sin registro ni anuncios.',
    anchor: 'Juego para contar sílabas en {curso}',
    enCasa: [
      'Una partida son 6 palabras y dura unos {duracion}: cabe en un rato de lectura en casa o en el aula.',
      'Decid la palabra despacio y dad una palmada por cada golpe de voz antes de tocar el número.',
      'Si falla, repetid la palabra juntos con palmadas y volved a intentarlo.'
    ],
    cursos: {
      p1: {
        practica: 'palabras del día a día de una a cuatro sílabas',
        ejemplos: [
          { title: 'Palabras de 1 sílaba', match: 'tiene 1 sílaba:', explain: true, n: 2 },
          { title: 'Palabras de 2 sílabas', match: 'tiene 2 sílabas:', explain: true, n: 2 },
          { title: 'Palabras de 3 sílabas', match: 'tiene 3 sílabas:', explain: true, n: 2 },
          { title: 'Palabras de 4 sílabas', match: 'tiene 4 sílabas:', explain: true, n: 1 }
        ]
      }
    }
  },
  dataSource: 'silabas',
  roundCount: 6,
  rounds: []
};

GameRegistry.add(SilabasGame);
