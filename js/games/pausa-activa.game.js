/**
 * @fileoverview Juego: Pausa activa: ¡Muévete!
 * @description Pausa activa con equilibrio, saltos, estiramientos y coordinación.
 * @area fis (Educación Física)
 * @courses p1, p2, p3, p4, p5, p6
 * @engine MoveEngine
 * @dataSource pausa-activa (carga datos desde /data/games/pausa-activa.json)
 */

const MoveGame = {
  id: 'pausa-activa',
  title: 'Pausa activa: ¡Muévete!',
  subtitle: 'Cinco retos para despejar el cuerpo',
  learn: 'Pausa activa con equilibrio, saltos, estiramientos y coordinación.',
  area: 'fis',
  courses: ['p1', 'p2', 'p3', 'p4', 'p5', 'p6'],
  duration: '5 min',
  level: 1,
  emoji: '🤸',
  mode: 'move',
  instructions: [
    'Busca un espacio libre y seguro, sin objetos con los que tropezar.',
    'Lee o escucha el reto y hazlo a tu ritmo.',
    'Cuando lo hayas conseguido, pulsa «¡Reto conseguido!».'
  ],
  curriculum: {
    etapa: 'Educación Primaria',
    ciclo: 'Primaria (adaptable a los tres ciclos)',
    area: 'Educación Física',
    competencias: [
      { code: 'CE1', text: 'Adoptar un estilo de vida activo y saludable, practicando regularmente actividades físicas, lúdicas y deportivas, adoptando comportamientos que potencien la salud física, mental y social.' },
      { code: 'CE2', text: 'Adaptar los elementos propios del esquema corporal, las capacidades físicas, perceptivo-motrices y coordinativas, así como las habilidades y destrezas motrices.' }
    ],
    criterios: [
      '1.1. Identificar los desplazamientos activos como práctica saludable, conociendo sus beneficios físicos.',
      '1.3. Participar en juegos de activación y vuelta a la calma, reconociendo su utilidad para adaptar el cuerpo a la actividad física.',
      '2.3. Descubrir, reconocer y emplear los componentes cualitativos y cuantitativos de la motricidad de manera lúdica.'
    ],
    saberes: [
      'A. Vida activa y saludable: efectos físicos beneficiosos de un estilo de vida activo; educación postural; cuidado del cuerpo.',
      'B. Organización y gestión de la actividad física: prevención de accidentes; calentamiento y vuelta a la calma.',
      'C. Resolución de problemas en situaciones motrices: capacidades perceptivo-motrices; habilidades y destrezas motrices básicas.'
    ],
    clave: ['CPSAA', 'CE'],
    source: 'https://educagob.educacionfpydeportes.gob.es/curriculo/curriculo-lomloe/menu-curriculos-basicos/ed-primaria/areas/educacion-fisica/criterios-evaluacion-primer-ciclo.html'
  },
  dataSource: 'pausa-activa',
  roundCount: 5,
  rounds: []
};

GameRegistry.add(MoveGame);
