/**
 * @fileoverview Juego: ¿Quién hace muuu?
 * @description Identifica animales por su sonido.
 * @area inf_de (Descubrimiento del entorno)
 * @courses inf3, inf4, inf5
 * @engine QuizEngine
 * @dataSource sonidos-animales (carga datos desde /data/games/sonidos-animales.json)
 */

const AnimalesGame = {
  id: 'animales',
  title: '¿Quién hace muuu?',
  subtitle: 'Escucha y encuentra al animal',
  learn: 'Identifica animales por su sonido.',
  area: 'inf_de',
  courses: ['inf3', 'inf4', 'inf5'],
  duration: '3 min',
  level: 1,
  emoji: '🐄',
  mode: 'quiz',

  // Los datos se cargan desde JSON
  dataSource: 'sonidos-animales',
  roundCount: 6,

  instructions: [
    'Escucha el sonido del animal.',
    'Toca el animal que hace ese sonido.',
    'Puedes escuchar la pregunta las veces que quieras.'
  ],
  curriculum: {
    etapa: 'Educación Infantil',
    ciclo: 'Segundo ciclo (3-6 años)',
    area: 'Descubrimiento y exploración del entorno',
    competencias: [
      { code: 'CE3', text: 'Reconocer elementos y fenomenos de la naturaleza, mostrando interes por los habitos que inciden sobre ella.' }
    ],
    criterios: [
      '3.2. Identificar rasgos comunes y diferentes entre seres vivos e inertes.'
    ],
    saberes: [
      'C. Indagacion en el medio fisico y natural.',
      'Empatia, cuidado y proteccion de los animales.'
    ],
    clave: ['STEM', 'CC'],
    source: 'https://educagob.educacionfpydeportes.gob.es/curriculo/curriculo-lomloe/menu-curriculos-basicos/ed-infantil/areas/descubrimiento/criterios-evaluacion-segundo-ciclo.html'
  },

  rounds: []
};

GameRegistry.add(AnimalesGame);
