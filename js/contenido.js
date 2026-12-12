/* ==========================================================================
   ColeJuegos · Catálogo público de contenido para familias
   ========================================================================== */

(function () {
  /* El catálogo, la cobertura por curso y las cifras vienen en el HTML (scripts/lib/catalog.js). */

  function init() {
    const printDate = document.querySelector('[data-print-date]');
    if (printDate) {
      printDate.textContent = new Date().toLocaleDateString('es-ES', {
        day: 'numeric',
        month: 'long',
        year: 'numeric'
      });
    }

    document.querySelectorAll('[data-print]').forEach(button => {
      button.addEventListener('click', () => window.print());
    });

    /* La ficha curricular de cada tarjeta (ⓘ) la abre core.js: carga el .game.js del juego al pulsarla. */
  }

  document.addEventListener('DOMContentLoaded', init);
})();
