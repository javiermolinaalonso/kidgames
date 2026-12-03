/**
 * @fileoverview Juego: Coordenadas y laberintos
 * @description Orienta en una cuadrícula y sigue instrucciones.
 * @area mat (Matemáticas)
 * @courses p4, p5, p6
 * @engine QuizEngine
 * @dataSource coordenadas (carga datos desde /data/games/coordenadas.json)
 */

const CoordenadasGame = {
  id: 'coordenadas',
  title: 'Coordenadas y laberintos',
  subtitle: 'Oriéntate en la cuadrícula',
  learn: 'Orienta en una cuadrícula y sigue instrucciones.',
  area: 'mat',
  courses: ['p4', 'p5', 'p6'],
  duration: '4 min',
  level: 3,
  emoji: '🗺️',
  mode: 'quiz',
  instructions: [
    'Mira la cuadrícula y encuentra la posición.',
    'Recuerda: primero la columna (letra), luego la fila (número).',
    'Toca la coordenada correcta.'
  ],
  curriculum: {
    etapa: 'Educación Primaria',
    ciclo: 'Segundo y tercer ciclo (4º-6º)',
    area: 'Matemáticas',
    competencias: [
      { code: 'CE1', text: 'Interpretar situaciones de la vida cotidiana, proporcionando una representación matemática de las mismas mediante conceptos, herramientas y estrategias, para analizar la información más relevante.' },
      { code: 'CE5', text: 'Reconocer y utilizar conexiones entre las diferentes ideas matemáticas, así como identificar las matemáticas implicadas en otras áreas o en la vida cotidiana.' }
    ],
    criterios: [
      '1.2. Producir representaciones matemáticas utilizando herramientas de interpretación para visualizar ideas y estructurar procesos matemáticos.',
      '5.1. Reconocer y usar conexiones entre diferentes elementos matemáticos.'
    ],
    saberes: [
      'D.1. Posición y movimiento: descripción de posiciones y movimientos en el plano; coordenadas cartesianas positivas.',
      'D.2. Cambios de posición: desplazamientos; giros.'
    ],
    clave: ['STEM', 'CCL'],
    source: 'https://educagob.educacionfpydeportes.gob.es/curriculo/curriculo-lomloe/menu-curriculos-basicos/ed-primaria/areas/matematicas/criterios-evaluacion-segundo-ciclo.html'
  },
  dataSource: 'coordenadas',
  roundCount: 6,
  rounds: []
};

GameRegistry.add(CoordenadasGame);
