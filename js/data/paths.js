/* ==========================================================================
   ColeJuegos · Rutas de la aplicación
   Resuelve rutas relativas a la raíz del proyecto, sin importar desde qué
   página se cargue (index.html, juego.html, cursos/1-primaria/mercado.html...).
   ========================================================================== */

const APP_ROOT = window.APP_ROOT ||
  (document.currentScript && document.currentScript.src
    ? new URL('../../', document.currentScript.src).href
    : new URL('/', document.baseURI).href);

/**
 * Convierte una ruta del proyecto ("data/games/x.json" o "/data/games/x.json")
 * en una URL absoluta basada en la raíz de la aplicación.
 * @param {string} path
 * @returns {string}
 */
function appUrl(path) {
  return APP_ROOT + String(path).replace(/^\/+/, '');
}

/**
 * URL de la página de un curso (cursos/3-primaria/): lista sus juegos por área.
 */
function courseUrl(courseId) {
  const course = typeof COURSE_BY_ID !== 'undefined' && COURSE_BY_ID[courseId];
  return course ? appUrl(`cursos/${course.slug}/`) : appUrl('');
}

/**
 * URL de la página de un juego en un curso (cursos/3-primaria/mandalas.html): la ficha
 * estática que indexan los buscadores. La carpeta es el slug del curso (courses.js).
 */
function gameUrl(gameId, courseId) {
  const course = typeof COURSE_BY_ID !== 'undefined' && COURSE_BY_ID[courseId];
  if (!course) return appUrl(`juego.html?id=${encodeURIComponent(gameId)}&curso=${encodeURIComponent(courseId)}`);
  return appUrl(`cursos/${course.slug}/${gameId}.html`);
}
