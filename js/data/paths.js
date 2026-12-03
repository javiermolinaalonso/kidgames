/* ==========================================================================
   ColeJuegos · Rutas de la aplicación
   Resuelve rutas relativas a la raíz del proyecto, sin importar desde qué
   página se cargue (index.html, juego.html, games/p1/mercado.html...).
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
