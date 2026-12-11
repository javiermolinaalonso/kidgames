/**
 * @fileoverview Juego: Clasifica las palabras
 * @description Lleva cada palabra a su cajón según su clase: sustantivo, adjetivo, verbo...
 * @area len (Lengua Castellana y Literatura)
 * @courses p3, p4, p5, p6
 * @engine SortEngine
 * @dataSource clases-de-palabras (carga datos desde data/games/clases-de-palabras.json)
 */

const ClasesDePalabrasGame = {
  id: 'clases-de-palabras',
  title: 'Clasifica las palabras',
  subtitle: 'Sustantivos, adjetivos, verbos y más',
  learn: 'Reconoce la clase de cada palabra dentro de una frase: sustantivo, adjetivo, verbo, determinante, pronombre o adverbio.',
  area: 'len',
  courses: ['p3', 'p4', 'p5', 'p6'],
  duration: '4 min',
  level: 2,
  emoji: '🗂️',
  mode: 'sort',
  instructions: [
    'Lee la frase y fíjate en la palabra resaltada.',
    'Piensa qué hace esa palabra en la frase.',
    'Toca el cajón de su clase: sustantivo, verbo, adjetivo...'
  ],
  curriculum: {
    etapa: 'Educación Primaria',
    ciclo: 'Segundo y tercer ciclo (3º-6º)',
    area: 'Lengua Castellana y Literatura',
    competencias: [
      { code: 'CE9', text: 'Reflexionar de forma guiada sobre el lenguaje a partir de procesos de producción y comprensión de textos en contextos significativos, utilizando la terminología elemental adecuada, para iniciarse en el desarrollo de la conciencia lingüística y para mejorar las destrezas de producción y comprensión oral y escrita.' }
    ],
    criterios: [
      '9.1 (segundo ciclo). Formular conclusiones elementales sobre el funcionamiento de la lengua, prestando especial atención a la relación entre sustantivos, adjetivos y verbos, a partir de la observación, comparación y transformación de palabras, enunciados y textos, en un proceso acompañado de producción o comprensión de textos en contextos significativos.',
      '9.1 (tercer ciclo). Establecer generalizaciones sobre aspectos básicos del funcionamiento de la lengua de manera acompañada, formulando hipótesis y buscando contraejemplos, a partir de la observación, comparación y transformación de palabras, enunciados y textos, en un proceso acompañado de producción o comprensión de textos en contextos significativos.'
    ],
    saberes: [
      'D. Reflexión sobre la lengua (segundo ciclo): establecimiento de generalizaciones sobre aspectos lingüísticos elementales a partir de la observación, comparación y transformación de enunciados, prestando especial atención a las relaciones que se establecen entre sustantivos, adjetivos y verbos.',
      'D. Reflexión sobre la lengua (tercer ciclo): establecimiento de generalizaciones sobre aspectos lingüísticos elementales a partir de la observación, comparación y transformación de palabras y enunciados.',
      'D. Aproximación a la lengua como sistema con distintos niveles: sonidos y letras, palabras, oraciones y textos. Observación y comparación de unidades comunicativas básicas.'
    ],
    clave: ['CCL', 'CPSAA'],
    source: 'https://educagob.educacionfpydeportes.gob.es/curriculo/curriculo-lomloe/menu-curriculos-basicos/ed-primaria/areas/lengua-castellana/criterios-evaluacion-segundo-ciclo.html'
  },
  dataSource: 'clases-de-palabras',
  roundCount: 8,
  rounds: []
};

GameRegistry.add(ClasesDePalabrasGame);
