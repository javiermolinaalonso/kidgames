/**
 * @fileoverview Juego: Ritmo y figuras musicales
 * @description Reconoce figuras musicales y marca el pulso.
 * @area art (Educación Artística)
 * @courses p2, p3, p4
 * @engine QuizEngine
 * @dataSource ritmo (carga datos desde /data/games/ritmo.json)
 */

const RitmoGame = {
  id: 'ritmo',
  title: 'Ritmo y figuras musicales',
  subtitle: 'Marca el pulso y sigue el compás',
  learn: 'Reconoce figuras musicales y marca el pulso.',
  area: 'art',
  courses: ['p2', 'p3', 'p4'],
  duration: '3 min',
  level: 2,
  emoji: '🥁',
  mode: 'quiz',
  instructions: [
    'Mira la figura musical.',
    'Recuerda cuánto dura cada una.',
    'Toca la respuesta correcta.'
  ],
  curriculum: {
    etapa: 'Educación Primaria',
    ciclo: 'Primer y segundo ciclo (2º-4º)',
    area: 'Educación Artística',
    competencias: [
      { code: 'CE1', text: 'Descubrir propuestas artísticas de diferentes géneros, estilos, épocas y culturas, a través de la recepción activa.' },
      { code: 'CE3', text: 'Expresar y comunicar de manera creativa ideas, sentimientos y emociones, experimentando con las posibilidades del sonido, la imagen, el cuerpo y los medios digitales.' }
    ],
    criterios: [
      '1.2. Describir elementos básicos de manifestaciones artísticas diversas, estableciendo relaciones entre ellas.',
      '3.2. Expresar de forma guiada ideas, sentimientos y emociones a través de manifestaciones artísticas sencillas.'
    ],
    saberes: [
      'A. Escucha y percepción: propiedades del sonido; principales figuras rítmicas.',
      'B. Interpretación, improvisación y creación: la voz y los instrumentos escolares; ritmo y melodía.'
    ],
    clave: ['CCEC', 'CC'],
    source: 'https://educagob.educacionfpydeportes.gob.es/curriculo/curriculo-lomloe/menu-curriculos-basicos/ed-primaria/areas/educacion-artistica/criterios-evaluacion-primer-ciclo.html'
  },
  dataSource: 'ritmo',
  roundCount: 6,
  rounds: []
};

GameRegistry.add(RitmoGame);
