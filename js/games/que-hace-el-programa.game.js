/**
 * @fileoverview Juego: ¿Qué hace este programa?
 * @description Lectura de algoritmos: se muestra un programa corto en pseudocódigo de bloques
 *   en castellano y hay que elegir qué muestra. En 6º hay además rondas de depuración: el
 *   programa no hace lo que dice su objetivo y hay que encontrar la línea que falla.
 * @area prog (Programación; en el currículo, pensamiento computacional de Matemáticas)
 * @courses p5, p6
 * @engine QuizEngine (enunciado con programa: round.code)
 * @dataSource que-hace-el-programa (carga datos desde data/games/que-hace-el-programa.json)
 */

const QueHaceElProgramaGame = {
  id: 'que-hace-el-programa',
  title: '¿Qué hace este programa?',
  subtitle: 'Lee el programa línea a línea y adivina qué muestra',
  learn: 'Lee algoritmos con variables, bucles y condiciones, sigue sus pasos de cabeza y encuentra errores en programas que no hacen lo que deberían.',
  area: 'prog',
  courses: ['p5', 'p6'],
  duration: '4 min',
  level: 2,
  emoji: '📜',
  mode: 'quiz',
  instructions: [
    'Lee el programa de arriba abajo. «puntos ← 2» guarda el 2 en la variable puntos; «mostrar» enseña su valor.',
    'Lo que está metido hacia la derecha debajo de «repetir» se hace varias veces; debajo de «si», solo cuando se cumple la condición (si no, se hace lo del «si no»).',
    'Toca la respuesta correcta. En los retos de buscar el error, elige la línea que hay que cambiar.'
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
      'D. Sentido algebraico, 4. Pensamiento computacional: estrategias para la interpretación, modificación y creación de algoritmos sencillos (secuencias de pasos ordenados, esquemas, simulaciones, patrones repetitivos, bucles, instrucciones anidadas y condicionales, representaciones computacionales, programación por bloques, robótica educativa...).'
    ],
    clave: ['STEM', 'CD', 'CE'],
    source: 'https://educagob.educacionfpydeportes.gob.es/curriculo/curriculo-lomloe/menu-curriculos-basicos/ed-primaria/areas/matematicas/criterios-evaluacion-tercer-ciclo.html'
  },
  dataSource: 'que-hace-el-programa',
  roundCount: 6,
  rounds: []
};

GameRegistry.add(QueHaceElProgramaGame);
