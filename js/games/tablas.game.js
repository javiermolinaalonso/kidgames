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
  // Textos de búsqueda de la ficha de cada curso (Curriculum.pageCopy). "practica" y los ejemplos
  // describen lo que hay de verdad en data/games/tablas.json para ese curso.
  seo: {
    title: 'Tablas de multiplicar para {curso}: juego online | ColeJuegos',
    h1: 'Tablas de multiplicar para {curso}',
    lead: 'Practica {practica}. {curso} · {duracion} · sin registro.',
    description: 'Juego online de tablas de multiplicar para {curso}: practica {practica}. Partidas cortas, gratis, sin registro ni anuncios.',
    anchor: 'Tablas de multiplicar para {curso}',
    enCasa: [
      'Una partida son 6 retos y dura unos {duracion}: cabe al empezar la tarde o al cerrar la clase de Matemáticas.',
      'Antes de tocar una respuesta, decidla en voz alta; si falla, se puede volver a intentar.',
      'Al terminar, comentad qué reto ha costado más y repetid la partida otro día.'
    ],
    cursos: {
      p2: {
        practica: 'multiplicaciones sencillas de las tablas del 2, 3, 4, 5 y 10 y los dobles',
        ejemplos: [
          { title: 'Multiplicaciones sencillas', match: '^\\d+ × \\d+ =', only: true, n: 4 },
          { title: 'Dobles', match: '^El doble', n: 2 }
        ]
      },
      p3: {
        practica: 'las tablas del 2, 3, 4 y 6, el factor que falta, divisiones sencillas, dobles y triples',
        ejemplos: [
          { title: 'El factor que falta', match: '\\?\\s*×|×\\s*\\?', only: true, n: 4 },
          { title: 'Multiplicaciones', match: '^\\d+ × \\d+ =', only: true, n: 3 },
          { title: 'Triples', match: '^El triple', n: 2 }
        ]
      },
      p4: {
        practica: 'las tablas del 6 al 9, el factor que falta, divisiones, dobles y triples',
        ejemplos: [
          { title: 'Divisiones', match: '÷', only: true, n: 4 },
          { title: 'El factor que falta', match: '\\?\\s*×|×\\s*\\?', only: true, n: 3 },
          { title: 'Multiplicaciones', match: '^\\d+ × \\d+ =', only: true, n: 3 }
        ]
      }
    }
  },
  dataSource: 'tablas',
  roundCount: 6,
  rounds: []
};

GameRegistry.add(TablasGame);
