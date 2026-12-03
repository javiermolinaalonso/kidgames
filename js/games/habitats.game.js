/**
 * @fileoverview Juego: ¿Dónde vivo?
 * @description Relaciona cada animal con su ecosistema.
 * @area med (Conocimiento del Medio)
 * @courses p3, p4
 * @engine QuizEngine
 * @dataSource habitats-animales (carga datos desde /data/games/habitats-animales.json)
 */

const HabitatsGame = {
  id: 'habitats',
  title: '¿Dónde vivo?',
  subtitle: 'Descubre el ecosistema de cada animal',
  learn: 'Relaciona cada animal con su ecosistema.',
  area: 'med',
  courses: ['p3', 'p4'],
  duration: '4 min',
  level: 2,
  emoji: '🌍',
  mode: 'quiz',

  // Los datos se cargan desde JSON
  dataSource: 'habitats-animales',
  roundCount: 6,

  instructions: [
    'Mira el animal y lee su nombre.',
    'Toca el ecosistema donde vive.',
    'Fíjate en cómo se ha adaptado a su medio.'
  ],
  curriculum: {
    etapa: 'Educación Primaria',
    ciclo: 'Segundo ciclo (3-4)',
    area: 'Conocimiento del Medio natural, social y cultural',
    competencias: [
      { code: 'CE5', text: 'Identificar las características de los diferentes elementos o sistemas del medio natural, social y cultural.' }
    ],
    criterios: [
      '5.1. Identificar las características y propiedades de los elementos del medio natural.',
      '5.2. Identificar conexiones entre diferentes elementos del medio natural.'
    ],
    saberes: [
      'A.2. La vida en nuestro planeta: características de los animales que permiten su clasificación en relacion con su capacidad adaptativa al medio.'
    ],
    clave: ['STEM', 'CC'],
    source: 'https://educagob.educacionfpydeportes.gob.es/curriculo/curriculo-lomloe/menu-curriculos-basicos/ed-primaria/areas/conocimiento-medio/criterios-evaluacion-segundociclo.html'
  },

  rounds: []
};

GameRegistry.add(HabitatsGame);
