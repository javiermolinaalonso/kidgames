/**
 * @fileoverview Juego: Ponte en su lugar
 * @description Practica la empatía y la resolución justa de conflictos.
 * @area val (Valores cívicos y éticos)
 * @courses p5, p6
 * @engine QuizEngine
 * @dataSource valores (carga datos desde /data/games/valores.json)
 */

const ValoresGame = {
  id: 'valores',
  title: 'Ponte en su lugar',
  subtitle: 'Elige la respuesta más justa',
  learn: 'Practica la empatía y la resolución justa de conflictos.',
  area: 'val',
  courses: ['p5', 'p6'],
  duration: '5 min',
  level: 3,
  emoji: '🤝',
  mode: 'quiz',
  instructions: [
    'Lee la situación con atención.',
    'Elige la respuesta que te parezca más justa y respetuosa.',
    'No hay prisa: puedes pensar antes de tocar.'
  ],
  curriculum: {
    etapa: 'Educación Primaria',
    ciclo: 'Tercer ciclo (5º-6º)',
    area: 'Educación en Valores Cívicos y Éticos',
    competencias: [
      { code: 'CE2', text: 'Actuar e interactuar de acuerdo con normas y valores cívicos y éticos, reconociendo su importancia para la vida individual y colectiva y aplicándolos de manera efectiva y argumentada en distintos contextos.' },
      { code: 'CE4', text: 'Desarrollar la autoestima y la empatía con el entorno, identificando, gestionando y expresando emociones y sentimientos propios, y reconociendo y valorando los de los otros.' }
    ],
    criterios: [
      '2.1. Promover y demostrar un modo de convivencia democrática, justa, inclusiva, respetuosa y pacífica.',
      '2.2. Interactuar con otros adoptando conductas cívicas y éticas orientadas por valores comunes, a partir del conocimiento de los derechos humanos y los principios constitucionales.',
      '4.1. Gestionar equilibradamente pensamientos, sentimientos y emociones, y desarrollar una actitud de estima y cuidado de sí mismo o sí misma, de los demás y del entorno.'
    ],
    saberes: [
      'B. Sociedad, justicia y democracia: fundamentos de la vida en sociedad; la empatía; las reglas de convivencia; la igualdad y la corresponsabilidad entre mujeres y hombres; la cultura de paz y no violencia.',
      'C. Desarrollo sostenible y ética ambiental: hábitos para el logro de los Objetivos de Desarrollo Sostenible; el consumo responsable; la prevención y gestión de residuos.'
    ],
    clave: ['CC', 'CPSAA'],
    source: 'https://educagob.educacionfpydeportes.gob.es/curriculo/curriculo-lomloe/menu-curriculos-basicos/ed-primaria/areas/educacion-valores/criterios-evaluacion-tercer-ciclo.html'
  },
  dataSource: 'valores',
  roundCount: 5,
  rounds: []
};

GameRegistry.add(ValoresGame);
