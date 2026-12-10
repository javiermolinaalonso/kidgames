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

    /* Ficha curricular de cada tarjeta */
    document.addEventListener('click', event => {
      const button = event.target.closest('[data-open-curriculum]');
      if (!button) return;
      Cole.openCurriculum(button.dataset.openCurriculum);
    });
  }

  document.addEventListener('DOMContentLoaded', init);
})();
