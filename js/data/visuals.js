/* ==========================================================================
   ColeJuegos · Visuales (SVG/HTML) para rondas
   Generadores de SVG y HTML para ilustraciones en juegos
   ========================================================================== */

/**
 * Genera un SVG de forma geométrica.
 * @param {string} kind - Tipo de forma: circle, square, triangle, star
 * @param {string} color - Color de relleno en formato hexadecimal
 * @returns {string} Markup SVG
 */
function shapeSVG(kind, color) {
  const shapes = {
    circle: `<circle cx="50" cy="50" r="38" fill="${color}"/>`,
    square: `<rect x="14" y="14" width="72" height="72" rx="8" fill="${color}"/>`,
    triangle: `<polygon points="50,12 92,86 8,86" fill="${color}"/>`,
    star: `<polygon points="50,8 61,38 93,38 67,57 77,88 50,69 23,88 33,57 7,38 39,38" fill="${color}"/>`
  };
  return `<svg class="shape-svg" viewBox="0 0 100 100" aria-hidden="true">${shapes[kind]}</svg>`;
}

/**
 * Genera un SVG de pizza dividida en porciones para representar fracciones.
 * @param {number} total - Número total de porciones
 * @param {number} shaded - Número de porciones coloreadas/tomadas
 * @returns {string} Markup HTML con el SVG
 */
function pizzaHTML(total, shaded) {
  const cx = 50, cy = 50, r = 47;
  let slices = '';
  for (let i = 0; i < total; i++) {
    const a0 = ((i * 360) / total - 90) * Math.PI / 180;
    const a1 = (((i + 1) * 360) / total - 90) * Math.PI / 180;
    const x0 = cx + r * Math.cos(a0), y0 = cy + r * Math.sin(a0);
    const x1 = cx + r * Math.cos(a1), y1 = cy + r * Math.sin(a1);
    const large = 360 / total > 180 ? 1 : 0;
    const d = `M${cx} ${cy} L${x0.toFixed(2)} ${y0.toFixed(2)} A${r} ${r} 0 ${large} 1 ${x1.toFixed(2)} ${y1.toFixed(2)} Z`;
    const fill = i < shaded ? '#F2A03D' : '#FFE8C2';
    slices += `<path d="${d}" fill="${fill}" stroke="#FFFDF8" stroke-width="2.5"/>`;
    if (i < shaded) {
      const am = ((i + 0.5) * 360 / total - 90) * Math.PI / 180;
      const px = cx + r * 0.58 * Math.cos(am), py = cy + r * 0.58 * Math.sin(am);
      slices += `<circle cx="${px.toFixed(2)}" cy="${py.toFixed(2)}" r="4.2" fill="#D94F3D"/>`;
    }
  }
  return `<div class="pizza-wrap"><svg class="pizza-svg" viewBox="0 0 100 100" role="img" aria-label="${shaded} de ${total} porciones marcadas">${slices}</svg></div>`;
}

/**
 * Genera HTML para mostrar mezcla de dos colores.
 * @param {string} a - Primer color en hexadecimal
 * @param {string} b - Segundo color en hexadecimal
 * @returns {string} Markup HTML
 */
function mixHTML(a, b) {
  return `<div class="mix-visual" aria-hidden="true">
    <span class="mix-dot" style="background:${a}"></span>
    <span class="mix-sign">+</span>
    <span class="mix-dot" style="background:${b}"></span>
    <span class="mix-sign">=</span>
    <span class="mix-mystery">?</span>
  </div>`;
}

/**
 * Genera HTML para muestra de color con etiqueta.
 * @param {string} color - Color en hexadecimal
 * @param {string} label - Etiqueta del color
 * @returns {string} Markup HTML
 */
function swatch(color, label) {
  return `<span class="swatch" style="background:${color}" aria-hidden="true"></span><span>${label}</span>`;
}
