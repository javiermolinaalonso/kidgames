/**
 * @fileoverview Juego: El cuerpo humano
 * @description Descubre órganos, huesos y hábitos saludables.
 * @area med (Conocimiento del Medio)
 * @courses p3, p4
 * @engine QuizEngine
 * @dataSource cuerpo (carga datos desde /data/games/cuerpo.json)
 */

const CuerpoGame = {
  id: 'cuerpo',
  title: 'El cuerpo humano',
  subtitle: 'Órganos, huesos y hábitos',
  learn: 'Descubre órganos, huesos y hábitos saludables.',
  area: 'med',
  courses: ['p3', 'p4'],
  duration: '4 min',
  level: 2,
  emoji: '🫀',
  mode: 'quiz',
  instructions: [
    'Lee la pregunta sobre el cuerpo.',
    'Piensa en lo que sabes.',
    'Toca la respuesta correcta.'
  ],
  curriculum: {
    etapa: 'Educación Primaria',
    ciclo: 'Segundo ciclo (3º-4º)',
    area: 'Conocimiento del Medio natural, social y cultural',
    competencias: [
      { code: 'CE2', text: 'Identificar las características de los diferentes elementos o sistemas del medio natural, social y cultural, analizando su organización y propiedades.' },
      { code: 'CE5', text: 'Identificar las características de los diferentes elementos o sistemas del medio natural, social y cultural, analizando su organización y propiedades y estableciendo relaciones entre los mismos.' }
    ],
    criterios: [
      '2.1. Mostrar estilos de vida saludable y aplicar medidas de salud y prevención de enfermedades.',
      '5.1. Identificar las características, la organización y las propiedades de los elementos del medio natural, social y cultural.'
    ],
    saberes: [
      'A.1. El cuerpo humano y la salud: anatomía básica de las principales estructuras, aparatos y sistemas.',
      'A.1. Pautas para una alimentación saludable y sostenible: menús equilibrados.'
    ],
    clave: ['STEM', 'CPSAA'],
    source: 'https://educagob.educacionfpydeportes.gob.es/curriculo/curriculo-lomloe/menu-curriculos-basicos/ed-primaria/areas/conocimiento-medio/criterios-evaluacion-segundociclo.html'
  },
  dataSource: 'cuerpo',
  roundCount: 6,
  rounds: []
};

GameRegistry.add(CuerpoGame);
