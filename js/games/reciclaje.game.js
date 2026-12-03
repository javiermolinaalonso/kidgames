/**
 * @fileoverview Juego: Patrulla del reciclaje
 * @description Clasifica residuos en orgánico, envases, papel y vidrio.
 * @area inf_de (Descubrimiento del entorno)
 * @courses inf4, inf5
 * @engine SortEngine
 * @dataSource reciclaje (carga datos desde /data/games/reciclaje.json)
 */

const ReciclajeGame = {
  id: 'reciclaje',
  title: 'Patrulla del reciclaje',
  subtitle: 'Cada residuo a su contenedor',
  learn: 'Clasifica residuos en orgánico, envases, papel y vidrio.',
  area: 'inf_de',
  courses: ['inf4', 'inf5'],
  duration: '4 min',
  level: 2,
  emoji: '♻️',
  mode: 'sort',
  instructions: [
    'Mira el residuo que aparece.',
    'Toca el contenedor correcto.',
    'Si dudas, escucha la pista.'
  ],
  curriculum: {
    etapa: 'Educación Infantil',
    ciclo: 'Segundo ciclo (3-6 años)',
    area: 'Descubrimiento y exploración del entorno',
    competencias: [
      { code: 'CE3', text: 'Reconocer elementos y fenómenos de la naturaleza, mostrando interés por los hábitos que inciden sobre ella, para apreciar la importancia del uso sostenible, el cuidado y la conservación del entorno.' }
    ],
    criterios: [
      '3.1. Mostrar una actitud de respeto, cuidado y protección hacia el medio natural y los animales, identificando el impacto positivo o negativo que algunas acciones humanas ejercen sobre ellos.'
    ],
    saberes: [
      'C. Influencia de las acciones de las personas en el medio físico y en el patrimonio natural y cultural. El cambio climático.',
      'Respeto y protección del medio natural.',
      'Recursos naturales. Sostenibilidad, energías limpias y naturales.'
    ],
    clave: ['STEM', 'CC'],
    source: 'https://educagob.educacionfpydeportes.gob.es/curriculo/curriculo-lomloe/menu-curriculos-basicos/ed-infantil/areas/descubrimiento/criterios-evaluacion-segundo-ciclo.html'
  },
  dataSource: 'reciclaje',
  roundCount: 6,
  rounds: []
};

GameRegistry.add(ReciclajeGame);
