/* ==========================================================================
   ColeJuegos · Áreas educativas
   Currículo de referencia: LOMLOE (Educación Infantil y Primaria)
   ========================================================================== */

const AREAS = {
  inf_de: { name: 'Descubrimiento del entorno', short: 'Entorno', emoji: '🔎', color: '#159B57', soft: '#DFF7E9', btnInk: '#1B1830' },
  inf_co: { name: 'Comunicación y representación', short: 'Comunicación', emoji: '💬', color: '#E84A8A', soft: '#FFE4EE', btnInk: '#1B1830' },
  inf_ca: { name: 'Crecimiento en armonía', short: 'Crecimiento', emoji: '💛', color: '#D18A00', soft: '#FFF3CC', btnInk: '#1B1830' },
  mat: { name: 'Matemáticas', short: 'Mates', emoji: '🔢', color: '#3D8BFF', soft: '#E3F1FF', btnInk: '#1B1830' },
  // Sección propia del sitio, no un área del currículo oficial: el pensamiento computacional es parte
  // de Matemáticas (Primaria) y de Descubrimiento y exploración del entorno (Infantil).
  prog: {
    name: 'Programación', short: 'Programación', emoji: '💻', color: '#0E7490', soft: '#DDF4F8', btnInk: '#FFFFFF',
    pageMin: 1,
    note: 'Programación es una sección de ColeJuegos, no un área del currículo oficial. Sus juegos trabajan el pensamiento computacional que el currículo LOMLOE incluye en el área de Matemáticas de Primaria y en el área de Descubrimiento y exploración del entorno de Infantil.'
  },
  len: { name: 'Lengua castellana', short: 'Lengua', emoji: '📖', color: '#E84A8A', soft: '#FFE4EE', btnInk: '#1B1830' },
  eng: { name: 'Lengua extranjera', short: 'Inglés', emoji: '🇬🇧', color: '#6C5CE7', soft: '#ECE9FF', btnInk: '#FFFFFF' },
  med: { name: 'Conocimiento del Medio', short: 'Medio', emoji: '🌍', color: '#159B57', soft: '#DFF7E9', btnInk: '#1B1830' },
  art: { name: 'Educación Artística', short: 'Artística', emoji: '🎨', color: '#F26B2A', soft: '#FFEADF', btnInk: '#1B1830' },
  fis: { name: 'Educación Física', short: 'Ed. Física', emoji: '🤸', color: '#18B99A', soft: '#DFF8F1', btnInk: '#1B1830' },
  val: { name: 'Valores cívicos y éticos', short: 'Valores', emoji: '🤝', color: '#B8860B', soft: '#FFF3CC', btnInk: '#1B1830' }
};
