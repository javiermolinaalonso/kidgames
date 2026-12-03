/**
 * @fileoverview Juego: Seguridad vial
 * @description Aprende señales y normas básicas de seguridad vial.
 * @area val (Valores cívicos y éticos)
 * @courses p2, p3, p4
 * @engine QuizEngine
 * @dataSource vial (carga datos desde /data/games/vial.json)
 */

const VialGame = {
  id: 'vial',
  title: 'Seguridad vial',
  subtitle: 'Señales y normas para ir al cole',
  learn: 'Aprende señales y normas básicas de seguridad vial.',
  area: 'val',
  courses: ['p2', 'p3', 'p4'],
  duration: '4 min',
  level: 2,
  emoji: '🚦',
  mode: 'quiz',
  instructions: [
    'Mira la señal o lee la situación.',
    'Piensa en las normas de seguridad.',
    'Toca la respuesta correcta.'
  ],
  curriculum: {
    etapa: 'Educación Primaria',
    ciclo: 'Primer y segundo ciclo (2º-4º)',
    area: 'Educación en Valores Cívicos y Éticos',
    competencias: [
      { code: 'CE2', text: 'Actuar e interactuar de acuerdo con normas y valores cívicos y éticos, reconociendo su importancia para la vida individual y colectiva y aplicándolos de manera efectiva y argumentada en distintos contextos.' },
      { code: 'CE3', text: 'Comprender las relaciones sistémicas entre el individuo y su entorno, valorando la importancia de conceptos como los derechos humanos y la sostenibilidad.' }
    ],
    criterios: [
      '2.1. Promover y demostrar un modo de convivencia democrática, justa, inclusiva, respetuosa y pacífica.',
      '3.1. Desarrollar hábitos de respeto a las normas de convivencia y seguridad ciudadana.'
    ],
    saberes: [
      'B. Sociedad, justicia y democracia: las normas como instrumento de convivencia y seguridad.',
      'C. Desarrollo sostenible y ética ambiental: movilidad segura, saludable y sostenible.'
    ],
    clave: ['CC', 'CPSAA'],
    source: 'https://educagob.educacionfpydeportes.gob.es/curriculo/curriculo-lomloe/menu-curriculos-basicos/ed-primaria/areas/educacion-valores/criterios-evaluacion-segundo-ciclo.html'
  },
  dataSource: 'vial',
  roundCount: 6,
  rounds: []
};

GameRegistry.add(VialGame);
