/**
 * @fileoverview Juego: Las vocales
 * @description Reconoce las cinco vocales al oírlas, al principio de las palabras y en mayúscula y minúscula.
 * @area inf_co (Comunicación y representación de la realidad)
 * @courses inf3, inf4, inf5
 * @engine QuizEngine
 * @dataSource vocales (carga datos desde /data/games/vocales.json)
 */

const VocalesGame = {
  id: 'vocales',
  title: 'Las vocales',
  subtitle: 'Escucha y toca la vocal',
  learn: 'Reconoce las vocales A, E, I, O, U al oírlas y en las palabras.',
  area: 'inf_co',
  courses: ['inf3', 'inf4', 'inf5'],
  duration: '3 min',
  level: 1,
  emoji: '👂',
  mode: 'quiz',
  instructions: [
    'Escucha la voz y mira el dibujo.',
    'Busca la vocal: A, E, I, O o U.',
    'Toca la letra. Puedes repetir el audio con el botón de altavoz.'
  ],
  curriculum: {
    etapa: 'Educación Infantil',
    ciclo: 'Segundo ciclo (3-6 años)',
    area: 'Comunicación y representación de la realidad',
    competencias: [
      { code: 'CE4', text: 'Participar por iniciativa propia en actividades relacionadas con textos escritos, mostrando interés y curiosidad por comprender su funcionalidad y algunas de sus características.' }
    ],
    criterios: [
      '4.1. Mostrar interés por comunicarse a través de códigos escritos, convencionales o no, valorando su función comunicativa.'
    ],
    saberes: [
      'C. Comunicación verbal oral: expresión, comprensión, diálogo. Discriminación auditiva y conciencia fonológica.',
      'D. Aproximación al lenguaje escrito. Las propiedades del sistema de escritura: hipótesis cuantitativas y cualitativas.',
      'D. Aproximación al lenguaje escrito. Aproximación al código escrito desde las escrituras indeterminadas.'
    ],
    clave: ['CCL'],
    source: 'https://educagob.educacionfpydeportes.gob.es/curriculo/curriculo-lomloe/menu-curriculos-basicos/ed-infantil/areas/comunicacion/criterios-evaluacion-segundo-ciclo.html'
  },
  dataSource: 'vocales',
  roundCount: 6,
  rounds: []
};

GameRegistry.add(VocalesGame);
