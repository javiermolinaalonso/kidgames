/**
 * @fileoverview Juego: Línea del tiempo
 * @description Ordena etapas históricas y descubre cómo se vivía antes.
 * @area med (Conocimiento del Medio)
 * @courses p5, p6
 * @engine QuizEngine
 * @dataSource historia (carga datos desde /data/games/historia.json)
 */

const HistoriaGame = {
  id: 'historia',
  title: 'Línea del tiempo',
  subtitle: 'Ordena etapas y descubre el pasado',
  learn: 'Ordena etapas históricas y descubre cómo se vivía antes.',
  area: 'med',
  courses: ['p5', 'p6'],
  duration: '5 min',
  level: 3,
  emoji: '🏛️',
  mode: 'quiz',
  instructions: [
    'Lee la pregunta sobre historia.',
    'Piensa en el orden de los acontecimientos.',
    'Toca la respuesta correcta.'
  ],
  curriculum: {
    etapa: 'Educación Primaria',
    ciclo: 'Tercer ciclo (5º-6º)',
    area: 'Conocimiento del Medio natural, social y cultural',
    competencias: [
      { code: 'CE4', text: 'Identificar las características de los diferentes elementos o sistemas del medio natural, social y cultural, analizando su organización y propiedades y estableciendo relaciones entre los mismos, para reconocer el valor del patrimonio cultural y natural.' },
      { code: 'CE7', text: 'Observar, comprender e interpretar continuidades y cambios del medio social y cultural, analizando relaciones de causalidad, simultaneidad y sucesión.' }
    ],
    criterios: [
      '4.1. Reconocer el valor del patrimonio natural y cultural como producto y recurso de la actividad humana.',
      '7.1. Analizar relaciones de causalidad, simultaneidad y sucesión entre diferentes elementos del medio social y cultural.'
    ],
    saberes: [
      'B.4. Las fuentes históricas: clasificación y utilización de las fuentes históricas.',
      'B.4. Las grandes etapas de la historia de la humanidad: Prehistoria, Edad Antigua, Edad Media, Edad Moderna y Edad Contemporánea.'
    ],
    clave: ['CCEC', 'CC'],
    source: 'https://educagob.educacionfpydeportes.gob.es/curriculo/curriculo-lomloe/menu-curriculos-basicos/ed-primaria/areas/conocimiento-medio/criterios-evaluacion-tercerciclo.html'
  },
  dataSource: 'historia',
  roundCount: 6,
  rounds: []
};

GameRegistry.add(HistoriaGame);
