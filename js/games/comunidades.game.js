/**
 * @fileoverview Juego: Comunidades y capitales
 * @description Arrastra cada comunidad a su capital y cada provincia a su comunidad.
 * @area med (Conocimiento del Medio)
 * @courses p5, p6
 * @engine MatchEngine
 * @dataSource comunidades (carga datos desde data/games/comunidades.json)
 */

const ComunidadesGame = {
  id: 'comunidades',
  title: 'Comunidades y capitales',
  subtitle: 'Une cada comunidad con su capital',
  learn: 'Relaciona comunidades autónomas con sus capitales y provincias.',
  area: 'med',
  courses: ['p5', 'p6'],
  duration: '4 min',
  level: 3,
  emoji: '🗺️',
  mode: 'match',
  dataSource: 'comunidades',
  roundCount: 4,
  instructions: [
    'Mira los nombres de la izquierda.',
    'Arrástralos a su pareja de la derecha, o toca uno y luego su pareja.',
    'Si te equivocas, puedes volver a intentarlo.'
  ],
  curriculum: {
    etapa: 'Educación Primaria',
    ciclo: 'Tercer ciclo (5º-6º)',
    area: 'Conocimiento del Medio natural, social y cultural',
    competencias: [
      { code: 'CE5', text: 'Identificar las características de los diferentes elementos o sistemas del medio natural, social y cultural, analizando su organización y propiedades y estableciendo relaciones entre los mismos, para reconocer el valor del patrimonio cultural y natural, conservarlo, mejorarlo y emprender acciones para su uso responsable.' },
      { code: 'CE9', text: 'Participar en el entorno y la vida social de forma eficaz y constructiva desde el respeto a los valores democráticos, los derechos humanos y de la infancia y los principios y valores de la Constitución española y la Unión Europea, valorando la función del Estado y sus instituciones en el mantenimiento de la paz y la seguridad integral ciudadana, para generar interacciones respetuosas y equitativas y promover la resolución pacífica y dialogada de los conflictos.' }
    ],
    criterios: [
      '5.2. Establecer conexiones sencillas entre diferentes elementos del medio natural, social y cultural mostrando comprensión de las relaciones que se establecen.',
      '9.2. Explicar el funcionamiento general de los órganos de gobierno del municipio, de las comunidades autónomas, del Estado español y de la Unión Europea, valorando sus funciones y la gestión de los servicios públicos para la ciudadanía.'
    ],
    saberes: [
      'C.1. Retos del mundo actual: la diversidad geográfica de España y de Europa; representación gráfica, visual y cartográfica.',
      'C.1. Ciudadanía activa: fundamentos y principios para la organización política y gestión del territorio en España.'
    ],
    clave: ['CC', 'STEM'],
    source: 'https://educagob.educacionfpydeportes.gob.es/curriculo/curriculo-lomloe/menu-curriculos-basicos/ed-primaria/areas/conocimiento-medio/criterios-evaluacion-tercerciclo.html'
  },
  rounds: []
};

GameRegistry.add(ComunidadesGame);
