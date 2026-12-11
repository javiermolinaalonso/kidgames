/**
 * @fileoverview Juego: Las estaciones y el tiempo
 * @description Lleva cada dibujo al tiempo que hace o a su estación: sol o lluvia (3 años), frío o calor (4 años) y las cuatro estaciones (5 años y 1º).
 * @area inf_de (Descubrimiento del entorno)
 * @courses inf3, inf4, inf5, p1
 * @engine SortEngine
 * @dataSource estaciones (carga datos desde data/games/estaciones.json)
 */

const EstacionesGame = {
  id: 'estaciones',
  title: 'Las estaciones y el tiempo',
  subtitle: '¿Sol, lluvia, frío o calor?',
  learn: 'Relaciona ropa, comida, fiestas y paisajes con el tiempo que hace: sol o lluvia, frío o calor y las cuatro estaciones del año.',
  area: 'inf_de',
  courses: ['inf3', 'inf4', 'inf5', 'p1'],
  duration: '3 min',
  level: 1,
  emoji: '🌦️',
  mode: 'sort',
  instructions: [
    'Mira el dibujo y escucha qué es.',
    'Piensa cuándo lo ves o lo usas.',
    'Tócalo en su grupo. Si te equivocas, puedes volver a intentarlo.'
  ],
  curriculum: {
    etapa: 'Educación Infantil y Educación Primaria',
    ciclo: 'Segundo ciclo de Infantil (3-6 años) y Primaria (1º)',
    area: 'Descubrimiento y exploración del entorno (Infantil) / Conocimiento del Medio natural, social y cultural (Primaria)',
    competencias: [
      { code: 'CE3 (Infantil)', text: 'Reconocer elementos y fenómenos de la naturaleza, mostrando interés por los hábitos que inciden sobre ella, para apreciar la importancia del uso sostenible, el cuidado y la conservación del entorno en la vida de las personas.' },
      { code: 'CE5 (Primaria)', text: 'Identificar las características de los diferentes elementos o sistemas del medio natural, social y cultural, analizando su organización y propiedades y estableciendo relaciones entre los mismos, para reconocer el valor del patrimonio cultural y natural, conservarlo, mejorarlo y emprender acciones para su uso responsable.' }
    ],
    criterios: [
      '3.3. (Infantil) Establecer relaciones entre el medio natural y el social a partir del conocimiento y la observación de algunos fenómenos naturales y de los elementos patrimoniales presentes en el medio físico.',
      '5.2. (Primaria, 1º-2º) Reconocer conexiones sencillas y directas entre diferentes elementos del medio natural, social y cultural por medio de la observación, la manipulación y la experimentación.'
    ],
    saberes: [
      'Infantil, A. Diálogo corporal con el entorno: el tiempo y su organización: día-noche, estaciones, ciclos, calendario...',
      'Infantil, C. Indagación en el medio físico y natural: fenómenos naturales: identificación y repercusión en la vida de las personas.',
      'Primaria 1º-2º, C.1. Retos del mundo actual: la Tierra en el universo... Secuencias temporales y cambios estacionales.',
      'Primaria 1º-2º, C.1. Retos del mundo actual: la vida en la Tierra. Fenómenos atmosféricos y su repercusión en los ciclos biológicos y en la vida diaria.'
    ],
    clave: ['STEM', 'CC'],
    source: 'https://educagob.educacionfpydeportes.gob.es/curriculo/curriculo-lomloe/menu-curriculos-basicos/ed-infantil/areas/descubrimiento/criterios-evaluacion-segundo-ciclo.html'
  },
  dataSource: 'estaciones',
  roundCount: 6,
  rounds: []
};

GameRegistry.add(EstacionesGame);
