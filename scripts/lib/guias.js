/**
 * Guías docentes (guias/<slug>.html): actividades breves para el aula que usan los juegos.
 * Las genera scripts/build.js con seo.guidePage (HTML estático, sin JavaScript, imprimible).
 *
 * review: estado de la revisión docente, lo único que hay que cambiar cuando llegue.
 *   { status: 'pendiente' }                              → «Propuesta pendiente de revisión docente»
 *   { status: 'revisada', fecha: '15 de enero de 2027' } → «Revisada por una docente de Primaria el …»
 * Sin nombres de alumnos ni de centros sin permiso, ni pilotajes, citas o resultados inventados.
 */
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const SABERES_2C = 'https://educagob.educacionfpydeportes.gob.es/curriculo/curriculo-lomloe/menu-curriculos-basicos/ed-primaria/areas/matematicas/criterios-evaluacion-segundo-ciclo.html';

/** Texto visible del estado de revisión (depende solo de guide.review). */
function reviewNotice(review) {
  if (review && review.status === 'revisada') {
    if (!review.fecha) throw new Error('guías: una guía revisada necesita review.fecha');
    return { cls: 'guide-review guide-review--ok', text: `Revisada por una docente de Primaria el ${esc(review.fecha)}.` };
  }
  return {
    cls: 'guide-review guide-review--pendiente',
    text: '<strong>Propuesta pendiente de revisión docente.</strong> La ha preparado ColeJuegos y todavía no la ha revisado ninguna docente en activo; adáptala a tu grupo.'
  };
}

const GUIDES = [
  {
    p: 'guias/tablas-3-4-primaria.html',
    review: { status: 'pendiente' },
    h1: 'Actividad para el aula: repasar las tablas en 3º y 4º de Primaria',
    title: 'Actividad para el aula: repasar las tablas en 3º y 4º de Primaria | ColeJuegos',
    description: 'Actividad breve para el aula, de unos 15 minutos, para repasar las tablas de multiplicar en 3º y 4º de Primaria: objetivo, material, dinámica, apoyo y reflexión final.',
    level: ['Educación Primaria: 3º de Primaria', 'Educación Primaria: 4º de Primaria'],
    minutes: 15,
    // fichas de juego que enlazan a la guía («Actividad para el aula»)
    games: { tablas: ['p3', 'p4'] },
    body: (link, pre) => `
    <h2>1. Objetivo</h2>
    <p>Al terminar, cada alumno o alumna resuelve productos de las tablas que se trabajan en su curso y <strong>explica cómo ha obtenido al menos uno de ellos</strong> con una suma repetida, una cuadrícula o un producto que ya conoce.</p>

    <aside class="guide-key">
      <h2>Memorizar no sustituye a construir las tablas</h2>
      <p>Esta actividad sirve para repasar productos que el grupo ya ha construido en clase. No sustituye ese trabajo: el currículo básico estatal sitúa en el segundo ciclo la «Construcción de las tablas de multiplicar apoyándose en número de veces, suma repetida o disposición en cuadrículas» (saberes básicos de Matemáticas, A. Sentido numérico, 3. Sentido de las operaciones; <a href="${SABERES_2C}" target="_blank" rel="noopener noreferrer">segundo ciclo en Educagob</a>). Por eso la actividad termina pidiendo que se explique cómo se obtiene un producto, no solo cuánto vale.</p>
    </aside>

    <h2>2. Nivel</h2>
    <ul>
      <li><strong>3º de Primaria:</strong> tablas del 2, 3, 4 y 6, el factor que falta, divisiones sencillas, dobles y triples.</li>
      <li><strong>4º de Primaria:</strong> tablas del 6 al 9, el factor que falta, divisiones, dobles y triples.</li>
    </ul>
    <p>Es lo que practica el juego en cada curso. Conviene que el grupo haya construido antes esas tablas en clase.</p>

    <h2>3. Material y tiempo orientativo</h2>
    <ul>
      <li>Un dispositivo con navegador (tableta u ordenador) por alumno o alumna. No hace falta registrarse ni instalar nada; las estrellas se guardan solo en ese navegador.</li>
      <li>Papel cuadriculado, lápiz y colores.</li>
      <li>Unos 15 minutos: 3 de presentación, 4 de partida, 5 de comprobación en papel y 3 de reflexión.</li>
    </ul>

    <h2>4. Dinámica individual</h2>
    <ol>
      <li><strong>Presentación (3 min).</strong> Escribe en la pizarra <em>6 × 4</em> y pide dos formas de obtenerlo. Por ejemplo: «4 veces 6: 6 + 6 + 6 + 6 = 24», una cuadrícula de 4 filas y 6 columnas en la que se cuentan 24 cuadros, o «el doble de 3 × 4 = 12 es 24».</li>
      <li><strong>Partida (4 min).</strong> Cada alumno o alumna abre la ficha de su curso y juega una partida de 6 retos. Antes de tocar una opción, dice o escribe su respuesta. Si se equivoca, puede intentarlo otra vez, y al terminar cada reto el juego muestra una explicación.</li>
      <li><strong>Comprobación en papel (5 min).</strong> Anota en el cuaderno el reto que más le ha costado y lo comprueba de otra forma: dibuja la cuadrícula, escribe la suma repetida o parte de un producto conocido (por ejemplo, 9 × 6 = 10 × 6 − 6 = 60 − 6 = 54).</li>
      <li><strong>Reflexión (3 min).</strong> Ver el punto 7.</li>
    </ol>

    <h2>5. Juegos para la actividad</h2>
    <ul>
      <li>${link('tablas', 'p3', 'Tablas de multiplicar para 3º de Primaria')}</li>
      <li>${link('tablas', 'p4', 'Tablas de multiplicar para 4º de Primaria')}</li>
    </ul>
    <p>Cada ficha explica cómo se juega, muestra ejemplos de retos y recoge las referencias del currículo que practica.</p>

    <h2>6. Adaptación para el alumnado que necesita apoyo</h2>
    <ul>
      <li>Empezar por un nivel anterior: en 4º, la ficha de 3º; en 3º, ${link('tablas', 'p2', 'la de 2º de Primaria')} (tablas del 2, 3, 4, 5 y 10).</li>
      <li>Tener delante su propia tabla, construida en clase, o una cuadrícula para contar por filas antes de responder.</li>
      <li>Partir de productos conocidos: 7 × 6 es 5 × 6 más 2 × 6, es decir, 30 + 12 = 42.</li>
      <li>Escuchar la pregunta en voz alta (el juego puede leerla) y jugar en pareja con un compañero o compañera que lee y comprueba.</li>
      <li>Reducir la comprobación en papel a un solo producto.</li>
    </ul>

    <h2>7. Reflexión final</h2>
    <p>Pide a cada alumno o alumna que elija un producto de la partida y responda por escrito o en voz alta: <strong>«Explica cómo has obtenido el producto».</strong></p>
    <ul>
      <li>¿Qué producto has sabido enseguida? ¿Cuál has tenido que calcular?</li>
      <li>¿Cómo lo has calculado: con una suma repetida, una cuadrícula, un doble o un producto conocido?</li>
      <li>Ejemplo de respuesta: «8 × 7: sé que 8 × 5 = 40 y 8 × 2 = 16, y 40 + 16 = 56».</li>
    </ul>

    <p class="guide-print-note">Para imprimir la actividad, usa la opción «Imprimir» del navegador: la página se ajusta al papel sin la cabecera ni el pie.</p>
    <p>¿Has visto un error o tienes una propuesta? Escríbenos desde la página <a href="${pre}sobre.html">Sobre ColeJuegos</a>.</p>`
  }
];

module.exports = { GUIDES, reviewNotice, SABERES_2C };
