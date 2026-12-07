/**
 * @fileoverview Juego: Crucigrama
 * @description Escribe las palabras de un tema en una cuadrícula a partir de dibujos o definiciones.
 * @area len (Lengua castellana)
 * @courses p1, p2, p3, p4, p5, p6
 * @engine CrosswordEngine
 * @dataSource crucigrama (carga datos desde data/games/crucigrama.json)
 */

const CrucigramaGame = {
  id: 'crucigrama',
  title: 'Crucigrama',
  subtitle: 'Escribe las palabras que se cruzan',
  learn: 'Amplía el vocabulario de cada tema y practica la escritura correcta de las palabras a partir de dibujos y definiciones.',
  area: 'len',
  courses: ['p1', 'p2', 'p3', 'p4', 'p5', 'p6'],
  duration: '5 min',
  level: 2,
  emoji: '✏️',
  mode: 'crossword',
  instructions: [
    'Toca una casilla o una pista: se marca la palabra que tienes que escribir.',
    'Escribe con el teclado de la pantalla. Si tocas otra vez una casilla donde se cruzan dos palabras, cambias de una a otra.',
    'Cuando llenas una palabra se comprueba sola: si está bien se pone verde; si no, las letras en rojo se borran. Si te atascas, pulsa la pista.'
  ],
  curriculum: {
    etapa: 'Educación Primaria',
    ciclo: 'Todos los ciclos (1º a 6º)',
    area: 'Lengua Castellana y Literatura',
    competencias: [
      { code: 'CE4', text: 'Comprender e interpretar textos escritos y multimodales, reconociendo el sentido global, las ideas principales y la información explícita e implícita, y realizando con ayuda reflexiones elementales sobre aspectos formales y de contenido, para adquirir y construir conocimiento y para responder a necesidades e intereses comunicativos diversos.' },
      { code: 'CE5', text: 'Producir textos escritos y multimodales, con corrección gramatical y ortográfica básicas, secuenciando correctamente los contenidos y aplicando estrategias elementales de planificación, textualización, revisión y edición, para construir conocimiento y para dar respuesta a demandas comunicativas concretas.' }
    ],
    criterios: [
      '4.1. (3º-4º) Comprender el sentido global y la información relevante de textos sencillos, escritos y multimodales, realizando inferencias a partir de estrategias básicas de comprensión antes, durante y después de la lectura.',
      '4.1. (5º-6º) Comprender el sentido global y la información relevante de textos escritos y multimodales, realizando inferencias y a partir de estrategias básicas de comprensión antes, durante y después de la lectura.',
      '5.1. (1º-2º) Producir textos escritos y multimodales sencillos y coherentes en distintos soportes, desde las diferentes etapas del proceso evolutivo de la escritura, ajustándose a modelos dados y movilizando, de manera acompañada, estrategias elementales, individuales o grupales, de planificación, textualización y revisión.',
      '5.1. (3º-4º) Producir textos escritos y multimodales sencillos, con coherencia y adecuación, en distintos soportes, iniciándose en el uso de las normas gramaticales y ortográficas más sencillas al servicio de la cohesión y progresando, de manera acompañada, en la movilización de estrategias sencillas, individuales o grupales, de planificación, textualización y revisión.'
    ],
    saberes: [
      'B. Comunicación, 3. Procesos (1º-2º), Producción escrita: convenciones del código escrito y ortografía natural.',
      'B. Comunicación, 3. Procesos (3º-4º), Producción escrita: convenciones del código escrito y ortografía reglada básica.',
      'B. Comunicación, 3. Procesos (5º-6º), Producción escrita: ortografía reglada en la textualización y la autocorrección.',
      'D. Reflexión sobre la lengua (1º-2º): procedimientos elementales de adquisición de vocabulario. Reflexión contextualizada sobre la relación de significado entre unas palabras y otras.',
      'D. Reflexión sobre la lengua (3º-4º): procedimientos elementales de adquisición de vocabulario. Similitudes y diferencias de forma y significado entre palabras de la misma familia léxica o semántica.',
      'D. Reflexión sobre la lengua (5º-6º): procedimientos básicos de adquisición de vocabulario.'
    ],
    clave: ['CCL', 'CPSAA'],
    source: 'https://educagob.educacionfpydeportes.gob.es/curriculo/curriculo-lomloe/menu-curriculos-basicos/ed-primaria/areas/lengua-castellana.html'
  },
  dataSource: 'crucigrama',
  roundCount: 1,
  rounds: []
};

GameRegistry.add(CrucigramaGame);
