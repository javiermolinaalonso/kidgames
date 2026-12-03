/**
 * @fileoverview Juego: Cada animal a su casa
 * @description Arrastra cada animal al ecosistema donde vive.
 * @area med (Conocimiento del Medio)
 * @courses p3, p4
 * @engine MatchEngine
 * @dataSource habitats-animales (carga datos desde /data/games/habitats-animales.json)
 */

const CasaAnimalGame = {
  id: 'casa-animal',
  title: 'Cada animal a su casa',
  subtitle: 'Arrastra cada animal a su ecosistema',
  learn: 'Relaciona animales con su ecosistema arrastrándolos.',
  area: 'med',
  courses: ['p3', 'p4'],
  duration: '4 min',
  level: 2,
  emoji: '🏡',
  mode: 'match',
  dataSource: 'habitats-animales',
  roundCount: 4,
  instructions: [
    'Mira los animales de la izquierda.',
    'Arrástralos al lugar donde viven, o toca el animal y luego su lugar.',
    'Si te equivocas, puedes volver a intentarlo.'
  ],
  curriculum: {
    etapa: 'Educación Primaria',
    ciclo: 'Segundo ciclo (3º-4º)',
    area: 'Conocimiento del Medio natural, social y cultural',
    competencias: [
      { code: 'CE5', text: 'Identificar las características de los diferentes elementos o sistemas del medio natural, social y cultural, analizando su organización y propiedades y estableciendo relaciones entre los mismos.' }
    ],
    criterios: [
      '5.1. Identificar las características, la organización y las propiedades de los elementos del medio natural, social y cultural a través de la indagación.',
      '5.2. Identificar conexiones sencillas entre diferentes elementos del medio natural, social y cultural mostrando comprensión de las relaciones que se establecen.'
    ],
    saberes: [
      'A.2. La vida en nuestro planeta: características propias de los animales que permiten su clasificación en relación con su capacidad adaptativa al medio; los ecosistemas.'
    ],
    clave: ['STEM', 'CC'],
    source: 'https://educagob.educacionfpydeportes.gob.es/curriculo/curriculo-lomloe/menu-curriculos-basicos/ed-primaria/areas/conocimiento-medio/criterios-evaluacion-segundociclo.html'
  },
  rounds: []
};

GameRegistry.add(CasaAnimalGame);
