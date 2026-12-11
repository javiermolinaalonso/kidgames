/**
 * @fileoverview Juego: ¿Está vivo?
 * @description Clasifica seres vivos y objetos inertes; después animales y plantas, vertebrados e invertebrados y los grupos de vertebrados.
 * @area med (Conocimiento del Medio)
 * @courses inf5, p1, p2, p3, p4
 * @engine SortEngine
 * @dataSource seres-vivos (carga datos desde data/games/seres-vivos.json)
 */

const SeresVivosGame = {
  id: 'seres-vivos',
  title: '¿Está vivo?',
  subtitle: 'Clasifica los seres vivos',
  learn: 'Distingue los seres vivos de lo que no está vivo y clasifica animales y plantas, vertebrados e invertebrados y mamíferos, aves, peces, reptiles y anfibios.',
  area: 'med',
  courses: ['inf5', 'p1', 'p2', 'p3', 'p4'],
  duration: '4 min',
  level: 2,
  emoji: '🐞',
  mode: 'sort',
  instructions: [
    'Mira el dibujo que aparece.',
    'Piensa cómo es: ¿nace, crece y se alimenta? ¿Tiene huesos? ¿Tiene pelo, plumas o escamas?',
    'Toca el grupo donde va. Si te equivocas, puedes volver a intentarlo.'
  ],
  curriculum: {
    etapa: 'Educación Infantil y Educación Primaria',
    ciclo: 'Segundo ciclo de Infantil (5 años) y Primaria (1º-4º)',
    area: 'Conocimiento del Medio natural, social y cultural (Primaria) / Descubrimiento y exploración del entorno (Infantil)',
    competencias: [
      { code: 'CE3 (Infantil)', text: 'Reconocer elementos y fenómenos de la naturaleza, mostrando interés por los hábitos que inciden sobre ella, para apreciar la importancia del uso sostenible, el cuidado y la conservación del entorno en la vida de las personas.' },
      { code: 'CE5 (Primaria)', text: 'Identificar las características de los diferentes elementos o sistemas del medio natural, social y cultural, analizando su organización y propiedades y estableciendo relaciones entre los mismos, para reconocer el valor del patrimonio cultural y natural, conservarlo, mejorarlo y emprender acciones para su uso responsable.' }
    ],
    criterios: [
      '3.2. (Infantil) Identificar rasgos comunes y diferentes entre seres vivos e inertes.',
      '5.1. (Primaria, 1º-2º) Reconocer las características, la organización y las propiedades de los elementos del medio natural, social y cultural a través de la indagación, utilizando las herramientas y procesos adecuados de forma pautada.',
      '5.1. (Primaria, 3º-4º) Identificar las características, la organización y las propiedades de los elementos del medio natural, social y cultural a través de la indagación y utilizando las herramientas y procesos adecuados.'
    ],
    saberes: [
      'Infantil, C. Indagación en el medio físico y natural. Cuidado, valoración y respeto.',
      'Primaria 1º-2º, A.2. La vida en nuestro planeta: necesidades básicas de los seres vivos, incluido el ser humano, y la diferencia con los objetos inertes.',
      'Primaria 1º-2º, A.2. La vida en nuestro planeta: clasificación e identificación de los seres vivos, incluido el ser humano, de acuerdo con sus características observables.',
      'Primaria 3º-4º, A.2. La vida en nuestro planeta: características propias de los animales que permiten su clasificación y diferenciación en subgrupos relacionados con su capacidad adaptativa al medio: obtención de energía, relación con el entorno y perpetuación de la especie.'
    ],
    clave: ['STEM', 'CC'],
    source: 'https://educagob.educacionfpydeportes.gob.es/curriculo/curriculo-lomloe/menu-curriculos-basicos/ed-primaria/areas/conocimiento-medio/criterios-evaluacion-primer-ciclo.html'
  },
  dataSource: 'seres-vivos',
  roundCount: 8,
  rounds: []
};

GameRegistry.add(SeresVivosGame);
