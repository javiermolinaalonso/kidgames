/**
 * @fileoverview Juego: El semáforo de los alimentos
 * @description Clasifica alimentos según cada cuánto conviene tomarlos.
 * @area med (Conocimiento del Medio)
 * @courses inf5, p1, p2, p3, p4
 * @engine SortEngine
 * @dataSource comida-sana (carga datos desde data/games/comida-sana.json)
 */

const ComidaSanaGame = {
  id: 'comida-sana',
  title: 'El semáforo de los alimentos',
  subtitle: 'Todos los días, a veces o de vez en cuando',
  learn: 'Clasifica alimentos según cada cuánto conviene tomarlos.',
  area: 'med',
  courses: ['inf5', 'p1', 'p2', 'p3', 'p4'],
  duration: '3 min',
  level: 1,
  emoji: '🚦',
  mode: 'sort',
  instructions: [
    'Mira el alimento que aparece.',
    'Toca la cesta que dice cada cuánto conviene tomarlo.',
    'Si te equivocas, puedes volver a intentarlo.'
  ],
  curriculum: {
    etapa: 'Educación Infantil y Educación Primaria',
    ciclo: 'Segundo ciclo de Infantil (5 años) y Primaria (1º-4º)',
    area: 'Conocimiento del Medio natural, social y cultural (Primaria) / Crecimiento en armonía (Infantil)',
    competencias: [
      { code: 'CE3 (Infantil)', text: 'Adoptar modelos, normas y hábitos, desarrollando la confianza en sus posibilidades y sentimientos de logro, para promover un estilo de vida saludable y ecosocialmente responsable.' },
      { code: 'CE4 (Primaria)', text: 'Conocer y tomar conciencia del propio cuerpo, así como de las emociones y sentimientos propios y ajenos, aplicando el conocimiento científico, para desarrollar hábitos saludables y para conseguir el bienestar físico, emocional y social.' }
    ],
    criterios: [
      '3.1. (Infantil) Realizar actividades relacionadas con el autocuidado y el cuidado del entorno con una actitud respetuosa, mostrando autoconfianza e iniciativa.',
      '4.2. (Primaria, 1º-2º) Reconocer estilos de vida saludables valorando la importancia de una alimentación variada, equilibrada y sostenible, la higiene, el ejercicio físico, el contacto con la naturaleza, el descanso y el uso adecuado de las tecnologías.'
    ],
    saberes: [
      'Infantil, C. Hábitos de vida saludable para el autocuidado y el cuidado del entorno: hábitos y prácticas sostenibles y ecosocialmente responsables relacionados con la alimentación, la higiene, el descanso y el autocuidado.',
      'Primaria 1º-2º, A.2. La vida en nuestro planeta: hábitos saludables relacionados con el bienestar físico del ser humano (higiene, alimentación variada, equilibrada y sostenible, ejercicio físico, descanso y cuidado del cuerpo).',
      'Primaria 3º-4º, C.4. Conciencia ecosocial: estilos de vida sostenible; consumo y producción responsables, alimentación equilibrada y sostenible.'
    ],
    clave: ['STEM', 'CPSAA'],
    source: 'https://educagob.educacionfpydeportes.gob.es/curriculo/curriculo-lomloe/menu-curriculos-basicos/ed-primaria/areas/conocimiento-medio/criterios-evaluacion-primer-ciclo.html'
  },
  dataSource: 'comida-sana',
  roundCount: 6,
  rounds: []
};

GameRegistry.add(ComidaSanaGame);
