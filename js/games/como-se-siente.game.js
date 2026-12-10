/**
 * @fileoverview Juego: ¿Cómo se siente?
 * @description Relaciona situaciones cotidianas con la emoción que provocan.
 * @area inf_ca (Crecimiento en armonía)
 * @courses inf4, inf5, p1, p2
 * @engine MatchEngine
 * @dataSource como-se-siente (carga datos desde data/games/como-se-siente.json)
 */

const ComoSeSienteGame = {
  id: 'como-se-siente',
  title: '¿Cómo se siente?',
  subtitle: 'Une cada situación con su emoción',
  learn: 'Reconoce la emoción que provoca cada situación cotidiana.',
  area: 'inf_ca',
  courses: ['inf4', 'inf5', 'p1', 'p2'],
  duration: '4 min',
  level: 1,
  emoji: '🎭',
  mode: 'match',
  dataSource: 'como-se-siente',
  roundCount: 5,
  instructions: [
    'Mira el dibujo y lee cada situación (un adulto te puede ayudar).',
    'Piensa cómo te sentirías tú si te pasara.',
    'Arrástrala a su emoción, o toca la situación y luego la emoción.'
  ],
  curriculum: {
    etapa: 'Educación Infantil y Educación Primaria',
    ciclo: 'Segundo ciclo de Infantil (4-5 años) y primer ciclo de Primaria (1º-2º)',
    area: 'Crecimiento en armonía (Infantil) / Conocimiento del Medio natural, social y cultural (Primaria)',
    competencias: [
      { code: 'CE2 (Infantil)', text: 'Reconocer, manifestar y regular progresivamente sus emociones expresando necesidades y sentimientos para lograr bienestar emocional y seguridad afectiva.' },
      { code: 'CE4 (Primaria)', text: 'Conocer y tomar conciencia del propio cuerpo, así como de las emociones y sentimientos propios y ajenos, aplicando el conocimiento científico, para desarrollar hábitos saludables y para conseguir el bienestar físico, emocional y social.' }
    ],
    criterios: [
      '2.1. (Infantil) Identificar y expresar sus necesidades y sentimientos, ajustando progresivamente el control de sus emociones.',
      '2.3. (Infantil) Expresar inquietudes, gustos y preferencias, mostrando satisfacción y seguridad sobre los logros conseguidos.',
      '4.1. (Primaria, 1º-2º) Identificar las emociones propias y las de los demás, entendiendo las relaciones familiares y escolares a las que pertenecen y reconociendo las acciones que favorezcan el bienestar emocional y social.'
    ],
    saberes: [
      'Infantil, B. Desarrollo y equilibrio afectivos: herramientas para la identificación, expresión, aceptación y control progresivo de las propias emociones, sentimientos, vivencias, preferencias e intereses.',
      'Primaria 1º-2º, A.2. La vida en nuestro planeta: hábitos saludables relacionados con el bienestar emocional y social: estrategias de identificación de las propias emociones y respeto a las de los demás.'
    ],
    clave: ['CPSAA', 'CC'],
    source: 'https://educagob.educacionfpydeportes.gob.es/curriculo/curriculo-lomloe/menu-curriculos-basicos/ed-infantil/areas/crecimiento-armonia/criterios-evaluacion-segundo-ciclo.html'
  },
  rounds: []
};

GameRegistry.add(ComoSeSienteGame);
