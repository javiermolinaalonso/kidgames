/**
 * @fileoverview Juego: ¿Con qué empieza?
 * @description Relaciona el sonido inicial de una palabra con su letra.
 * @area inf_co (Comunicación y representación)
 * @courses inf5
 * @engine QuizEngine
 * @dataSource sonidos (carga datos desde /data/games/sonidos.json)
 */

const SonidosGame = {
  id: 'sonidos',
  title: '¿Con qué empieza?',
  subtitle: 'Escucha la palabra y busca su letra',
  learn: 'Relaciona el sonido inicial de una palabra con su letra.',
  area: 'inf_co',
  courses: ['inf5'],
  duration: '3 min',
  level: 2,
  emoji: '🔤',
  mode: 'quiz',
  instructions: [
    'Escucha la palabra.',
    'Toca la letra con la que empieza.',
    'Puedes repetir el audio con el botón de altavoz.'
  ],
  curriculum: {
    etapa: 'Educación Infantil',
    ciclo: 'Segundo ciclo (3-6 años)',
    area: 'Comunicación y representación de la realidad',
    competencias: [
      { code: 'CE3', text: 'Producir mensajes de manera eficaz, personal y creativa utilizando diferentes lenguajes, descubriendo los códigos de cada uno de ellos y explorando sus posibilidades expresivas.' },
      { code: 'CE4', text: 'Participar por iniciativa propia en actividades relacionadas con textos escritos, mostrando interés y curiosidad por comprender su funcionalidad y algunas de sus características.' }
    ],
    criterios: [
      '3.1. Hacer un uso funcional del lenguaje oral, aumentando su repertorio lingüístico y construyendo progresivamente un discurso más eficaz, organizado y coherente.',
      '4.1. Mostrar interés por comunicarse a través de códigos escritos, convencionales o no, valorando su función comunicativa.'
    ],
    saberes: [
      'C. Comunicación verbal oral: discriminación auditiva y conciencia fonológica.',
      'D. Aproximación al lenguaje escrito: las propiedades del sistema de escritura; aproximación al código escrito.'
    ],
    clave: ['CCL', 'CPSAA'],
    source: 'https://educagob.educacionfpydeportes.gob.es/curriculo/curriculo-lomloe/menu-curriculos-basicos/ed-infantil/areas/comunicacion/criterios-evaluacion-segundo-ciclo.html'
  },
  dataSource: 'sonidos',
  roundCount: 6,
  rounds: []
};

GameRegistry.add(SonidosGame);
