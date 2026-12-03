/**
 * @fileoverview Juego: La compra de Lucas
 * @description Cuenta monedas y billetes y paga el importe exacto.
 * @area mat (Matemáticas)
 * @courses p1, p2
 * @engine CoinsEngine
 * @dataSource mercado (carga datos desde /data/games/mercado.json)
 */

const MercadoGame = {
  id: 'mercado',
  title: 'La compra de Lucas',
  subtitle: 'Paga con el dinero justo',
  learn: 'Cuenta monedas y billetes y paga el importe exacto.',
  area: 'mat',
  courses: ['p1', 'p2'],
  duration: '4 min',
  level: 2,
  emoji: '🪙',
  mode: 'coins',
  instructions: [
    'Mira cuánto cuesta el producto.',
    'Toca las monedas y el billete para ponerlos en la cartera.',
    'Cuando tengas el dinero exacto, pulsa «Pagar».'
  ],
  curriculum: {
    etapa: 'Educación Primaria',
    ciclo: 'Primer ciclo (1º-2º)',
    area: 'Matemáticas',
    competencias: [
      { code: 'CE1', text: 'Interpretar situaciones de la vida cotidiana, proporcionando una representación matemática de las mismas mediante conceptos, herramientas y estrategias, para analizar la información más relevante.' },
      { code: 'CE2', text: 'Resolver situaciones problematizadas, aplicando diferentes técnicas, estrategias y formas de razonamiento, para explorar distintas maneras de proceder y obtener soluciones.' }
    ],
    criterios: [
      '1.1. Comprender las preguntas planteadas a través de diferentes estrategias o herramientas, reconociendo la información contenida en problemas de la vida cotidiana.',
      '2.1. Emplear algunas estrategias adecuadas en la resolución de problemas.'
    ],
    saberes: [
      'A.5. Educación financiera: sistema monetario europeo: monedas (1, 2 euros) y billetes de euro (5, 10, 20, 50 y 100), valor y equivalencia.'
    ],
    clave: ['STEM', 'CE'],
    source: 'https://educagob.educacionfpydeportes.gob.es/curriculo/curriculo-lomloe/menu-curriculos-basicos/ed-primaria/areas/matematicas/criterios-evaluacion-primer-ciclo.html'
  },
  dataSource: 'mercado',
  roundCount: 5,
  rounds: []
};

GameRegistry.add(MercadoGame);
