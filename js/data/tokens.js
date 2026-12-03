/* ==========================================================================
   ColeJuegos · Tokens de datos JSON -> HTML
   Los JSON de juegos son datos puros; estos tokens se resuelven al cargarlos:
     {img:categoria/id}  {shape:tipo:#color}  {swatch:#color:Etiqueta}
     {mix:#a:#b}         {pizza:total:tomadas}   {clock:hora:minutos}
   Para añadir un token nuevo: añádelo a DATA_TOKENS y a la expresión regular.
   ========================================================================== */

const DATA_TOKENS = {
  img: (path) => `<img class="emoji-img" src="${appUrl(`data/resources/${path}.png`)}" alt="" loading="lazy">`,
  shape: (kind, color) => shapeSVG(kind, color),
  swatch: (color, label) => swatch(color, label),
  mix: (a, b) => mixHTML(a, b),
  pizza: (total, shaded) => pizzaHTML(Number(total), Number(shaded)),
  clock: (hours, minutes) => clockHTML(Number(hours), Number(minutes))
};

const TOKEN_PATTERN = new RegExp(`\\{(${Object.keys(DATA_TOKENS).join('|')}):([^{}]*)\\}`, 'g');

/**
 * Resuelve tokens en cualquier valor (cadena, array u objeto) sin mutarlo.
 * @param {*} value
 * @returns {*} copia con los tokens convertidos en HTML
 */
function resolveTokens(value) {
  if (typeof value === 'string') {
    return value.replace(TOKEN_PATTERN, (match, name, args) => DATA_TOKENS[name](...args.split(':')));
  }
  if (Array.isArray(value)) return value.map(resolveTokens);
  if (value && typeof value === 'object') {
    const out = {};
    for (const key of Object.keys(value)) out[key] = resolveTokens(value[key]);
    return out;
  }
  return value;
}
