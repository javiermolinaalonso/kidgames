/**
 * @fileoverview Juego: Robot programador: monedas
 * @description Escribe el programa completo con flechas (Infantil 5 años y 1º) o con
 *   avanza/retrocede/giros (2º y 3º) y míralo ejecutarse: recoge el máximo de monedas
 *   sin pasar dos veces por la misma casilla ni chocar con los ladrillos.
 * @area prog (Programación; en el currículo, pensamiento computacional de Matemáticas e Infantil)
 * @courses inf5, p1, p2, p3
 * @engine ProgramEngine
 * @dataSource robot-monedas (carga datos desde data/games/robot-monedas.json)
 */

const RobotMonedasGame = {
  id: 'robot-monedas',
  title: 'Robot programador: monedas',
  subtitle: 'Escribe el programa y recoge todas las monedas que puedas',
  learn: 'Planifica una secuencia de instrucciones antes de ejecutarla y corrígela si el robot no hace lo que esperabas.',
  area: 'prog',
  courses: ['inf5', 'p1', 'p2', 'p3'],
  duration: '5 min',
  level: 2,
  emoji: '🤖',
  mode: 'program',
  instructions: [
    'Escribe primero todo el programa con los botones: cada instrucción es un paso del robot.',
    'El robot no puede pasar dos veces por la misma casilla ni atravesar ladrillos, y hay un límite de movimientos.',
    'Pulsa «¡Adelante!» y mira el recorrido. Con «Otra vez» puedes corregir el programa.'
  ],
  curriculum: {
    etapa: 'Educación Infantil y Primaria',
    ciclo: 'Segundo ciclo de Infantil (5 años) y Educación Primaria (1º a 3º)',
    area: 'Matemáticas (Primaria) / Descubrimiento y Exploración del Entorno (Infantil)',
    competencias: [
      { code: 'CE4', text: 'Utilizar el pensamiento computacional, organizando datos, descomponiendo en partes, reconociendo patrones, generalizando e interpretando, modificando y creando algoritmos de forma guiada, para modelizar y automatizar situaciones de la vida cotidiana.' },
      { code: 'Infantil CE2', text: 'Desarrollar, de manera progresiva, los procedimientos del método científico y las destrezas del pensamiento computacional, a través de procesos de observación y manipulación de objetos, para iniciarse en la interpretación del entorno y responder de forma creativa a las situaciones y retos que se plantean.' }
    ],
    criterios: [
      '4.1. (1º-2º) Describir rutinas y actividades sencillas de la vida cotidiana que se realicen paso a paso, utilizando principios básicos del pensamiento computacional de forma guiada.',
      '4.1. (3º-4º) Automatizar situaciones sencillas de la vida cotidiana que se realicen paso a paso o sigan una rutina, utilizando de forma pautada principios básicos del pensamiento computacional.',
      'Infantil 2.5. Programar secuencias de acciones o instrucciones para la resolución de tareas analógicas y digitales, desarrollando habilidades básicas de pensamiento computacional.',
      'Infantil 1.3. Ubicarse adecuadamente en los espacios habituales, tanto en reposo como en movimiento, aplicando sus conocimientos acerca de las nociones espaciales básicas y jugando con el propio cuerpo y con objetos.'
    ],
    saberes: [
      'D. Sentido algebraico, 4. Pensamiento computacional (1º-2º): estrategias para la interpretación de algoritmos sencillos (rutinas, instrucciones con pasos ordenados…).',
      'D. Sentido algebraico, 4. Pensamiento computacional (3º-4º): estrategias para la interpretación y modificación de algoritmos sencillos (reglas de juegos, instrucciones secuenciales, bucles, patrones repetitivos, programación por bloques, robótica educativa...).',
      'C. Sentido espacial, 2. Localización y sistemas de representación (1º-2º): posición relativa de objetos en el espacio e interpretación de movimientos.',
      'C. Sentido espacial, 2. Localización y sistemas de representación (3º-4º): descripción verbal e interpretación de movimientos, en relación a uno mismo o a otros puntos de referencia, utilizando vocabulario geométrico adecuado.',
      'Infantil, A. Diálogo corporal con el entorno: nociones espaciales básicas en relación con el propio cuerpo, los objetos y las acciones, tanto en reposo como en movimiento.',
      'Infantil, B. Experimentación en el entorno: estrategias y técnicas de investigación: ensayo-error, observación, experimentación, formulación y comprobación de hipótesis.'
    ],
    clave: ['STEM', 'CD', 'CE'],
    source: 'https://educagob.educacionfpydeportes.gob.es/curriculo/curriculo-lomloe/menu-curriculos-basicos/ed-primaria/areas/matematicas.html',
    cursos: {
      inf5: {
        ciclo: 'Segundo ciclo de Infantil (5 años)',
        source: 'https://educagob.educacionfpydeportes.gob.es/curriculo/curriculo-lomloe/menu-curriculos-basicos/ed-infantil/areas/descubrimiento/criterios-evaluacion-segundo-ciclo.html'
      },
      p1: { ciclo: 'Primer ciclo (1º-2º)', source: 'https://educagob.educacionfpydeportes.gob.es/curriculo/curriculo-lomloe/menu-curriculos-basicos/ed-primaria/areas/matematicas/criterios-evaluacion-primer-ciclo.html' },
      p2: { ciclo: 'Primer ciclo (1º-2º)', source: 'https://educagob.educacionfpydeportes.gob.es/curriculo/curriculo-lomloe/menu-curriculos-basicos/ed-primaria/areas/matematicas/criterios-evaluacion-primer-ciclo.html' },
      p3: {
        ciclo: 'Segundo ciclo (3º-4º)',
        source: 'https://educagob.educacionfpydeportes.gob.es/curriculo/curriculo-lomloe/menu-curriculos-basicos/ed-primaria/areas/matematicas/criterios-evaluacion-segundo-ciclo.html'
      }
    }
  },
  dataSource: 'robot-monedas',
  roundCount: 5,
  rounds: []
};

GameRegistry.add(RobotMonedasGame);
