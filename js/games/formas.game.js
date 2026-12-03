/**
 * @fileoverview Juego: Formas y colores
 * @description Reconoce formas geométricas y colores básicos.
 * @area inf_de (Descubrimiento del entorno)
 * @courses inf3, inf4, inf5
 * @engine QuizEngine
 * @dataSource formas (carga datos desde /data/games/formas.json)
 */

const FormasGame = {
  id: 'formas',
  title: 'Formas y colores',
  subtitle: 'Toca la forma que te pido',
  learn: 'Reconoce círculo, cuadrado, triángulo y estrella, y asocia colores básicos.',
  area: 'inf_de',
  courses: ['inf3', 'inf4', 'inf5'],
  duration: '3 min',
  level: 1,
  emoji: '🔺',
  mode: 'quiz',
  instructions: [
    'Escucha o lee la pregunta.',
    'Toca la forma o el color correcto.',
    'Si te equivocas, puedes volver a intentarlo.'
  ],
  curriculum: {
    etapa: 'Educación Infantil',
    ciclo: 'Segundo ciclo (3-6 años)',
    area: 'Descubrimiento y exploración del entorno',
    competencias: [
      { code: 'CE1', text: 'Identificar las características de materiales, objetos y colecciones y establecer relaciones entre ellos, mediante la exploración, la manipulación sensorial, el manejo de herramientas sencillas y el desarrollo de destrezas lógico-matemáticas.' }
    ],
    criterios: [
      '1.1. Establecer distintas relaciones entre los objetos a partir de sus cualidades o atributos, mostrando curiosidad e interés.'
    ],
    saberes: [
      'A. Cualidades o atributos de objetos y materiales. Relaciones de orden, correspondencia, clasificación y comparación.'
    ],
    clave: ['STEM', 'CCEC'],
    source: 'https://educagob.educacionfpydeportes.gob.es/curriculo/curriculo-lomloe/menu-curriculos-basicos/ed-infantil/areas/descubrimiento/criterios-evaluacion-segundo-ciclo.html'
  },
  dataSource: 'formas',
  roundCount: 6,
  rounds: []
};

GameRegistry.add(FormasGame);
