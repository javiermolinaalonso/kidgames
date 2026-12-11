/**
 * @fileoverview Juego: ¿Qué ha pasado?
 * @description Lee un texto corto y responde sobre lo que ha pasado.
 * @area len (Lengua castellana)
 * @courses p2, p3
 * @engine QuizEngine
 * @dataSource lectura (carga datos desde /data/games/lectura.json)
 */

const LecturaGame = {
  id: 'lectura',
  title: '¿Qué ha pasado?',
  subtitle: 'Comprensión lectora en pequeño',
  learn: 'Lee un texto corto y responde sobre lo que ha pasado.',
  area: 'len',
  courses: ['p2', 'p3'],
  duration: '4 min',
  level: 2,
  emoji: '🔍',
  mode: 'quiz',
  instructions: [
    'Lee el texto con atención.',
    'Piensa en lo que has leído.',
    'Toca la respuesta correcta.'
  ],
  // Preguntas sobre un texto corto con una respuesta. En 2º son de información explícita
  // (quién, qué, dónde, cuándo); en 3º se añaden inferencias sencillas (por qué, para qué, cómo se siente).
  // Cada curso con el criterio y el saber de su ciclo, tal cual en Educagob.
  curriculum: {
    etapa: 'Educación Primaria',
    ciclo: 'Primer ciclo (2º) y segundo ciclo (3º)',
    area: 'Lengua castellana y Literatura',
    competencias: [
      { code: 'CE4', text: 'Comprender e interpretar textos escritos y multimodales, reconociendo el sentido global, las ideas principales y la información explícita e implícita, y realizando con ayuda reflexiones elementales sobre aspectos formales y de contenido, para adquirir y construir conocimiento y para responder a necesidades e intereses comunicativos diversos.' }
    ],
    criterios: [
      '4.1 (primer ciclo) Comprender el sentido global y la información relevante de textos cercanos, escritos y multimodales, a partir de estrategias básicas de comprensión antes, durante y después de la lectura.',
      '4.1 (segundo ciclo) Comprender el sentido global y la información relevante de textos sencillos, escritos y multimodales, realizando inferencias a partir de estrategias básicas de comprensión antes, durante y después de la lectura.'
    ],
    saberes: [
      'B. Comunicación · 3. Procesos · Comprensión lectora: Identificación de las ideas más relevantes e interpretación del sentido global.'
    ],
    clave: ['CCL'],
    source: 'https://educagob.educacionfpydeportes.gob.es/curriculo/curriculo-lomloe/menu-curriculos-basicos/ed-primaria/areas/lengua-castellana/criterios-evaluacion-primer-ciclo.html',
    cursos: {
      p2: {
        ciclo: 'Primer ciclo (2º)',
        criterios: [
          '4.1. Comprender el sentido global y la información relevante de textos cercanos, escritos y multimodales, a partir de estrategias básicas de comprensión antes, durante y después de la lectura.'
        ],
        saberes: [
          'B. Comunicación · 3. Procesos · Comprensión lectora: Identificación de las ideas más relevantes e interpretación del sentido global.'
        ],
        source: 'https://educagob.educacionfpydeportes.gob.es/curriculo/curriculo-lomloe/menu-curriculos-basicos/ed-primaria/areas/lengua-castellana/criterios-evaluacion-primer-ciclo.html'
      },
      p3: {
        ciclo: 'Segundo ciclo (3º)',
        criterios: [
          '4.1. Comprender el sentido global y la información relevante de textos sencillos, escritos y multimodales, realizando inferencias a partir de estrategias básicas de comprensión antes, durante y después de la lectura.'
        ],
        saberes: [
          'B. Comunicación · 3. Procesos · Comprensión lectora: Identificación de las ideas más relevantes e interpretación del sentido global realizando las inferencias necesarias.'
        ],
        source: 'https://educagob.educacionfpydeportes.gob.es/curriculo/curriculo-lomloe/menu-curriculos-basicos/ed-primaria/areas/lengua-castellana/criterios-evaluacion-segundo-ciclo.html'
      }
    }
  },
  dataSource: 'lectura',
  roundCount: 6,
  rounds: []
};

GameRegistry.add(LecturaGame);
