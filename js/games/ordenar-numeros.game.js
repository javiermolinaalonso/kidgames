/**
 * @fileoverview Juego: Ordena los números
 * @description Ordena números según su tamaño.
 * @area mat (Matemáticas)
 * @courses inf3, inf4, inf5, p1, p2, p3, p4, p5, p6
 * @engine OrderEngine
 * @dataSource ordenar-numeros (carga datos desde data/games/ordenar-numeros.json)
 */

const OrdenarNumerosGame = {
  id: 'ordenar-numeros',
  title: 'Ordena los números',
  subtitle: 'Del más pequeño al más grande',
  learn: 'Ordena números según su tamaño.',
  area: 'mat',
  courses: ["inf3", "inf4", "inf5", "p1", "p2", "p3", "p4", "p5", "p6"],
  duration: '3 min',
  level: 1,
  emoji: '🔢',
  mode: 'order',
  instructions: ["Mira los números.", "Toca primero el que va en el primer hueco, luego el siguiente.", "Si te equivocas, puedes volver a intentarlo."],
  curriculum: {
      "etapa": "Educación Infantil y Primaria",
      "ciclo": "Segundo ciclo de Infantil y Educación Primaria",
      "area": "Matemáticas (Primaria) / Descubrimiento y exploración del entorno (Infantil)",
      "competencias": [
          {
              "code": "CE1",
              "text": "Interpretar situaciones de la vida cotidiana, proporcionando una representación matemática de las mismas mediante conceptos, herramientas y estrategias, para analizar la información más relevante."
          },
          {
              "code": "CE6",
              "text": "Comunicar y representar, de forma individual y colectiva, conceptos, procedimientos y resultados matemáticos, utilizando el lenguaje oral, escrito, gráfico, multimodal y la terminología apropiados."
          }
      ],
      "criterios": [
          "1.1. Comprender las preguntas planteadas a través de diferentes estrategias o herramientas, reconociendo la información contenida en problemas de la vida cotidiana.",
          "6.1. Explicar los procesos e ideas matemáticas, los pasos seguidos en la resolución de un problema o los resultados obtenidos, utilizando un lenguaje matemático sencillo."
      ],
      "saberes": [
          "A. Sentido numérico: cantidad, lectura, comparación y ordenación de números naturales.",
          "Infantil: relaciones de orden, comparación y cuantificadores básicos."
      ],
      "clave": [
          "STEM",
          "CCL"
      ],
      "source": "https://educagob.educacionfpydeportes.gob.es/curriculo/curriculo-lomloe/menu-curriculos-basicos/ed-primaria/areas/matematicas/criterios-evaluacion-primer-ciclo.html"
  },
  dataSource: 'ordenar-numeros',
  roundCount: 6,
  rounds: []
};

GameRegistry.add(OrdenarNumerosGame);
