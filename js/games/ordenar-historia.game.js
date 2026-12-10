/**
 * @fileoverview Juego: Ordena la historia
 * @description Ordena las viñetas de una historia cotidiana o de un cuento.
 * @area inf_co (Comunicación y representación; Lengua en 1º y 2º)
 * @courses inf5, p1, p2
 * @engine OrderEngine (config.order.kind: "sequence")
 * @dataSource ordenar-historia (carga datos desde data/games/ordenar-historia.json)
 */

const OrdenarHistoriaGame = {
  id: 'ordenar-historia',
  title: 'Ordena la historia',
  subtitle: '¿Qué pasa primero y qué pasa después?',
  learn: 'Ordena las viñetas de una historia: qué pasa primero, después y al final.',
  area: 'inf_co',
  courses: ['inf5', 'p1', 'p2'],
  duration: '3 min',
  level: 1,
  emoji: '📖',
  mode: 'order',
  instructions: [
    'Escucha el título de la historia y mira las viñetas.',
    'Toca primero lo que pasa al principio, luego lo siguiente.',
    'Termina con lo que pasa al final.'
  ],
  curriculum: {
    etapa: 'Educación Infantil y Primaria',
    ciclo: 'Segundo ciclo de Infantil (5 años) y primer ciclo de Primaria (1º-2º)',
    area: 'Comunicación y representación de la realidad / Lengua castellana y Literatura',
    competencias: [
      { code: 'CE2 (Infantil)', text: 'Interpretar y comprender mensajes y representaciones apoyándose en conocimientos y recursos de su propia experiencia para responder a las demandas del entorno y construir nuevos aprendizajes.' },
      { code: 'CE4 (Primaria)', text: 'Comprender e interpretar textos escritos y multimodales, reconociendo el sentido global, las ideas principales y la información explícita e implícita, y realizando con ayuda reflexiones elementales sobre aspectos formales y de contenido, para adquirir y construir conocimiento y para responder a necesidades e intereses comunicativos diversos.' }
    ],
    criterios: [
      'Infantil 2.1. Interpretar de forma eficaz los mensajes e intenciones comunicativas de los demás.',
      'Infantil 3.3. Evocar y expresar espontáneamente ideas a través del relato oral.',
      'Primaria 4.1. Comprender el sentido global y la información relevante de textos cercanos, escritos y multimodales, a partir de estrategias básicas de comprensión antes, durante y después de la lectura.',
      'Primaria 4.2. Analizar, de manera acompañada, el contenido y aspectos formales y no formales elementales de textos escritos y multimodales sencillos valorando su contenido y estructura.'
    ],
    saberes: [
      'Infantil C. Comunicación verbal oral: verbalización de la secuencia de acciones en una acción planificada.',
      'Infantil D. Aproximación al lenguaje escrito: otros códigos de representación gráfica: imágenes, símbolos, números…',
      'Primaria B.2. Géneros discursivos: tipologías textuales: la narración, la descripción y el diálogo.',
      'Primaria D. Mecanismos elementales de coherencia y cohesión textual, con especial atención a los conectores temporales.'
    ],
    clave: ['CCL', 'CPSAA', 'CCEC'],
    source: 'https://educagob.educacionfpydeportes.gob.es/curriculo/curriculo-lomloe/menu-curriculos-basicos/ed-infantil/areas/comunicacion/criterios-evaluacion-segundo-ciclo.html'
  },
  dataSource: 'ordenar-historia',
  roundCount: 6,
  rounds: []
};

GameRegistry.add(OrdenarHistoriaGame);
