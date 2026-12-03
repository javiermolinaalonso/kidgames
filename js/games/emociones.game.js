/**
 * @fileoverview Juego: El termómetro de las emociones
 * @description Pone nombre a las emociones y practica la calma.
 * @area inf_ca (Crecimiento en armonía)
 * @courses inf3, inf4, inf5
 * @engine QuizEngine
 * @dataSource emociones (carga datos desde /data/games/emociones.json)
 */

const EmocionesGame = {
  id: 'emociones',
  title: 'El termómetro de las emociones',
  subtitle: 'Pon nombre a lo que sientes',
  learn: 'Pone nombre a las emociones y practica la calma.',
  area: 'inf_ca',
  courses: ['inf3', 'inf4', 'inf5'],
  duration: '3 min',
  level: 1,
  emoji: '💛',
  mode: 'quiz',
  instructions: [
    'Mira la cara y piensa cómo se siente.',
    'Toca la emoción que crees que tiene.',
    'Todas las emociones son válidas.'
  ],
  curriculum: {
    etapa: 'Educación Infantil',
    ciclo: 'Segundo ciclo (3-6 años)',
    area: 'Crecimiento en armonía',
    competencias: [
      { code: 'CE1', text: 'Progresar en el conocimiento y control de su cuerpo y en la adquisición de distintas estrategias, adecuando sus acciones a la realidad del entorno de una manera segura, para construir una autoimagen ajustada y positiva.' },
      { code: 'CE2', text: 'Reconocer, manifestar y regular progresivamente sus emociones, expresando necesidades y sentimientos para lograr bienestar emocional y seguridad afectiva.' }
    ],
    criterios: [
      '2.1. Identificar y expresar sus necesidades y sentimientos ajustando progresivamente el control de sus emociones.',
      '2.2. Ofrecer y pedir ayuda en situaciones cotidianas, valorando los beneficios de la cooperación y la ayuda entre iguales.'
    ],
    saberes: [
      'B. Identificación y expresión de emociones y sentimientos. Estrategias de regulación emocional: expresión, regulación y control.',
      'B. Herramientas para el bienestar y seguridad emocional: calma, afectos, confianza.'
    ],
    clave: ['CPSAA', 'CC'],
    source: 'https://educagob.educacionfpydeportes.gob.es/curriculo/curriculo-lomloe/menu-curriculos-basicos/ed-infantil/areas/crecimiento-armonia/criterios-evaluacion-segundo-ciclo.html'
  },
  dataSource: 'emociones',
  roundCount: 6,
  rounds: []
};

GameRegistry.add(EmocionesGame);
