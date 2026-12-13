/**
 * @fileoverview Juego: Robot programador: bucles
 * @description Versión del robot programador para 5º y 6º que introduce los bucles: cada
 *   ficha del programa puede repetirse ×2, ×3 o ×4 y cuenta como un solo movimiento.
 *   Hay que recoger las estrellas y terminar en la bandera; con el límite de movimientos
 *   solo se consigue agrupando las repeticiones.
 * @area prog (Programación; en el currículo, pensamiento computacional de Matemáticas)
 * @courses p5, p6
 * @engine ProgramEngine (con repetición y meta)
 * @dataSource robot-bucles (carga datos desde data/games/robot-bucles.json)
 */

const RobotBuclesGame = {
  id: 'robot-bucles',
  title: 'Robot programador: bucles',
  subtitle: 'Repite instrucciones para recoger las estrellas y llegar a la bandera',
  learn: 'Usa bucles (repetir una instrucción varias veces) para escribir programas más cortos que resuelven el mismo recorrido.',
  area: 'prog',
  courses: ['p5', 'p6'],
  duration: '5 min',
  level: 2,
  emoji: '🔁',
  mode: 'program',
  instructions: [
    'Escribe el programa con avanza, retrocede y los giros. Pulsa una ficha del programa para repetirla ×2, ×3 o ×4 (con teclado, pulsa la cifra).',
    'Una ficha repetida cuenta como un solo movimiento, pero el robot pisa todas sus casillas: no puede pasar dos veces por la misma ni atravesar ladrillos.',
    'Las estrellas solo cuentan si el robot termina en la bandera. Pulsa «¡Adelante!» y, si hace falta, corrige con «Otra vez».'
  ],
  curriculum: {
    etapa: 'Educación Primaria',
    ciclo: 'Tercer ciclo (5º-6º)',
    area: 'Matemáticas',
    competencias: [
      { code: 'CE4', text: 'Utilizar el pensamiento computacional, organizando datos, descomponiendo en partes, reconociendo patrones, generalizando e interpretando, modificando y creando algoritmos de forma guiada, para modelizar y automatizar situaciones de la vida cotidiana.' }
    ],
    criterios: [
      '4.1. Modelizar situaciones de la vida cotidiana utilizando, de forma pautada, principios básicos del pensamiento computacional.',
      '4.2. Emplear herramientas tecnológicas adecuadas en la investigación y resolución de problemas.'
    ],
    saberes: [
      'D. Sentido algebraico, 4. Pensamiento computacional: estrategias para la interpretación, modificación y creación de algoritmos sencillos (secuencias de pasos ordenados, esquemas, simulaciones, patrones repetitivos, bucles, instrucciones anidadas y condicionales, representaciones computacionales, programación por bloques, robótica educativa...).',
      'C. Sentido espacial, 2. Localización y sistemas de representación: localización y desplazamientos en planos y mapas a partir de puntos de referencia (incluidos los puntos cardinales), direcciones y cálculo de distancias (escalas): descripción e interpretación con el vocabulario adecuado en soportes físicos y virtuales.'
    ],
    clave: ['STEM', 'CD', 'CE'],
    source: 'https://educagob.educacionfpydeportes.gob.es/curriculo/curriculo-lomloe/menu-curriculos-basicos/ed-primaria/areas/matematicas/criterios-evaluacion-tercer-ciclo.html'
  },
  dataSource: 'robot-bucles',
  roundCount: 5,
  rounds: []
};

GameRegistry.add(RobotBuclesGame);
