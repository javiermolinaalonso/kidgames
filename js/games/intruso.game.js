/**
 * @fileoverview Juego: ¿Cuál es el intruso?
 * @description Encuentra el elemento que no pertenece al grupo.
 * @area inf_de (Descubrimiento del entorno)
 * @courses inf4, inf5, p1, p2
 * @engine QuizEngine
 * @dataSource intruso (carga datos desde data/games/intruso.json)
 */

const IntrusoGame = {
  id: 'intruso',
  title: '¿Cuál es el intruso?',
  subtitle: 'Encuentra el que no es como los demás',
  learn: 'Clasifica y encuentra el elemento que no pertenece al grupo.',
  area: 'inf_de',
  courses: ['inf4', 'inf5', 'p1', 'p2'],
  duration: '3 min',
  level: 1,
  emoji: '🔍',
  mode: 'quiz',
  instructions: [
    'Mira las imágenes con atención.',
    'Casi todas tienen algo en común, pero una no.',
    'Toca la imagen intrusa.'
  ],
  curriculum: {
    etapa: 'Educación Infantil y Educación Primaria',
    ciclo: 'Segundo ciclo de Infantil (4-5 años) y primer ciclo de Primaria (1º-2º)',
    area: 'Descubrimiento y exploración del entorno (Infantil) / Conocimiento del Medio natural, social y cultural (Primaria)',
    competencias: [
      { code: 'CE1 (Infantil)', text: 'Identificar las características de materiales, objetos y colecciones y establecer relaciones entre ellos, mediante la exploración, la manipulación sensorial, el manejo de herramientas sencillas y el desarrollo de destrezas lógico-matemáticas para descubrir y crear una idea cada vez más compleja del mundo.' },
      { code: 'CE5 (Primaria)', text: 'Identificar las características de los diferentes elementos o sistemas del medio natural, social y cultural, analizando su organización y propiedades y estableciendo relaciones entre los mismos, para reconocer el valor del patrimonio cultural y natural, conservarlo, mejorarlo y emprender acciones para su uso responsable.' }
    ],
    criterios: [
      '1.1. (Infantil) Establecer distintas relaciones entre los objetos a partir de sus cualidades o atributos, mostrando curiosidad e interés.',
      '5.1. (Primaria, 1º-2º) Reconocer las características, la organización y las propiedades de los elementos del medio natural, social y cultural a través de la indagación, utilizando las herramientas y procesos adecuados de forma pautada.'
    ],
    saberes: [
      'Infantil, A. Diálogo corporal con el entorno: cualidades o atributos de objetos y materiales; relaciones de orden, correspondencia, clasificación y comparación.',
      'Primaria 1º-2º, A.2. La vida en nuestro planeta: clasificación e identificación de los seres vivos, incluido el ser humano, de acuerdo con sus características observables.'
    ],
    clave: ['STEM', 'CCL'],
    source: 'https://educagob.educacionfpydeportes.gob.es/curriculo/curriculo-lomloe/menu-curriculos-basicos/ed-infantil/areas/descubrimiento/criterios-evaluacion-segundo-ciclo.html'
  },
  dataSource: 'intruso',
  roundCount: 6,
  rounds: []
};

GameRegistry.add(IntrusoGame);
