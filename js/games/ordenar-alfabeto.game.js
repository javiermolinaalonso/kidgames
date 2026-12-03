/**
 * @fileoverview Juego: Como en el diccionario
 * @description Ordena palabras alfabéticamente.
 * @area len (Lengua castellana)
 * @courses inf5, p1, p2, p3, p4, p5, p6
 * @engine OrderEngine
 * @dataSource ordenar-alfabeto (carga datos desde data/games/ordenar-alfabeto.json)
 */

const OrdenarAlfabetoGame = {
  id: 'ordenar-alfabeto',
  title: 'Como en el diccionario',
  subtitle: 'Ordena palabras por el abecedario',
  learn: 'Ordena palabras alfabéticamente.',
  area: 'len',
  courses: ["inf5", "p1", "p2", "p3", "p4", "p5", "p6"],
  duration: '4 min',
  level: 2,
  emoji: '🔤',
  mode: 'order',
  instructions: ["Lee las palabras y fíjate en sus primeras letras.", "Toca primero la que va antes en el abecedario.", "Si dos empiezan igual, mira la siguiente letra."],
  curriculum: {
      "etapa": "Educación Infantil y Primaria",
      "ciclo": "Segundo ciclo de Infantil y Educación Primaria",
      "area": "Lengua castellana y Literatura",
      "competencias": [
          {
              "code": "CE9",
              "text": "Reflexionar de forma guiada sobre el lenguaje a partir de procesos de producción y comprensión de textos en contextos significativos, utilizando la terminología elemental adecuada."
          }
      ],
      "criterios": [
          "9.1. Formular conclusiones elementales sobre el funcionamiento de la lengua, a partir de la observación, comparación y transformación de palabras y enunciados."
      ],
      "saberes": [
          "D. Reflexión sobre la lengua y sus usos: sonidos y letras, palabras; orden alfabético y uso del diccionario."
      ],
      "clave": [
          "CCL",
          "CPSAA"
      ],
      "source": "https://educagob.educacionfpydeportes.gob.es/curriculo/curriculo-lomloe/menu-curriculos-basicos/ed-primaria/areas/lengua-castellana/criterios-evaluacion-primer-ciclo.html"
  },
  dataSource: 'ordenar-alfabeto',
  roundCount: 6,
  rounds: []
};

GameRegistry.add(OrdenarAlfabetoGame);
