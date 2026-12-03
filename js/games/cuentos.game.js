/**
 * @fileoverview Juego: Cuentos con pictogramas
 * @description Sigue una historia con pictogramas y anticipa qué pasa.
 * @area inf_co (Comunicación y representación)
 * @courses inf3, inf4, inf5
 * @engine QuizEngine
 * @dataSource cuentos (carga datos desde /data/games/cuentos.json)
 */

const CuentosGame = {
  id: 'cuentos',
  title: 'Cuentos con pictogramas',
  subtitle: 'Sigue la historia y anticipa qué pasa',
  learn: 'Sigue una historia con pictogramas y anticipa qué pasa.',
  area: 'inf_co',
  courses: ['inf3', 'inf4', 'inf5'],
  duration: '4 min',
  level: 1,
  emoji: '📚',
  mode: 'quiz',
  instructions: [
    'Escucha la historia con atención.',
    'Mira los dibujos y piensa qué pasa después.',
    'Toca la imagen que continúa la historia.'
  ],
  curriculum: {
    etapa: 'Educación Infantil',
    ciclo: 'Segundo ciclo (3-6 años)',
    area: 'Comunicación y representación de la realidad',
    competencias: [
      { code: 'CE2', text: 'Interpretar y comprender mensajes y representaciones apoyándose en conocimientos y recursos de su propia experiencia para responder a las demandas del entorno y construir nuevos aprendizajes.' },
      { code: 'CE4', text: 'Participar por iniciativa propia en actividades relacionadas con textos escritos, mostrando interés y curiosidad por comprender su funcionalidad y algunas de sus características.' }
    ],
    criterios: [
      '2.1. Interpretar de forma eficaz los mensajes e intenciones comunicativas de los demás.',
      '4.1. Mostrar interés por comunicarse a través de códigos escritos, convencionales o no, valorando su función comunicativa.'
    ],
    saberes: [
      'C. Comunicación verbal oral: expresión de necesidades, vivencias y emociones; comprensión de narraciones y cuentos.',
      'D. Aproximación al lenguaje escrito: los usos sociales de la lectura y la escritura; textos literarios infantiles.'
    ],
    clave: ['CCL', 'CCEC'],
    source: 'https://educagob.educacionfpydeportes.gob.es/curriculo/curriculo-lomloe/menu-curriculos-basicos/ed-infantil/areas/comunicacion/criterios-evaluacion-segundo-ciclo.html'
  },
  dataSource: 'cuentos',
  roundCount: 6,
  rounds: []
};

GameRegistry.add(CuentosGame);
