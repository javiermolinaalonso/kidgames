/**
 * @fileoverview Juego: Contar hasta 10
 * @description Cuenta, compara y ordena cantidades hasta 10.
 * @area inf_de (Descubrimiento del entorno)
 * @courses inf3, inf4, inf5
 * @engine QuizEngine
 * @dataSource contar (carga datos desde /data/games/contar.json)
 */

const ContarGame = {
  id: 'contar',
  title: 'Contar hasta 10',
  subtitle: 'Cuenta, compara y ordena cantidades',
  learn: 'Cuenta, compara y ordena cantidades hasta 10.',
  area: 'inf_de',
  courses: ['inf3', 'inf4', 'inf5'],
  duration: '3 min',
  level: 1,
  emoji: '🔢',
  mode: 'quiz',
  instructions: [
    'Mira los objetos con atención.',
    'Cuenta cuántos hay y toca el número.',
    'Si te equivocas, puedes volver a intentarlo.'
  ],
  curriculum: {
    etapa: 'Educación Infantil',
    ciclo: 'Segundo ciclo (3-6 años)',
    area: 'Descubrimiento y exploración del entorno',
    competencias: [
      { code: 'CE1', text: 'Identificar las características de materiales, objetos y colecciones y establecer relaciones entre ellos, mediante la exploración, la manipulación sensorial, el manejo de herramientas sencillas y el desarrollo de destrezas lógico-matemáticas.' }
    ],
    criterios: [
      '1.2. Emplear los cuantificadores básicos más significativos en el contexto del juego y en la interacción con los demás.',
      '1.3. Ubicarse adecuadamente en los espacios habituales, tanto en reposo como en movimiento, aplicando sus conocimientos acerca de las nociones espaciales básicas.'
    ],
    saberes: [
      'A. Cualidades o atributos de objetos y materiales. Relaciones de orden, correspondencia, clasificación y comparación.',
      'B. Cuantificadores básicos contextualizados: cantidad y número.'
    ],
    clave: ['STEM', 'CCEC'],
    source: 'https://educagob.educacionfpydeportes.gob.es/curriculo/curriculo-lomloe/menu-curriculos-basicos/ed-infantil/areas/descubrimiento/criterios-evaluacion-segundo-ciclo.html'
  },
  dataSource: 'contar',
  roundCount: 6,
  rounds: []
};

GameRegistry.add(ContarGame);
