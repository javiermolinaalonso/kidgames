/**
 * @fileoverview Juego: Mapa de España
 * @description Toca en el mapa la comunidad (3º), la provincia de una comunidad (4º), cualquier provincia (5º)
 *   o el río y la cordillera (6º) que se nombra.
 * @area med (Conocimiento del Medio)
 * @courses p3, p4, p5, p6
 * @engine MapEngine
 * @dataSource mapa-espana (carga datos desde data/games/mapa-espana.json y el mapa de data/maps/espana.svg)
 */

const MapaEspanaGame = {
  id: 'mapa-espana',
  title: 'Mapa de España',
  subtitle: 'Encuentra comunidades, provincias, ríos y montañas',
  learn: 'Localiza en el mapa de España las comunidades autónomas, las provincias, los ríos principales y las cordilleras.',
  area: 'med',
  courses: ['p3', 'p4', 'p5', 'p6'],
  duration: '5 min',
  level: 3,
  emoji: '🗺️',
  mode: 'map',
  dataSource: 'mapa-espana',
  roundCount: 8,
  instructions: [
    'Escucha o lee qué tienes que buscar.',
    'Tócalo en el mapa. Puedes acercar el mapa con los botones o con dos dedos.',
    'Si te equivocas, te decimos qué has tocado y puedes volver a intentarlo.'
  ],
  curriculum: {
    etapa: 'Educación Primaria',
    ciclo: 'Segundo y tercer ciclo (3º-6º)',
    area: 'Conocimiento del Medio natural, social y cultural',
    competencias: [
      { code: 'CE5', text: 'Identificar las características de los diferentes elementos o sistemas del medio natural, social y cultural, analizando su organización y propiedades y estableciendo relaciones entre los mismos, para reconocer el valor del patrimonio cultural y natural, conservarlo, mejorarlo y emprender acciones para su uso responsable.' }
    ],
    criterios: [
      '5.1. (3º-4º) Identificar las características, la organización y las propiedades de los elementos del medio natural, social y cultural a través de la indagación y utilizando las herramientas y procesos adecuados.',
      '5.2. (3º-4º) Identificar conexiones sencillas entre diferentes elementos del medio natural social y cultural mostrando comprensión de las relaciones que se establecen.',
      '5.1. (5º-6º) Identificar y analizar las características, la organización y las propiedades de los elementos del medio natural, social y cultural a través de la indagación utilizando las herramientas y procesos adecuados.',
      '5.2. (5º-6º) Establecer conexiones sencillas entre diferentes elementos del medio natural, social y cultural mostrando comprensión de las relaciones que se establecen.'
    ],
    saberes: [
      'C.1. Retos del mundo actual (3º-4º): conocimiento del espacio. Representación del espacio. Representación de la Tierra a través del globo terráqueo, los mapas y otros recursos digitales.',
      'C.1. Retos del mundo actual (3º-4º): la organización del territorio en España y en Europa.',
      'C.3. Alfabetización cívica (3º-4º): la organización política y territorial de España.',
      'C.1. Retos del mundo actual (5º-6º): el entorno natural. La diversidad geográfica de España y de Europa. Representación gráfica, visual y cartográfica a través de medios y recursos analógicos y digitales usando las Tecnologías de la Información Geográfica (TIG).',
      'C.1. Retos del mundo actual (5º-6º): ciudadanía activa. Fundamentos y principios para la organización política y gestión del territorio en España.'
    ],
    clave: ['STEM', 'CD', 'CC'],
    source: 'https://educagob.educacionfpydeportes.gob.es/curriculo/curriculo-lomloe/menu-curriculos-basicos/ed-primaria/areas/conocimiento-medio/criterios-evaluacion-segundociclo.html'
  },
  rounds: []
};

GameRegistry.add(MapaEspanaGame);
