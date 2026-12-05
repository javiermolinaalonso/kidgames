/**
 * @fileoverview Juego: Sopa de letras
 * @description Encuentra las palabras de un tema escondidas en una cuadrícula de letras.
 * @area len (Lengua castellana)
 * @courses p1, p2, p3, p4, p5, p6
 * @engine WordSearchEngine
 * @dataSource sopa-letras (carga datos desde data/games/sopa-letras.json)
 */

const SopaLetrasGame = {
  id: 'sopa-letras',
  title: 'Sopa de letras',
  subtitle: 'Encuentra las palabras escondidas',
  learn: 'Reconoce palabras escritas y amplía el vocabulario de cada tema buscando palabras escondidas.',
  area: 'len',
  courses: ['p1', 'p2', 'p3', 'p4', 'p5', 'p6'],
  duration: '4 min',
  level: 1,
  emoji: '🔤',
  mode: 'wordsearch',
  instructions: [
    'Mira la lista de palabras que tienes que encontrar.',
    'Pulsa en la primera letra de una palabra y arrastra hasta la última. También puedes tocar la primera letra y después la última.',
    'Cada palabra que encuentres se pinta de color y se tacha en la lista. Si te atascas, pulsa la pista.'
  ],
  curriculum: {
    etapa: 'Educación Primaria',
    ciclo: 'Todos los ciclos (1º a 6º)',
    area: 'Lengua Castellana y Literatura',
    competencias: [
      { code: 'CE9', text: 'Reflexionar de forma guiada sobre el lenguaje a partir de procesos de producción y comprensión de textos en contextos significativos, utilizando la terminología elemental adecuada, para iniciarse en el desarrollo de la conciencia lingüística y para mejorar las destrezas de producción y comprensión oral y escrita.' }
    ],
    criterios: [
      '9.1. (1º-2º) Formular conclusiones elementales sobre el funcionamiento de la lengua, prestando especial atención a la concordancia y a las relaciones de significado entre las palabras, a partir de la observación, comparación y transformación de palabras y enunciados, en un proceso acompañado de producción o comprensión de textos en contextos significativos.',
      '9.1. (3º-4º) Formular conclusiones elementales sobre el funcionamiento de la lengua, prestando especial atención a la relación entre sustantivos, adjetivos y verbos, a partir de la observación, comparación y transformación de palabras, enunciados y textos, en un proceso acompañado de producción o comprensión de textos en contextos significativos.',
      '9.1. (5º-6º) Establecer generalizaciones sobre aspectos básicos del funcionamiento de la lengua de manera acompañada, formulando hipótesis y buscando contraejemplos, a partir de la observación, comparación y transformación de palabras, enunciados y textos, en un proceso acompañado de producción o comprensión de textos en contextos significativos.'
    ],
    saberes: [
      'D. Reflexión sobre la lengua (1º-2º): procedimientos elementales de adquisición de vocabulario. Reflexión contextualizada sobre la relación de significado entre unas palabras y otras.',
      'D. Reflexión sobre la lengua (3º-4º): procedimientos elementales de adquisición de vocabulario. Similitudes y diferencias de forma y significado entre palabras de la misma familia léxica o semántica.',
      'D. Reflexión sobre la lengua (5º-6º): procedimientos básicos de adquisición de vocabulario.',
      'B. Comunicación, 3. Procesos (1º-2º), Producción escrita: convenciones del código escrito y ortografía natural.'
    ],
    clave: ['CCL', 'CPSAA'],
    source: 'https://educagob.educacionfpydeportes.gob.es/curriculo/curriculo-lomloe/menu-curriculos-basicos/ed-primaria/areas/lengua-castellana/criterios-evaluacion-primer-ciclo.html'
  },
  dataSource: 'sopa-letras',
  roundCount: 3,
  rounds: []
};

GameRegistry.add(SopaLetrasGame);
