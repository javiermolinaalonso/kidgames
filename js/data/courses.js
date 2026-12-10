/* ==========================================================================
   ColeJuegos · Datos de cursos
   Currículo de referencia: LOMLOE (Educación Infantil y Primaria)
   ========================================================================== */

const COURSES = [
  {
    id: 'inf3', slug: 'infantil-3-anos', name: '3 años', short: '3 años', stage: 'Infantil', cycle: '2º ciclo',
    age: '3 años', emoji: '🧸', color: '#FF7FA8', soft: '#FFE4ED',
    tagline: 'Primeros descubrimientos'
  },
  {
    id: 'inf4', slug: 'infantil-4-anos', name: '4 años', short: '4 años', stage: 'Infantil', cycle: '2º ciclo',
    age: '4 años', emoji: '🐣', color: '#FFA62B', soft: '#FFF0D6',
    tagline: 'Explorar y preguntar'
  },
  {
    id: 'inf5', slug: 'infantil-5-anos', name: '5 años', short: '5 años', stage: 'Infantil', cycle: '2º ciclo',
    age: '5 años', emoji: '🦊', color: '#E0A800', soft: '#FFF6CC',
    tagline: 'Preparados para el cole'
  },
  {
    id: 'p1', slug: '1-primaria', name: '1º de Primaria', short: '1º', stage: 'Primaria', cycle: '1er ciclo',
    age: '6-7 años', emoji: '🚀', color: '#3D8BFF', soft: '#E3F1FF',
    tagline: 'La aventura empieza aquí'
  },
  {
    id: 'p2', slug: '2-primaria', name: '2º de Primaria', short: '2º', stage: 'Primaria', cycle: '1er ciclo',
    age: '7-8 años', emoji: '🌈', color: '#18B99A', soft: '#DFF8F1',
    tagline: 'Leer, contar y crear'
  },
  {
    id: 'p3', slug: '3-primaria', name: '3º de Primaria', short: '3º', stage: 'Primaria', cycle: '2º ciclo',
    age: '8-9 años', emoji: '🦁', color: '#6C5CE7', soft: '#ECE9FF',
    tagline: 'Investiga y descubre'
  },
  {
    id: 'p4', slug: '4-primaria', name: '4º de Primaria', short: '4º', stage: 'Primaria', cycle: '2º ciclo',
    age: '9-10 años', emoji: '🪐', color: '#E84A8A', soft: '#FFE4EE',
    tagline: 'Piensa como un científico'
  },
  {
    id: 'p5', slug: '5-primaria', name: '5º de Primaria', short: '5º', stage: 'Primaria', cycle: '3er ciclo',
    age: '10-11 años', emoji: '⚡', color: '#F26B2A', soft: '#FFEADF',
    tagline: 'Retos de mayor nivel'
  },
  {
    id: 'p6', slug: '6-primaria', name: '6º de Primaria', short: '6º', stage: 'Primaria', cycle: '3er ciclo',
    age: '11-12 años', emoji: '🎓', color: '#159B57', soft: '#DFF7E9',
    tagline: 'Listos para el instituto'
  }
];

const COURSE_BY_ID = Object.fromEntries(COURSES.map(c => [c.id, c]));
