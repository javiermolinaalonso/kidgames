/**
 * @fileoverview Juego: Tablas de multiplicar
 * @description Repasa las tablas de multiplicar con retos rápidos.
 * @area mat (Matemáticas)
 * @courses p2, p3, p4
 * @engine QuizEngine
 * @dataSource tablas (carga datos desde /data/games/tablas.json)
 */

const TablasGame = {
  id: 'tablas',
  title: 'Tablas de multiplicar',
  subtitle: 'Repasa las tablas con retos rápidos',
  learn: 'Repasa las tablas de multiplicar con retos rápidos.',
  area: 'mat',
  courses: ['p2', 'p3', 'p4'],
  duration: '4 min',
  level: 2,
  emoji: '✖️',
  mode: 'quiz',
  instructions: [
    'Lee la multiplicación con atención.',
    'Calcula el resultado mentalmente.',
    'Toca la respuesta correcta.'
  ],
  // Multiplicación y tablas: saberes de 2.º ciclo en el currículo básico estatal (RD 157/2022).
  // En 2º (1.er ciclo, que solo recoge suma y resta) el juego es práctica complementaria.
  // El juego practica productos ya construidos: no se le atribuye la "construcción de las tablas".
  curriculum: {
    etapa: 'Educación Primaria',
    ciclo: 'Segundo ciclo (3º-4º)',
    area: 'Matemáticas',
    competencias: [],
    criterios: [],
    saberes: [
      'A. Sentido numérico · 3. Sentido de las operaciones: Estrategias de cálculo mental con números naturales y fracciones.'
    ],
    clave: ['STEM'],
    source: 'https://educagob.educacionfpydeportes.gob.es/curriculo/curriculo-lomloe/menu-curriculos-basicos/ed-primaria/areas/matematicas/criterios-evaluacion-segundo-ciclo.html',
    complementary: ['p2'],
    cursos: {
      p2: {
        ciclo: 'Primer ciclo (2º) · práctica complementaria de multiplicación',
        nota: 'Práctica complementaria de multiplicación. En el currículo básico estatal (Real Decreto 157/2022) el primer ciclo trabaja la suma y la resta; la multiplicación y las tablas son saberes del segundo ciclo. El saber que aparece aquí es de segundo ciclo.',
        saberes: [
          'Segundo ciclo · A. Sentido numérico · 3. Sentido de las operaciones: Estrategias de cálculo mental con números naturales y fracciones.'
        ]
      }
    }
  },
  dataSource: 'tablas',
  roundCount: 6,
  rounds: []
};

GameRegistry.add(TablasGame);
