// Páginas legales (aviso legal, privacidad, cookies) y el fragmento de estadísticas sin cookies.
// Los datos del titular salen de "config" en package.json: owner, contact, goatcounter, analyticsHost.
// Si cambia lo que la web guarda o envía (localStorage, servicios externos), actualiza estas páginas.

const esc = s => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

const UPDATED = '17 de diciembre de 2026';

/** Claves que la web guarda en el navegador (localStorage). Mantener al día con js/. */
const STORAGE = [
  ['colejuegos.progress.v1', 'Estrellas, mejor puntuación, número de partidas y fecha de la última partida de cada juego.'],
  ['colejuegos.sound.v1', 'Si has activado o silenciado el sonido y la voz.'],
  ['colejuegos-2048-…', 'Récord del juego 2048 en cada curso.']
];

/**
 * Estadísticas de visitas sin cookies con GoatCounter: un píxel con la página, el título y la
 * página de procedencia. No guarda ni lee nada en el dispositivo. Solo cuenta en el dominio
 * público (no en local ni en los tests) y no cuenta si el navegador pide no ser rastreado
 * (Do Not Track o Global Privacy Control). window.cjTrack(ruta, título, esEvento) sirve también
 * para eventos (p. ej. juego completado).
 */
function analyticsSnippet(config) {
  if (!config.goatcounter || !config.analyticsHost) return '';
  const endpoint = `https://${config.goatcounter}.goatcounter.com/count`;
  return `  <script>
    /* Estadísticas sin cookies (GoatCounter). Más información en privacidad.html */
    (function () {
      var off = location.hostname !== '${config.analyticsHost}' || navigator.doNotTrack === '1' || navigator.globalPrivacyControl === true;
      window.cjTrack = function (path, title, isEvent) {
        if (off) return;
        var q = 'p=' + encodeURIComponent(path) + '&t=' + encodeURIComponent(title || document.title) +
          (isEvent ? '&e=true' : '&r=' + encodeURIComponent(document.referrer)) + '&rnd=' + Math.random().toString(36).slice(2);
        new Image().src = '${endpoint}?' + q;
      };
      window.cjTrack(location.pathname + location.search);
    })();
  </script>`;
}

/** Páginas legales: [{ p, title, description, h1, body }] (body en HTML) */
function legalPages(config, SITE) {
  const owner = esc(config.owner), mail = esc(config.contact);
  const mailto = `<a href="mailto:${mail}">${mail}</a>`;
  const site = `<a href="${esc(SITE)}">${esc(SITE.replace(/^https?:\/\//, '').replace(/\/$/, ''))}</a>`;
  const updated = `<p class="legal-updated">Última actualización: ${UPDATED}.</p>`;

  const avisoLegal = `
    ${updated}
    <h2>Titular del sitio web</h2>
    <p>En cumplimiento del artículo 10 de la Ley 34/2002, de 11 de julio, de servicios de la sociedad de la información y de comercio electrónico (LSSI-CE), se informa de que el sitio web ${site} (en adelante, «ColeJuegos») es un proyecto personal, educativo y sin ánimo de lucro cuyo titular es:</p>
    <ul>
      <li><strong>Titular:</strong> ${owner}</li>
      <li><strong>Correo electrónico de contacto:</strong> ${mailto}</li>
    </ul>
    <p>ColeJuegos es gratuito, no tiene publicidad, no vende productos ni servicios y no requiere registro.</p>

    <h2>Objeto y condiciones de uso</h2>
    <p>ColeJuegos ofrece juegos educativos cortos para alumnado de Educación Infantil y Primaria, organizados por curso y área. Su uso implica la aceptación de este aviso legal. Te pedimos que lo uses de forma adecuada y conforme a la ley, y que no intentes dañar, sobrecargar o alterar el sitio.</p>
    <p>Recomendamos que los niños y niñas usen la web acompañados de una persona adulta, que puede ajustar el sonido y la duración de las partidas.</p>

    <h2>Contenido educativo</h2>
    <p>Las fichas curriculares de cada juego toman como referencia el currículo LOMLOE publicado por el Ministerio de Educación, Formación Profesional y Deportes en <a href="https://educagob.educacionfpydeportes.gob.es/curriculo/curriculo-lomloe/menu-curriculos-basicos.html" target="_blank" rel="noopener noreferrer">Educagob</a>. ColeJuegos adapta ese currículo a una experiencia de juego: es un recurso complementario y no sustituye la programación didáctica del centro ni el criterio del profesorado.</p>
    <p><strong>ColeJuegos no es una web ni una app oficial.</strong> Es un proyecto independiente y sin ánimo de lucro: no está vinculado al Ministerio de Educación, Formación Profesional y Deportes ni a ninguna consejería u otra administración pública, y no las representa. Las fuentes oficiales del currículo son <a href="https://educagob.educacionfpydeportes.gob.es/curriculo/curriculo-lomloe/menu-curriculos-basicos.html" target="_blank" rel="noopener noreferrer">Educagob</a>, el <a href="https://www.boe.es/buscar/act.php?id=BOE-A-2022-1654" target="_blank" rel="noopener noreferrer">Real Decreto 95/2022, de enseñanzas mínimas de la Educación Infantil (BOE)</a> y el <a href="https://www.boe.es/buscar/act.php?id=BOE-A-2022-3296" target="_blank" rel="noopener noreferrer">Real Decreto 157/2022, de enseñanzas mínimas de la Educación Primaria (BOE)</a>; ante cualquier duda, prevalece siempre el texto oficial.</p>
    <p>Cuidamos que el contenido sea correcto y adecuado a cada edad. Si encuentras un error, escríbenos a ${mailto} y lo corregiremos.</p>

    <h2>Propiedad intelectual</h2>
    <p>El diseño, el código y los textos de ColeJuegos pertenecen a su titular, salvo que se indique otra cosa. Puedes usar la web libremente en casa y en el aula, y enlazarla desde cualquier sitio.</p>
    <p>Las imágenes de emojis proceden de <a href="https://github.com/twitter/twemoji" target="_blank" rel="noopener noreferrer">Twemoji</a>, © Twitter, Inc. y colaboradores, bajo licencia <a href="https://creativecommons.org/licenses/by/4.0/deed.es" target="_blank" rel="noopener noreferrer">CC-BY 4.0</a>.</p>

    <h2>Responsabilidad y enlaces</h2>
    <p>Trabajamos para que la web esté disponible y funcione bien, pero no podemos garantizar que no haya interrupciones o errores. Los enlaces a sitios de terceros (por ejemplo, Educagob) se ofrecen como referencia: no controlamos su contenido ni sus políticas.</p>

    <h2>Privacidad y cookies</h2>
    <p>ColeJuegos no usa cookies y no pide datos personales. Lo explicamos en la <a href="privacidad.html">política de privacidad</a> y en la <a href="cookies.html">política de cookies</a>.</p>

    <h2>Legislación aplicable</h2>
    <p>Este aviso legal se rige por la legislación española.</p>`;

  const privacidad = `
    ${updated}
    <p><strong>En resumen:</strong> ColeJuegos no pide registro, no tiene formularios, no usa cookies y no recoge datos que identifiquen a nadie, tampoco a los niños y niñas que juegan. El progreso de los juegos se guarda solo en tu dispositivo. Contamos las visitas de forma anónima y agregada, sin cookies.</p>

    <h2>Responsable</h2>
    <ul>
      <li><strong>Responsable:</strong> ${owner}</li>
      <li><strong>Contacto:</strong> ${mailto}</li>
    </ul>

    <h2>Qué información se trata y para qué</h2>
    <h3>1. Progreso de los juegos (solo en tu dispositivo)</h3>
    <p>Para que puedas ver tus estrellas y récords, la web guarda en el almacenamiento local de tu navegador (localStorage) la información que se detalla en la <a href="cookies.html">política de cookies</a>. Esa información <strong>no sale de tu dispositivo</strong>: no se envía a ningún servidor y nadie más puede verla. Puedes borrarla cuando quieras borrando los datos del sitio en tu navegador.</p>

    <h3>2. Estadísticas de visitas (anónimas y sin cookies)</h3>
    <p>Para saber qué juegos y cursos se usan más y así mejorar la web, contamos las visitas con <a href="https://www.goatcounter.com/" target="_blank" rel="noopener noreferrer">GoatCounter</a>, un servicio de estadísticas respetuoso con la privacidad. Al abrir una página se envía la dirección de la página, su título, la página desde la que llegas (si la hay) y, cuando terminas un juego, un aviso de «juego completado». GoatCounter recibe también los datos técnicos que envía cualquier navegador al cargar un recurso, como la dirección IP y el tipo de navegador, y los usa solo para calcular estadísticas agregadas (navegador, sistema operativo y país).</p>
    <p>No usa cookies ni guarda nada en tu dispositivo, y según su <a href="https://www.goatcounter.com/help/privacy" target="_blank" rel="noopener noreferrer">política de privacidad</a> no almacena direcciones IP ni identificadores que permitan seguirte entre sitios. Nosotros solo vemos cifras totales. Si tu navegador tiene activada la opción «No rastrear» (Do Not Track) o Global Privacy Control, no se cuenta tu visita.</p>
    <p><strong>Base legal:</strong> interés legítimo en conocer de forma agregada el uso de la web para mejorarla (artículo 6.1.f del Reglamento General de Protección de Datos, RGPD).</p>

    <h3>3. Alojamiento de la web</h3>
    <p>La web está alojada en GitHub Pages (GitHub, Inc., Estados Unidos). Como cualquier servidor, GitHub puede registrar la dirección IP de quien visita la web por motivos de seguridad y funcionamiento. GitHub trata estos datos según su <a href="https://docs.github.com/es/site-policy/privacy-policies/github-general-privacy-statement" target="_blank" rel="noopener noreferrer">declaración de privacidad</a>, que describe las garantías que aplica a las transferencias internacionales de datos.</p>
    <p><strong>Base legal:</strong> interés legítimo en servir la web de forma segura (artículo 6.1.f RGPD).</p>

    <h3>4. Voz de los juegos</h3>
    <p>Algunos juegos leen en voz alta las instrucciones con la síntesis de voz de tu navegador. Según el navegador y la voz elegida, el fabricante del navegador puede usar un servicio en línea para generar el audio: en ese caso recibe el texto del juego que se lee, nunca datos que tú hayas escrito. Puedes desactivar la voz con el botón «Sonido».</p>

    <h2 id="app-android">App de ColeJuegos para Android</h2>
    <p>La app para Android lleva los juegos dentro y funciona sin conexión. <strong>No recoge ni envía datos</strong>: no tiene estadísticas de visitas, ni publicidad, ni cuentas, ni servicios de terceros. El progreso se guarda solo en el dispositivo y se borra al borrar los datos de la app o desinstalarla. La voz usa el motor de texto a voz del propio dispositivo; según el motor que tengas configurado, su fabricante puede usar un servicio en línea y recibir solo el texto del juego que se lee. Los enlaces a otros sitios (por ejemplo, Educagob) no se abren dentro de la app: tras una pregunta para personas adultas, se abren en el navegador.</p>
    <p><strong>Permisos:</strong> la app solo declara el permiso de acceso a Internet, que incluye por defecto el entorno con el que está hecha; la app no lo usa para enviar datos. No pide acceso a la cámara, el micrófono, la ubicación, los contactos ni los archivos.</p>
    <p><strong>Google Play:</strong> la app se descarga y se actualiza a través de Google Play, que trata los datos de tu cuenta de Google según su propia <a href="https://policies.google.com/privacy?hl=es" target="_blank" rel="noopener noreferrer">política de privacidad</a>. Si en tu dispositivo has aceptado compartir datos de uso y diagnóstico con Google, Google Play puede ofrecernos estadísticas agregadas y anónimas (número de instalaciones, versión de Android, cierres inesperados) que no identifican a nadie. No compartimos ningún dato con terceros.</p>

    <h2>Menores de edad</h2>
    <p>ColeJuegos está pensado para niños y niñas, y por eso está diseñado para no necesitar ningún dato personal: no hay cuentas, ni chat, ni formularios, ni publicidad. Si escribes a nuestro correo, te pedimos que lo haga una persona adulta.</p>

    <h2>Correo electrónico</h2>
    <p>Si nos escribes a ${mailto}, usaremos tu dirección y tu mensaje solo para responderte, y no los conservaremos más tiempo del necesario para atender tu consulta. Base legal: tu consentimiento al escribirnos (artículo 6.1.a RGPD).</p>

    <h2>Tus derechos</h2>
    <p>Puedes ejercer tus derechos de acceso, rectificación, supresión, oposición, limitación del tratamiento y portabilidad escribiendo a ${mailto}. Ten en cuenta que, como no guardamos datos que te identifiquen, es posible que no podamos asociar ninguna información a tu persona (artículo 11 RGPD).</p>
    <p>Si crees que no hemos tratado bien tus datos, puedes presentar una reclamación ante la <a href="https://www.aepd.es/" target="_blank" rel="noopener noreferrer">Agencia Española de Protección de Datos</a>.</p>

    <h2>Cambios</h2>
    <p>Si cambiamos lo que la web guarda o envía, actualizaremos esta página y su fecha.</p>`;

  const cookies = `
    ${updated}
    <h2>ColeJuegos no usa cookies</h2>
    <p>Esta web no instala cookies propias ni de terceros: ni de publicidad, ni de redes sociales, ni de análisis. Por eso no te mostramos ningún aviso para aceptarlas.</p>

    <h2>Almacenamiento local del navegador</h2>
    <p>Para guardar tu progreso, la web usa el almacenamiento local de tu navegador (localStorage). Es información que solo se guarda en tu dispositivo, no se envía a ningún servidor y solo sirve para que la web funcione como esperas. Por ser necesaria para el servicio que pides (jugar y guardar tus estrellas y preferencias), está exenta del deber de consentimiento según el artículo 22.2 de la LSSI-CE.</p>
    <table class="legal-table">
      <thead><tr><th scope="col">Nombre</th><th scope="col">Para qué sirve</th><th scope="col">Duración</th></tr></thead>
      <tbody>
        ${STORAGE.map(([k, v]) => `<tr><td><code>${esc(k)}</code></td><td>${esc(v)}</td><td>Hasta que la borres</td></tr>`).join('\n        ')}
      </tbody>
    </table>

    <h2>Estadísticas sin cookies</h2>
    <p>Contamos las visitas de forma anónima con GoatCounter, que no usa cookies y no guarda ni lee nada en tu dispositivo. Tienes los detalles en la <a href="privacidad.html">política de privacidad</a>.</p>

    <h2>Cómo borrar los datos guardados</h2>
    <p>Puedes borrar el progreso guardado desde la configuración de tu navegador, en el apartado de datos de sitios o privacidad, eliminando los datos de colejuegos.es. Si lo haces, se perderán las estrellas y los récords.</p>

    <h2>Contacto</h2>
    <p>Si tienes cualquier duda, escríbenos a ${mailto}.</p>`;

  return [
    { p: 'aviso-legal.html', h1: 'Aviso legal', title: 'Aviso legal · ColeJuegos', description: `Aviso legal de ColeJuegos: titular, contacto, condiciones de uso y propiedad intelectual de esta web de juegos educativos gratuitos.`, body: avisoLegal },
    { p: 'privacidad.html', h1: 'Política de privacidad', title: 'Política de privacidad · ColeJuegos', description: 'ColeJuegos no pide registro ni usa cookies: el progreso se guarda solo en tu dispositivo y las visitas se cuentan de forma anónima.', body: privacidad },
    { p: 'cookies.html', h1: 'Política de cookies', title: 'Política de cookies · ColeJuegos', description: 'ColeJuegos no usa cookies. Qué guarda en tu navegador para recordar tu progreso y cómo borrarlo.', body: cookies }
  ];
}

/**
 * Fecha de la última revisión real del contenido (juegos, fichas y textos), no la del build.
 * Cámbiala a mano cuando revises el contenido.
 */
const REVIEWED = '11 de diciembre de 2026';

/** Página «Sobre ColeJuegos»: qué es, cómo se eligen los juegos, contacto y datos. Mismo formato que legalPages. */
function aboutPage(config, SITE) {
  const owner = esc(config.owner), mail = esc(config.contact);
  const mailto = `<a href="mailto:${mail}">${mail}</a>`;
  const educagob = '<a href="https://educagob.educacionfpydeportes.gob.es/curriculo/curriculo-lomloe/menu-curriculos-basicos.html" target="_blank" rel="noopener noreferrer">Educagob</a>';
  const body = `
    <p class="legal-updated">Última revisión del contenido: ${REVIEWED}.</p>
    <h2>Qué es ColeJuegos</h2>
    <p>ColeJuegos es una colección de juegos educativos cortos y gratuitos para Educación Infantil (3, 4 y 5 años) y Primaria (de 1º a 6º) en España, organizados por curso y área. No hay registro, publicidad ni compras.</p>
    <p>Está pensado para que niños y niñas practiquen acompañados de una persona adulta, en casa o en el aula, y para que familias y profesorado encuentren rápido un juego para cada curso. Es un proyecto personal, educativo y sin ánimo de lucro.</p>

    <h2>Cómo se eligen y revisan los juegos</h2>
    <p>Cada juego practica una destreza concreta de uno o varios cursos. Su ficha, en la página del juego, indica la etapa, el ciclo y el área, y las competencias específicas, criterios de evaluación y saberes básicos que practica, tomados del currículo básico estatal LOMLOE que publica el Ministerio en ${educagob}, con un enlace a la fuente. Si un juego practica contenidos que el currículo no sitúa en el ciclo de ese curso, la ficha lo indica como práctica complementaria.</p>
    <p>Las fichas son referencias para orientar a familias y docentes: el Ministerio no ha revisado ColeJuegos ni lo respalda. Cada comunidad autónoma completa el currículo estatal con el suyo, y los juegos no sustituyen la programación del centro ni el criterio del profesorado.</p>
    <p>Antes de publicar un juego o un cambio se comprueban de forma automática sus datos y que cada juego se pueda jugar completo en cada curso. Los textos, las respuestas y las fichas se revisan a mano.</p>

    <h2>Para docentes</h2>
    <p>Además de los juegos, hay una <a href="guias/tablas-3-4-primaria.html">actividad para el aula para repasar las tablas en 3º y 4º de Primaria</a>, con objetivo, material, dinámica, apoyo y reflexión final.</p>

    <h2>Si encuentras un error</h2>
    <p>Si ves una respuesta equivocada, una palabra mal escrita o una referencia del currículo que no corresponde, escríbenos a ${mailto} indicando el juego y el curso, y lo corregiremos. Te pedimos que escriba una persona adulta.</p>

    <h2>Qué se guarda y qué servicios reciben peticiones</h2>
    <ul>
      <li><strong>En tu dispositivo:</strong> las estrellas, récords y la preferencia de sonido se guardan en el almacenamiento local del navegador (localStorage). No se envían a ningún servidor. No usamos cookies.</li>
      <li><strong>Estadísticas sin cookies:</strong> al abrir una página y al terminar un juego se envía un aviso a GoatCounter para contar visitas de forma agregada. No se cuenta si el navegador pide no ser rastreado (Do Not Track o Global Privacy Control).</li>
      <li><strong>Alojamiento:</strong> la web y todos sus archivos (código, imágenes y datos de los juegos) se sirven desde GitHub Pages. Aparte del aviso de estadísticas, no cargamos fuentes, librerías ni imágenes de otros servidores.</li>
      <li><strong>Voz:</strong> la lectura en voz alta usa la síntesis de voz de tu navegador, que según el navegador puede usar un servicio en línea de su fabricante.</li>
    </ul>
    <p>Los detalles están en la <a href="privacidad.html">política de privacidad</a> y en la <a href="cookies.html">política de cookies</a>.</p>

    <h2>Responsable</h2>
    <ul>
      <li><strong>Titular:</strong> ${owner}</li>
      <li><strong>Contacto:</strong> ${mailto}</li>
    </ul>
    <p>Más información en el <a href="aviso-legal.html">aviso legal</a>. Las imágenes de emojis son de Twemoji (© Twitter, Inc. y colaboradores, licencia CC-BY 4.0); esa licencia cubre solo esas imágenes.</p>`;
  return {
    p: 'sobre.html', h1: 'Sobre ColeJuegos', title: 'Sobre ColeJuegos: quién lo hace y cómo se eligen los juegos',
    description: 'Qué es ColeJuegos, cómo se eligen y revisan sus juegos con el currículo LOMLOE como referencia, cómo avisar de un error y qué datos se guardan.',
    body
  };
}

module.exports = { analyticsSnippet, legalPages, aboutPage, STORAGE, REVIEWED };
