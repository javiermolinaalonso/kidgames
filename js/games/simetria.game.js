/**
 * @fileoverview Juego: Simetría y patrones
 * @description Completa figuras simétricas y descubre patrones.
 * @area art (Educación Artística)
 * @courses p1, p2, p3
 * @engine QuizEngine
 * @dataSource simetria (carga datos desde /data/games/simetria.json)
 */

const SimetriaGame = {
  id: 'simetria',
  title: 'Simetría y patrones',
  subtitle: 'Completa la figura',
  learn: 'Completa figuras simétricas y descubre patrones.',
  area: 'art',
  courses: ['p1', 'p2', 'p3'],
  duration: '3 min',
  level: 1,
  emoji: '🦋',
  mode: 'quiz',
  instructions: [
    'Mira la figura con atención.',
    'Piensa qué parte falta para que sea simétrica.',
    'Toca la opción que completa el patrón.'
  ],
  curriculum: {
    etapa: 'Educación Primaria',
    ciclo: 'Primer y segundo ciclo (1º-3º)',
    area: 'Educación Artística',
    competencias: [
      { code: 'CE1', text: 'Descubrir propuestas artísticas de diferentes géneros, estilos, épocas y culturas, a través de la recepción activa, para desarrollar la curiosidad y el respeto por la diversidad.' },
      { code: 'CE3', text: 'Expresar y comunicar de manera creativa ideas, sentimientos y emociones, experimentando con las posibilidades del sonido, la imagen, el cuerpo y los medios digitales.' }
    ],
    criterios: [
      '1.1. Reconocer propuestas artísticas de diferentes géneros, estilos, épocas y culturas.',
      '3.1. Producir obras propias de manera guiada, utilizando algunas de las posibilidades expresivas del cuerpo, el sonido, la imagen y los medios digitales básicos.'
    ],
    saberes: [
      'C. Artes plásticas, visuales y audiovisuales: elementos configurativos básicos del lenguaje visual: punto, línea, plano, textura, color.',
      'C. Composición de producciones plásticas: simetría, proporción, equilibrio.'
    ],
    clave: ['CCEC', 'STEM'],
    source: 'https://educagob.educacionfpydeportes.gob.es/curriculo/curriculo-lomloe/menu-curriculos-basicos/ed-primaria/areas/educacion-artistica/criterios-evaluacion-primer-ciclo.html'
  },
  dataSource: 'simetria',
  roundCount: 6,
  rounds: []
};

GameRegistry.add(SimetriaGame);
