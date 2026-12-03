/**
 * @fileoverview Juego: Series numéricas
 * @description Descubre la regla de una serie (sumas, restas, multiplicaciones, pares, primos...) y elige el número que falta.
 * @area mat (Matemáticas)
 * @courses p1, p2, p3, p4, p5, p6
 * @engine QuizEngine
 * @dataSource series (carga datos desde data/games/series.json)
 */

const SeriesGame = {
  id: 'series',
  title: 'Series numéricas',
  subtitle: 'Descubre la regla y completa la serie',
  learn: 'Descubre el patrón de una serie de números y elige el que falta.',
  area: 'mat',
  courses: ['p1', 'p2', 'p3', 'p4', 'p5', 'p6'],
  duration: '4 min',
  level: 2,
  emoji: '🔢',
  mode: 'quiz',
  instructions: [
    'Mira los números de la serie y busca la regla: ¿suman?, ¿restan?, ¿multiplican?',
    'Toca el número que falta entre las cuatro opciones.',
    'Si te equivocas, puedes volver a intentarlo.'
  ],
  curriculum: {
    etapa: 'Educación Primaria',
    ciclo: 'Todos los ciclos (1º a 6º)',
    area: 'Matemáticas',
    competencias: [
      { code: 'CE3', text: 'Explorar, formular y comprobar conjeturas sencillas o plantear problemas de tipo matemático en situaciones basadas en la vida cotidiana, de forma guiada, reconociendo el valor del razonamiento y la argumentación, para contrastar su validez, adquirir e integrar nuevo conocimiento.' }
    ],
    criterios: [
      '3.1. (1º-2º) Realizar conjeturas matemáticas sencillas, investigando patrones, propiedades y relaciones de forma guiada.',
      '3.1. (3º-4º) Analizar conjeturas matemáticas sencillas investigando patrones, propiedades y relaciones de forma pautada.',
      '3.1. (5º-6º) Formular conjeturas matemáticas sencillas investigando patrones, propiedades y relaciones de forma guiada.'
    ],
    saberes: [
      'D. Sentido algebraico, 1. Patrones (1º-2º): identificación, descripción oral, descubrimiento de elementos ocultos y extensión de secuencias a partir de las regularidades en una colección de números.',
      'D. Sentido algebraico, 1. Patrones (3º-4º): identificación, descripción verbal, representación y predicción razonada de términos a partir de las regularidades en una colección de números.',
      'D. Sentido algebraico, 1. Patrones (5º-6º): identificación, representación y predicción razonada de términos a partir de las regularidades en una colección de números; relación de divisibilidad: múltiplos y divisores.'
    ],
    clave: ['STEM', 'CPSAA'],
    source: 'https://educagob.educacionfpydeportes.gob.es/curriculo/curriculo-lomloe/menu-curriculos-basicos/ed-primaria/areas/matematicas/criterios-evaluacion-primer-ciclo.html'
  },
  dataSource: 'series',
  roundCount: 8,
  rounds: []
};

GameRegistry.add(SeriesGame);
