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

/**
 * Genera un reloj analógico SVG (esfera con números, aguja corta de horas y larga de minutos).
 * La etiqueta accesible no revela la hora (es lo que el niño debe averiguar).
 * @param {number} hours - Hora (1-12)
 * @param {number} minutes - Minutos (0-59)
 * @returns {string} Markup SVG
 */
function clockHTML(hours, minutes) {
  const hourAngle = ((hours % 12) + minutes / 60) * 30;
  const minuteAngle = minutes * 6;
  const point = (angle, radius) => {
    const rad = (angle - 90) * Math.PI / 180;
    return [50 + radius * Math.cos(rad), 50 + radius * Math.sin(rad)];
  };
  const ticks = Array.from({ length: 60 }, (_, i) => {
    const major = i % 5 === 0;
    const [x1, y1] = point(i * 6, major ? 41 : 44);
    const [x2, y2] = point(i * 6, 46);
    return `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="#28243D" stroke-width="${major ? 1.4 : .6}" stroke-linecap="round"/>`;
  }).join('');
  const numbers = Array.from({ length: 12 }, (_, i) => {
    const [x, y] = point((i + 1) * 30, 34);
    return `<text x="${x.toFixed(1)}" y="${(y + 3.2).toFixed(1)}" text-anchor="middle" font-size="9" font-weight="800" fill="#28243D">${i + 1}</text>`;
  }).join('');
  const [hx, hy] = point(hourAngle, 22);
  const [mx, my] = point(minuteAngle, 33);
  return `<svg class="clock-svg" viewBox="0 0 100 100" role="img" aria-label="Reloj con agujas">
    <circle cx="50" cy="50" r="48" fill="#FFFDF8" stroke="#28243D" stroke-width="2.5"/>${ticks}${numbers}
    <line x1="50" y1="50" x2="${hx.toFixed(1)}" y2="${hy.toFixed(1)}" stroke="#28243D" stroke-width="3.6" stroke-linecap="round"/>
    <line x1="50" y1="50" x2="${mx.toFixed(1)}" y2="${my.toFixed(1)}" stroke="#E84A8A" stroke-width="2" stroke-linecap="round"/>
    <circle cx="50" cy="50" r="2.6" fill="#28243D"/>
  </svg>`;
}
