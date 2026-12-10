/**
 * @fileoverview Juego: Ordena las letras
 * @description Mira el dibujo, escucha la palabra y toca sus letras en orden para escribirla.
 * @area len (Lengua castellana; Comunicación y representación en Infantil)
 * @courses inf5, p1, p2
 * @engine OrderEngine (config.order.kind: "letters")
 * @dataSource ordenar-letras (carga datos desde data/games/ordenar-letras.json)
 */

const OrdenarLetrasGame = {
  id: 'ordenar-letras',
  title: 'Ordena las letras',
  subtitle: 'Escribe la palabra del dibujo',
  learn: 'Escribe palabras ordenando sus letras: cada sonido, su letra.',
  area: 'len',
  courses: ['inf5', 'p1', 'p2'],
  duration: '3 min',
  level: 1,
  emoji: '🔡',
  mode: 'order',
  instructions: [
    'Mira el dibujo y escucha la palabra.',
    'Toca las letras en orden, de la primera a la última.',
    'Si dudas, dila despacio: cada sonido es una letra.'
  ],
  curriculum: {
    etapa: 'Educación Infantil y Primaria',
    ciclo: 'Segundo ciclo de Infantil (5 años) y primer ciclo de Primaria (1º-2º)',
    area: 'Comunicación y representación de la realidad / Lengua castellana y Literatura',
    competencias: [
      { code: 'CE4 (Infantil)', text: 'Participar por iniciativa propia en actividades relacionadas con textos escritos, mostrando interés y curiosidad por comprender su funcionalidad y algunas de sus características.' },
      { code: 'CE5 (Primaria)', text: 'Producir textos escritos y multimodales, con corrección gramatical y ortográfica básicas, secuenciando correctamente los contenidos y aplicando estrategias elementales de planificación, textualización, revisión y edición, para construir conocimiento y para dar respuesta a demandas comunicativas concretas.' },
      { code: 'CE9 (Primaria)', text: 'Reflexionar de forma guiada sobre el lenguaje a partir de procesos de producción y comprensión de textos en contextos significativos, utilizando la terminología elemental adecuada, para iniciarse en el desarrollo de la conciencia lingüística y para mejorar las destrezas de producción y comprensión oral y escrita.' }
    ],
    criterios: [
      'Infantil 4.1. Mostrar interés por comunicarse a través de códigos escritos, convencionales o no, valorando su función comunicativa.',
      'Primaria 5.1. Producir textos escritos y multimodales sencillos y coherentes en distintos soportes, desde las diferentes etapas del proceso evolutivo de la escritura, ajustándose a modelos dados y movilizando, de manera acompañada, estrategias elementales, individuales o grupales, de planificación, textualización y revisión.',
      'Primaria 9.1. Formular conclusiones elementales sobre el funcionamiento de la lengua, prestando especial atención a la concordancia y a las relaciones de significado entre las palabras, a partir de la observación, comparación y transformación de palabras y enunciados, en un proceso acompañado de producción o comprensión de textos en contextos significativos.'
    ],
    saberes: [
      'Infantil C. Comunicación verbal oral: discriminación auditiva y conciencia fonológica.',
      'Infantil D. Aproximación al lenguaje escrito: las propiedades del sistema de escritura: hipótesis cuantitativas y cualitativas.',
      'Primaria B. Comunicación, 3. Procesos: producción escrita: convenciones del código escrito y ortografía natural.',
      'Primaria D. Reflexión sobre la lengua: diferencias elementales entre lengua oral y lengua escrita.'
    ],
    clave: ['CCL', 'CPSAA'],
    source: 'https://educagob.educacionfpydeportes.gob.es/curriculo/curriculo-lomloe/menu-curriculos-basicos/ed-primaria/areas/lengua-castellana/criterios-evaluacion-primer-ciclo.html'
  },
  dataSource: 'ordenar-letras',
  roundCount: 6,
  rounds: []
};

GameRegistry.add(OrdenarLetrasGame);
