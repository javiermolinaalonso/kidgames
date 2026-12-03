/**
 * @fileoverview Juego: Grande y pequeño
 * @description Compara tamaños y ordénalos.
 * @area inf_de (Descubrimiento del entorno)
 * @courses inf3, inf4, inf5, p1, p2
 * @engine OrderEngine
 * @dataSource ordenar-tamanos (carga datos desde data/games/ordenar-tamanos.json)
 */

const OrdenarTamanosGame = {
  id: 'ordenar-tamanos',
  title: 'Grande y pequeño',
  subtitle: 'Ordena por tamaño',
  learn: 'Compara tamaños y ordénalos.',
  area: 'inf_de',
  courses: ["inf3", "inf4", "inf5", "p1", "p2"],
  duration: '3 min',
  level: 1,
  emoji: '📏',
  mode: 'order',
  instructions: ["Mira bien el tamaño de cada objeto.", "Toca primero el que va en el primer hueco, luego el siguiente.", "Si te equivocas, puedes volver a intentarlo."],
  curriculum: {
      "etapa": "Educación Infantil y Primaria",
      "ciclo": "Segundo ciclo de Infantil y primer ciclo de Primaria",
      "area": "Descubrimiento y exploración del entorno / Matemáticas",
      "competencias": [
          {
              "code": "CE1",
              "text": "Identificar las características de materiales, objetos y colecciones y establecer relaciones entre ellos, mediante la exploración, la manipulación sensorial, el manejo de herramientas sencillas y el desarrollo de destrezas lógico-matemáticas."
          }
      ],
      "criterios": [
          "1.2. Emplear los cuantificadores básicos más significativos en el contexto del juego y en la interacción con los demás."
      ],
      "saberes": [
          "A. Cualidades o atributos de objetos y materiales. Relaciones de orden, correspondencia, clasificación y comparación.",
          "Magnitudes: comparación y ordenación de longitudes y tamaños."
      ],
      "clave": [
          "STEM",
          "CCEC"
      ],
      "source": "https://educagob.educacionfpydeportes.gob.es/curriculo/curriculo-lomloe/menu-curriculos-basicos/ed-infantil/areas/descubrimiento/criterios-evaluacion-segundo-ciclo.html"
  },
  dataSource: 'ordenar-tamanos',
  roundCount: 6,
  rounds: []
};

GameRegistry.add(OrdenarTamanosGame);
