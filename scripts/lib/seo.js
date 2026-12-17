// Contenido estático para buscadores: fichas de juego, páginas de curso y de curso × área,
// navegación del sitio y datos estructurados (JSON-LD). Lo usa scripts/build.js.
// Todo sale de los .game.js, courses.js, areas.js y los JSON de datos: no hay texto a mano por juego.
const fs = require('fs'), path = require('path');
const { ROOT } = require('./manifest');

const esc = s => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const slugify = s => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const courseSlug = c => c.slug;   // courses.js: '3-primaria', 'infantil-4-anos'…
const ageRange = c => (c.age.match(/\d+(-\d+)?/) || [''])[0];
const ageLabel = c => (c.stage === 'Infantil' ? `niños y niñas de ${c.age}` : `niños y niñas de ${c.age} (${c.name})`);
// Texto plano de un enunciado: sin tokens de imagen, sin HTML y sin espacios de sobra
const plain = s => String(s || '').replace(/\{[^}]*\}/g, ' ').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();

/** Rutas de las páginas generadas (relativas a la raíz) */
const makePaths = courses => ({
  game: (gameId, courseId) => `cursos/${courseSlug(courses[courseId])}/${gameId}.html`,
  course: c => `cursos/${courseSlug(c)}/`,
  courseArea: (c, area) => `cursos/${courseSlug(c)}/${slugify(area.name)}/`
});
// Archivo en disco de una ruta de carpeta ("cursos/3-primaria/" → ".../index.html")
const fileOf = p => (p.endsWith('/') ? p + 'index.html' : p);
// Prefijo relativo hasta la raíz desde una ruta
const prefixOf = p => '../'.repeat(fileOf(p).split('/').length - 1);

// Ficha curricular por curso: la misma fuente que la ficha modal (js/data/curriculum.js)
const { forCourse, curriculumFor, alignments, pageCopy } = require('../../js/data/curriculum.js');

/** Hasta n elementos repartidos por la lista (estable entre builds, sin azar) */
function spread(list, n) {
  if (list.length <= n) return list;
  return Array.from({ length: n }, (_, k) => list[Math.floor(k * list.length / n)]);
}

const dataCache = {};
function gameData(game) {
  if (!game.dataSource) return null;
  if (!(game.dataSource in dataCache)) {
    const f = path.join(ROOT, 'data/games', `${game.dataSource}.json`);
    dataCache[game.dataSource] = fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : null;
  }
  return dataCache[game.dataSource];
}

/**
 * Ejemplos elegidos en el .game.js (seo.cursos[curso].ejemplos), sacados de las rondas reales del curso:
 * [{ title, items[] }]. match: expresión sobre el enunciado; only: solo rondas exclusivas de ese curso;
 * answer: añade la respuesta correcta.
 */
function chosenExamples(game, courseId, groups) {
  const data = gameData(game);
  const rounds = ((data && data.rounds) || game.rounds || []).filter(r => !r.courses || r.courses.includes(courseId));
  return groups.map(g => {
    const re = g.match ? new RegExp(g.match) : null;
    // explain: el ejemplo es la explicación de la ronda (rondas sin enunciado propio o con enunciado genérico)
    const src = r => plain(g.explain ? r.explanation : r.prompt);
    const picked = rounds.filter(r => (!g.only || (r.courses && r.courses.length === 1)) && src(r) && (!re || re.test(src(r))));
    const text = r => {
      const ok = (r.options || []).find(o => o.correct);
      return src(r) + (g.answer && ok ? ` Respuesta: ${plain(ok.label)}.` : '');
    };
    return { title: g.title, items: spread([...new Set(picked.map(text))], g.n || 4) };
  }).filter(g => g.items.length);
}

/** Ejemplos reales del curso sacados de los datos del juego: { title, items[] } o null */
function examplesFor(game, courseId) {
  const data = gameData(game);
  const rounds = ((data && data.rounds) || game.rounds || []).filter(r => !r.courses || r.courses.includes(courseId));
  const uniq = list => [...new Set(list.filter(Boolean))];
  if (!rounds.length) {
    const ents = ((data && data.entities) || []).filter(e => !e.courses || e.courses.includes(courseId));
    if (ents.length && ents[0].label) return { title: 'Algunos animales que aparecen', items: [spread(uniq(ents.map(e => plain(e.label))), 10).join(', ')] };
    return null;
  }
  const r0 = rounds[0];
  if (r0.prompt) return { title: 'Ejemplos de retos', items: spread(uniq(rounds.map(r => plain(r.prompt))), 4) };
  if (r0.word) return { title: 'Algunas palabras que aparecen', items: [spread(uniq(rounds.map(r => plain(r.word))), 10).join(', ')] };
  if (r0.name && r0.bin) return { title: 'Algunos objetos que hay que clasificar', items: [spread(uniq(rounds.map(r => plain(r.name))), 10).join(', ')] };
  if (r0.title && r0.detail) return { title: 'Ejemplos de retos', items: spread(uniq(rounds.map(r => `${plain(r.title)}: ${plain(r.detail)}`)), 4) };
  if (r0.say) return { title: 'Ejemplos de retos', items: spread(uniq(rounds.map(r => plain(r.say))), 4) };
  return null;
}

// «Por dónde empezar» en las páginas de curso: 3 juegos con una tarea que se comprueba al jugar.
// La nota de voz y lectura se ha comprobado en la mecánica de cada juego (datos y motor) antes de escribirla.
const STARTERS = {
  inf5: [
    { id: 'animales', task: 'Escucha «¿Quién dice muuu?» y toca el animal que hace ese sonido.',
      note: 'Con voz: el navegador lee la pregunta y el altavoz la repite. Las respuestas son dibujos de animales con su nombre; no hace falta leer.' },
    { id: 'contar', task: 'Cuenta los dibujos y toca el número que dice cuántos hay.',
      note: 'Con voz que lee la pregunta. Hay que reconocer los números hasta el 10; en las rondas de comparar, las respuestas son palabras cortas («Flores», «Igual»).' },
    { id: 'sonidos', task: 'Escucha una palabra, como «gato», y toca la letra con la que empieza.',
      note: 'Con voz que dice la palabra, junto a su dibujo. Hay que reconocer letras, no leer palabras.' }
  ]
};

/**
 * Entidad única del sitio para el JSON-LD de todas las páginas: el WebSite (@id <SITE>#website)
 * y quien lo publica (@id <SITE>#organization). Solo datos confirmados: nombre, URL, contacto y
 * titular, los mismos del aviso legal (config de package.json). Sin sameAs, logos ni reseñas.
 */
function siteGraph(SITE, config = {}, extra = {}) {
  const ids = { website: SITE + '#website', organization: SITE + '#organization' };
  return [
    { '@type': 'WebSite', '@id': ids.website, name: 'ColeJuegos', url: SITE, inLanguage: 'es-ES', publisher: { '@id': ids.organization }, ...extra },
    {
      '@type': 'Organization', '@id': ids.organization, name: 'ColeJuegos', url: SITE,
      ...(config.contact ? { email: config.contact } : {}),
      ...(config.owner ? { founder: { '@type': 'Person', name: config.owner } } : {})
    }
  ];
}

function createSeo({ SITE, config = {}, courses, areas, games, guides = [], styles, analytics = '', ogImage = () => null }) {
  const paths = makePaths(courses);
  const courseList = Object.values(courses);
  const gameList = Object.values(games).sort((a, b) => a.title.localeCompare(b.title, 'es'));
  const gamesFor = (courseId, areaId) => gameList.filter(g => g.courses.includes(courseId) && (!areaId || g.area === areaId));
  const areasFor = courseId => [...new Set(gamesFor(courseId).map(g => g.area))];
  // una página de curso × área solo si tiene al menos 2 juegos (si no, sería casi vacía);
  // un área puede bajar el mínimo con pageMin (Programación, sección propia con pocos juegos)
  const hasAreaPage = (courseId, areaId) => gamesFor(courseId, areaId).length >= ((areas[areaId] && areas[areaId].pageMin) || 2);
  const nGames = n => `${n} ${n === 1 ? 'juego' : 'juegos'}`;
  const abs = p => SITE + (p === 'index.html' ? '' : p);

  const site = siteGraph(SITE, config);
  const WEBSITE = { '@id': SITE + '#website' }, PUBLISHER = { '@id': SITE + '#organization' };
  const ld = obj => `  <script type="application/ld+json">${JSON.stringify(obj).replace(/</g, '\\u003c')}</script>`;
  const breadcrumbLd = crumbs => ({
    '@type': 'BreadcrumbList',
    itemListElement: crumbs.map(([name, p], i) => ({ '@type': 'ListItem', position: i + 1, name, item: abs(p) }))
  });
  const breadcrumbNav = (crumbs, pre) => `
    <nav class="breadcrumbs" aria-label="Estás en">
      <ol>
        ${crumbs.map(([name, p], i) => i === crumbs.length - 1
          ? `<li><span aria-current="page">${esc(name)}</span></li>`
          : `<li><a href="${p === 'index.html' ? pre || './' : pre + p}">${esc(name)}</a></li>`).join('\n        ')}
      </ol>
    </nav>`;

  function head({ title, description, p, color }) {
    const pre = prefixOf(p), url = abs(p);
    // imagen propia de la página (scripts/og.js) o la general del sitio
    const image = ogImage(p);
    return `  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(description)}">
  <meta name="theme-color" content="${esc(color || '#FFF7EA')}">
  <link rel="canonical" href="${esc(url)}">
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="ColeJuegos">
  <meta property="og:locale" content="es_ES">
  <meta property="og:title" content="${esc(title)}">
  <meta property="og:description" content="${esc(description)}">
  <meta property="og:url" content="${esc(url)}">
  <meta property="og:image" content="${esc(image ? SITE + image : SITE + 'img/og.png')}">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta name="twitter:card" content="summary_large_image">
  <link rel="icon" href="${pre}img/favicon.svg" type="image/svg+xml">
  <link rel="apple-touch-icon" href="${pre}img/apple-touch-icon.png">
  <link rel="manifest" href="${pre}manifest.webmanifest">
${styles(pre)}${analytics ? '\n' + analytics : ''}`;
  }

  // guías docentes que enlaza la ficha de un juego en un curso
  const guidesFor = (gameId, courseId) => guides.filter(g => (g.games[gameId] || []).includes(courseId));

  /** Enlaces a todos los cursos: va en el pie de todas las páginas (rastreable sin JS) */
  function siteNav(pre) {
    const group = stage => courseList.filter(c => c.stage === stage)
      .map(c => `<li><a href="${pre}${paths.course(c)}">${esc(stage === 'Infantil' ? `Infantil ${c.name}` : c.name)}</a></li>`).join('');
    return `<nav class="site-courses" aria-label="Juegos por curso">
        <div><h2>Juegos de Infantil</h2><ul>${group('Infantil')}</ul></div>
        <div><h2>Juegos de Primaria</h2><ul>${group('Primaria')}</ul></div>
      </nav>${guides.length ? `
      <nav class="site-teachers" aria-label="Para docentes">
        <h2>Para docentes</h2>
        <ul>${guides.map(g => `<li><a href="${pre}${g.p}">${esc(g.h1)}</a></li>`).join('')}</ul>
      </nav>` : ''}
      <nav class="site-legal" aria-label="Información legal">
        <ul><li><a href="${pre}aviso-legal.html">Aviso legal</a></li><li><a href="${pre}privacidad.html">Privacidad</a></li><li><a href="${pre}cookies.html">Cookies</a></li><li><a href="${pre}sobre.html">Sobre ColeJuegos</a></li></ul>
      </nav>`;
  }

  function header(pre) {
    return `  <header class="site-header">
    <div class="container site-header__inner">
      <a class="brand" href="${pre || './'}" aria-label="ColeJuegos, ir al inicio">
        <span class="brand-mark" aria-hidden="true">🎒</span>
        <span class="brand-name">Cole<span>Juegos</span></span>
      </a>
      <nav class="nav-links" aria-label="Navegación principal">
        <a href="${pre || './'}#cursos">Cursos</a>
        <a href="${pre}contenido.html">Contenido</a>
      </nav>
    </div>
  </header>`;
  }

  function footer(pre) {
    return `  <footer class="site-footer">
    <div class="container">
      ${siteNav(pre)}
      <div class="site-footer__inner">
        <div class="footer-brand"><span aria-hidden="true">🎒</span><span>ColeJuegos</span></div>
        <p class="footer-note">
          Proyecto educativo sin ánimo de lucro. El progreso se guarda únicamente en tu navegador.
          Referencia curricular: <a href="https://educagob.educacionfpydeportes.gob.es/curriculo/curriculo-lomloe/menu-curriculos-basicos.html" target="_blank" rel="noopener noreferrer">Educagob</a>. Imágenes: <a href="https://github.com/twitter/twemoji" target="_blank" rel="noopener noreferrer">Twemoji</a> © Twitter, Inc. y colaboradores, <a href="https://creativecommons.org/licenses/by/4.0/deed.es" target="_blank" rel="noopener noreferrer">CC-BY 4.0</a>.
        </p>
        <p class="footer-note footer-disclaimer"><strong>Aviso:</strong> ColeJuegos es un proyecto independiente. No es una web ni una app oficial y no representa al Ministerio de Educación, Formación Profesional y Deportes ni a ninguna otra administración pública. Las referencias curriculares proceden de fuentes oficiales: <a href="https://educagob.educacionfpydeportes.gob.es/curriculo/curriculo-lomloe/menu-curriculos-basicos.html" target="_blank" rel="noopener noreferrer">currículo LOMLOE en Educagob</a>, <a href="https://www.boe.es/buscar/act.php?id=BOE-A-2022-1654" target="_blank" rel="noopener noreferrer">Real Decreto 95/2022 (Educación Infantil, BOE)</a> y <a href="https://www.boe.es/buscar/act.php?id=BOE-A-2022-3296" target="_blank" rel="noopener noreferrer">Real Decreto 157/2022 (Educación Primaria, BOE)</a>.</p>
      </div>
    </div>
  </footer>`;
  }

  const gameCard = (g, courseId, pre) => {
    const area = areas[g.area];
    return `<li class="seo-card" style="--c:${area.color};--soft:${area.soft}">
            <a href="${pre}${paths.game(g.id, courseId)}">
              <span class="seo-card__emoji" aria-hidden="true">${g.emoji}</span>
              <span class="seo-card__title">${esc(g.title)}</span>
              <span class="seo-card__sub">${esc(g.learn)}</span>
            </a>
          </li>`;
  };

  // ---------- ficha de juego (cursos/<curso>/<juego>.html) ----------
  function gamePage(game, courseId, scripts) {
    const course = courses[courseId], area = areas[game.area];
    const c = curriculumFor(game, course), aligned = alignments(c);
    const p = paths.game(game.id, courseId), pre = prefixOf(p);
    const cname = course.stage === 'Infantil' ? `Infantil de ${course.name}` : course.name;
    // textos de búsqueda propios del juego en este curso (seo del .game.js), si los tiene
    const copy = pageCopy(game, course);
    const title = copy ? copy.title : `${game.title} para ${cname} · Juego educativo · ColeJuegos`;
    const description = copy ? copy.description : `${game.learn} Juego gratis para ${ageLabel(course)}, sin registro ni anuncios.`;
    const h1 = copy ? copy.h1 : game.title;
    const crumbs = [['Inicio', 'index.html'], [course.stage === 'Infantil' ? `Infantil ${course.name}` : course.name, paths.course(course)]];
    if (hasAreaPage(courseId, game.area)) crumbs.push([area.name, paths.courseArea(course, area)]);
    crumbs.push([game.title, p]);
    const examples = copy && copy.ejemplos.length ? null : examplesFor(game, courseId);
    const chosen = copy && copy.ejemplos.length ? chosenExamples(game, courseId, copy.ejemplos) : [];
    const others = game.courses.filter(id => id !== courseId);
    // con textos de búsqueda, los otros cursos van como nivel anterior / siguiente
    const at = game.courses.indexOf(courseId);
    const levels = copy ? [['Nivel anterior', game.courses[at - 1]], ['Nivel siguiente', game.courses[at + 1]]].filter(([, id]) => id) : [];
    const related = gamesFor(courseId, game.area).filter(g => g.id !== game.id);
    const classroom = guidesFor(game.id, courseId);
    const moreCourse = related.length < 3 ? gamesFor(courseId).filter(g => g.area !== game.area).slice(0, 6 - related.length) : [];
    const rounds = game.roundCount || (game.rounds || []).length;
    const minutes = parseInt(game.duration, 10);
    const jsonLd = {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'LearningResource',
          name: `${game.title} (${course.name})`,
          description,
          url: abs(p),
          inLanguage: game.area === 'eng' ? ['es-ES', 'en'] : 'es-ES',
          isAccessibleForFree: true,
          learningResourceType: 'Juego educativo',
          interactivityType: 'active',
          educationalLevel: `${course.stage}: ${course.name}`,
          typicalAgeRange: ageRange(course),
          teaches: game.learn,
          about: area.name,
          ...(minutes ? { timeRequired: `PT${minutes}M` } : {}),
          ...(aligned.length ? { educationalAlignment: aligned } : {}),
          isPartOf: WEBSITE,
          publisher: PUBLISHER
        },
        breadcrumbLd(crumbs),
        ...site
      ]
    };
    const list = items => `<ul>${items.map(i => `<li>${esc(i)}</li>`).join('')}</ul>`;
    return `<!DOCTYPE html>
<html lang="es">
<head>
${head({ title, description, p, color: area.color })}
${ld(jsonLd)}
</head>
<body class="page-game">
  <a class="skip-link" href="#game-app">Saltar al juego</a>
  <main id="game-app">
    <div class="game-shell">
      <header class="game-header">
        <div class="game-heading">
          <h1${copy ? ' class="game-h1--seo"' : ''}>${esc(h1)}</h1>
          <span class="game-course">${copy ? (h1.includes(game.title) ? '' : `${esc(game.title)} · `) : `${esc(course.name)} · `}${esc(game.duration)}</span>
        </div>
      </header>${copy ? `
      <p class="game-lead">${esc(copy.lead)}</p>` : ''}
      <p class="game-loading">Cargando el juego…</p>
      <noscript><p class="game-loading">Para jugar hay que activar JavaScript en el navegador.</p></noscript>
    </div>
  </main>

  <article class="ficha container" aria-labelledby="ficha-title" style="--c:${area.color};--soft:${area.soft}">
${breadcrumbNav(crumbs, pre)}
    <h2 id="ficha-title">${copy ? `Ficha de «${esc(game.title)}» en ${esc(cname)}` : `${esc(game.title)} para ${esc(cname)}`}</h2>
    <p class="ficha-lead">${esc(game.subtitle)}. ${esc(game.learn)}</p>
    <dl class="ficha-facts">
      <div><dt>Curso</dt><dd>${esc(cname)}</dd></div>
      <div><dt>Edad</dt><dd>${esc(course.age)}</dd></div>
      <div><dt>Área</dt><dd>${esc(area.name)}</dd></div>
      <div><dt>Duración</dt><dd>${esc(game.duration)}${rounds ? ` · ${rounds} ${rounds === 1 ? 'reto' : 'retos'}` : ''}</dd></div>
    </dl>

    <section>
      <h3>Cómo se juega</h3>
      <ol>${game.instructions.map(i => `<li>${esc(i)}</li>`).join('')}</ol>
    </section>
${examples ? `
    <section>
      <h3>${esc(examples.title)} en ${esc(cname)}</h3>
      ${list(examples.items)}
    </section>
` : ''}${chosen.length ? `
    <section>
      <h3>Ejemplos de retos en ${esc(cname)}</h3>
${chosen.map(g => `      <h4>${esc(g.title)}</h4>
      ${list(g.items)}`).join('\n')}
    </section>
` : ''}${copy && copy.enCasa.length ? `
    <section>
      <h3>En casa y en el aula</h3>
      ${list(copy.enCasa)}
    </section>
` : ''}
    <section>
      <h3>${c.complementary ? 'Referencias del currículo LOMLOE' : 'Qué se practica según el currículo LOMLOE'}</h3>
      <p>${esc(c.etapa)} · ${esc(c.ciclo)} · ${esc(c.area)}.</p>
${c.nota || area.note ? `      <p class="ficha-note">${esc(c.nota || area.note)}</p>
` : ''}${c.competencias.length ? `      <h4>Competencias específicas</h4>
      <ul>${c.competencias.map(k => `<li><strong>${esc(k.code)}.</strong> ${esc(k.text)}</li>`).join('')}</ul>
` : ''}${c.criterios.length ? `      <h4>Criterios de evaluación</h4>
      ${list(c.criterios)}
` : ''}${c.saberes && c.saberes.length ? `      <h4>Saberes básicos</h4>
      ${list(c.saberes)}
` : ''}${c.clave && c.clave.length ? `      <p><strong>Competencias clave:</strong> ${c.clave.map(esc).join(', ')}.</p>
` : ''}${c.source ? `      <p class="ficha-source">Fuente: <a href="${esc(c.source)}" target="_blank" rel="noopener noreferrer">currículo LOMLOE en Educagob</a>. ColeJuegos no es oficial ni representa a ninguna administración pública.</p>
` : ''}    </section>
${classroom.length ? `
    <section class="ficha-classroom">
      <h3>Actividad para el aula</h3>
${classroom.map(g => `      <p><a href="${pre}${g.p}">${esc(g.h1)}</a>: ${esc(g.description)}</p>`).join('\n')}
    </section>
` : ''}${levels.length ? `
    <nav class="ficha-levels" aria-label="${esc(game.title)} en otros cursos">
      <ul class="ficha-pills">${levels.map(([label, id]) => `<li><a href="${pre}${paths.game(game.id, id)}">${label}: ${esc(courses[id].name)}</a></li>`).join('')}</ul>
    </nav>
` : ''}${others.length && !copy ? `
    <section>
      <h3>${esc(game.title)} en otros cursos</h3>
      <ul class="ficha-pills">${others.map(id => `<li><a href="${pre}${paths.game(game.id, id)}">${esc(courses[id].name)}</a></li>`).join('')}</ul>
    </section>
` : ''}${related.length ? `
    <section>
      <h3>Más juegos de ${esc(area.name)} para ${esc(cname)}</h3>
      <ul class="seo-cards">
          ${related.map(g => gameCard(g, courseId, pre)).join('\n          ')}
      </ul>
    </section>
` : ''}${moreCourse.length ? `
    <section>
      <h3>Otros juegos para ${esc(cname)}</h3>
      <ul class="seo-cards">
          ${moreCourse.map(g => gameCard(g, courseId, pre)).join('\n          ')}
      </ul>
    </section>
` : ''}  </article>

${footer(pre)}

${scripts.map(s => `  <script src="${pre}${s}" defer></script>`).join('\n')}

  <script defer>
    document.addEventListener('DOMContentLoaded', () => {
      GameRegistry.startGame('${game.id}', '${courseId}');
    });
  </script>
</body>
</html>
`;
  }

  // ---------- página de curso y de curso × área ----------
  function listingPage({ p, title, description, h1, lead, crumbs, sections, aside, color, intro = () => '' }) {
    const pre = prefixOf(p);
    const itemList = sections.flatMap(s => s.games.map(g => [g, s.courseId]));
    const jsonLd = {
      '@context': 'https://schema.org',
      '@graph': [
        { '@type': 'CollectionPage', name: h1, description, url: abs(p), inLanguage: 'es-ES', isPartOf: WEBSITE },
        { '@type': 'ItemList', itemListElement: itemList.map(([g, cid], i) => ({ '@type': 'ListItem', position: i + 1, name: g.title, url: abs(paths.game(g.id, cid)) })) },
        breadcrumbLd(crumbs),
        ...site
      ]
    };
    return `<!DOCTYPE html>
<html lang="es">
<head>
${head({ title, description, p, color })}
${ld(jsonLd)}
</head>
<body class="page-listing">
  <a class="skip-link" href="#main">Saltar al contenido</a>
${header(pre)}

  <main id="main" class="container listing">
${breadcrumbNav(crumbs, pre)}
    <h1>${esc(h1)}</h1>
    <p class="listing-lead">${lead}</p>
${intro(pre)}${sections.map(s => `
    <section class="listing-section" style="--c:${s.area.color};--soft:${s.area.soft}">
      <h2>${s.href ? `<a href="${pre}${s.href}">` : ''}<span aria-hidden="true">${s.area.emoji}</span> ${esc(s.heading)}${s.href ? '</a>' : ''}</h2>
      <ul class="seo-cards">
          ${s.games.map(g => gameCard(g, s.courseId, pre)).join('\n          ')}
      </ul>
    </section>`).join('\n')}
${aside(pre)}
  </main>

${footer(pre)}
</body>
</html>
`;
  }

  function startHere(course, pre) {
    const list = STARTERS[course.id];
    if (!list) return '';
    list.forEach(s => { if (!games[s.id] || !games[s.id].courses.includes(course.id)) throw new Error(`STARTERS: ${s.id} no está en ${course.id}`); });
    return `
    <section class="listing-section listing-start">
      <h2>Por dónde empezar</h2>
      <p>Tres juegos para la primera partida. Cada uno tiene una tarea que se ve enseguida si sale bien.</p>
      <ol class="start-list">
        ${list.map(s => { const g = games[s.id]; return `<li><a href="${pre}${paths.game(g.id, course.id)}"><span aria-hidden="true">${g.emoji}</span> ${esc(g.title)}</a>: ${esc(s.task)} <span class="start-note">${esc(s.note)}</span></li>`; }).join('\n        ')}
      </ol>
    </section>
`;
  }

  function coursePage(course) {
    const p = paths.course(course), label = course.stage === 'Infantil' ? `Infantil ${course.name}` : course.name;
    const games = gamesFor(course.id), areaIds = areasFor(course.id);
    const areaNames = areaIds.map(a => areas[a].name.toLowerCase());
    const join = l => (l.length > 1 ? `${l.slice(0, -1).join(', ')} y ${l[l.length - 1]}` : l[0]);
    const h1 = `Juegos educativos para ${course.stage === 'Infantil' ? `Infantil de ${course.name}` : course.name}`;
    const description = `${games.length} juegos educativos online y gratis para ${ageLabel(course)}: ${join(areaNames)}. Basados en el currículo LOMLOE, sin registro ni anuncios.`;
    return listingPage({
      p, h1, description, color: course.color,
      title: `${h1} · Juegos gratis online · ColeJuegos`,
      lead: `${games.length} juegos cortos para ${esc(ageLabel(course))}, de ${esc(course.stage)}${course.stage === 'Infantil' ? '' : ` (${esc(course.cycle)})`}. ${esc(course.tagline)}: cada juego trabaja una parte del currículo LOMLOE de ${esc(join(areaNames))}. Se juega en el navegador, sin registro ni anuncios. <a href="${prefixOf(p)}juegos.html?curso=${course.id}">Abrir la ludoteca de ${esc(label)}</a> para ver tus estrellas.`,
      crumbs: [['Inicio', 'index.html'], [label, p]],
      intro: pre => startHere(course, pre),
      sections: areaIds.map(a => ({
        area: areas[a], courseId: course.id, heading: areas[a].name,
        href: hasAreaPage(course.id, a) ? paths.courseArea(course, areas[a]) : null,
        games: gamesFor(course.id, a)
      })),
      aside: pre => `
    <section class="listing-section">
      <h2>Otros cursos</h2>
      <ul class="ficha-pills">${courseList.filter(c => c.id !== course.id).map(c => `<li><a href="${pre}${paths.course(c)}">${esc(c.stage === 'Infantil' ? `Infantil ${c.name}` : c.name)}</a></li>`).join('')}</ul>
    </section>`
    });
  }

  // Aclaración del área en su página (solo las que no son áreas del currículo, con nota en areas.js),
  // con el enlace a Educagob del área oficial que corresponde a la etapa del curso.
  const AREA_SOURCES = {
    Infantil: ['Descubrimiento y exploración del entorno', 'https://educagob.educacionfpydeportes.gob.es/curriculo/curriculo-lomloe/menu-curriculos-basicos/ed-infantil/areas/descubrimiento/criterios-evaluacion-segundo-ciclo.html'],
    Primaria: ['Matemáticas', 'https://educagob.educacionfpydeportes.gob.es/curriculo/curriculo-lomloe/menu-curriculos-basicos/ed-primaria/areas/matematicas.html']
  };
  function areaNote(area, course) {
    if (!area.note) return '';
    const [name, url] = AREA_SOURCES[course.stage] || AREA_SOURCES.Primaria;
    return ` ${esc(area.note)} En ${esc(course.stage)} corresponde al <a href="${esc(url)}" target="_blank" rel="noopener noreferrer">área de ${esc(name)} del currículo LOMLOE en Educagob</a>.`;
  }

  function courseAreaPage(course, areaId) {
    const area = areas[areaId], p = paths.courseArea(course, area);
    const label = course.stage === 'Infantil' ? `Infantil ${course.name}` : course.name;
    const games = gamesFor(course.id, areaId);
    const h1 = `Juegos de ${area.name} para ${course.stage === 'Infantil' ? `Infantil de ${course.name}` : course.name}`;
    const learn = games.map(g => g.title.toLowerCase());
    const sameArea = courseList.filter(c => c.id !== course.id && hasAreaPage(c.id, areaId));
    // juegos con textos de búsqueda: enlace con ancla descriptiva antes del listado
    const featured = games.map(g => [g, pageCopy(g, course)]).filter(([, c]) => c && c.anchor);
    return listingPage({
      p, h1, color: area.color,
      title: `${h1} · ColeJuegos`,
      description: area.note
        ? `${nGames(games.length)} de ${area.name} para ${ageLabel(course)}: ${learn.slice(0, 5).join(', ')}. Pensamiento computacional del currículo LOMLOE, gratis y online.`
        : `${games.length} juegos de ${area.name} para ${ageLabel(course)}: ${learn.slice(0, 5).join(', ')}. Gratis, online y basados en el currículo LOMLOE.`,
      lead: `${nGames(games.length)} de ${esc(area.name)} ${games.length === 1 ? 'pensado' : 'pensados'} para ${esc(ageLabel(course))}. ${games.length === 1 ? 'El juego trae' : 'Cada uno trae'} su ficha con las referencias del currículo LOMLOE que practica.${areaNote(area, course)}${featured.map(([g, c]) => ` Para empezar: <a href="${prefixOf(p)}${paths.game(g.id, course.id)}">${esc(c.anchor)}</a>.`).join('')}`,
      crumbs: [['Inicio', 'index.html'], [label, paths.course(course)], [area.name, p]],
      sections: [{ area, courseId: course.id, heading: `${area.name} en ${label}`, games }],
      aside: pre => `
    <section class="listing-section">
      <h2>Más juegos para ${esc(label)}</h2>
      <p><a href="${pre}${paths.course(course)}">Todos los juegos de ${esc(label)}</a></p>
${sameArea.length ? `      <h2>${esc(area.name)} en otros cursos</h2>
      <ul class="ficha-pills">${sameArea.map(c => `<li><a href="${pre}${paths.courseArea(c, area)}">${esc(c.stage === 'Infantil' ? `Infantil ${c.name}` : c.name)}</a></li>`).join('')}</ul>
` : ''}    </section>`
    });
  }

  /** Todas las páginas de listado: [{ p, html }] */
  function listingPages() {
    const out = [];
    for (const course of courseList) {
      if (!gamesFor(course.id).length) continue;
      out.push({ p: paths.course(course), html: coursePage(course) });
      for (const a of areasFor(course.id)) if (hasAreaPage(course.id, a)) out.push({ p: paths.courseArea(course, areas[a]), html: courseAreaPage(course, a) });
    }
    return out;
  }

  /** Página de texto (aviso legal, privacidad…) con la cabecera y el pie del sitio */
  function textPage({ p, title, description, h1, body, type }) {
    const pre = prefixOf(p);
    // la página «Sobre» declara su tipo (AboutPage) y la entidad del sitio
    const jsonLd = type ? `\n${ld({ '@context': 'https://schema.org', '@graph': [{ '@type': type, name: h1, description, url: abs(p), inLanguage: 'es-ES', isPartOf: WEBSITE, about: PUBLISHER }, ...site] })}` : '';
    return `<!DOCTYPE html>
<html lang="es">
<head>
${head({ title, description, p })}${jsonLd}
</head>
<body class="page-listing">
  <a class="skip-link" href="#main">Saltar al contenido</a>
${header(pre)}

  <main id="main" class="container listing legal">
    <h1>${esc(h1)}</h1>
${body}
  </main>

${footer(pre)}
</body>
</html>
`;
  }

  /** Guía docente (guias/<slug>.html): actividad para el aula, estática, imprimible y con su estado de revisión */
  function guidePage(guide, reviewNotice) {
    const { p, h1, title, description } = guide, pre = prefixOf(p);
    const link = (gameId, courseId, text) => {
      if (!games[gameId] || !games[gameId].courses.includes(courseId)) throw new Error(`guía ${p}: ${gameId} no está en ${courseId}`);
      return `<a href="${pre}${paths.game(gameId, courseId)}">${esc(text)}</a>`;
    };
    const review = reviewNotice(guide.review);
    const crumbs = [['Inicio', 'index.html'], [h1, p]];
    const jsonLd = {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'LearningResource', name: h1, description, url: abs(p), inLanguage: 'es-ES',
          isAccessibleForFree: true, learningResourceType: 'Actividad para el aula',
          educationalLevel: guide.level, audience: { '@type': 'EducationalAudience', educationalRole: 'teacher' },
          ...(guide.minutes ? { timeRequired: `PT${guide.minutes}M` } : {}),
          isPartOf: WEBSITE, publisher: PUBLISHER
        },
        breadcrumbLd(crumbs),
        ...site
      ]
    };
    return `<!DOCTYPE html>
<html lang="es">
<head>
${head({ title, description, p })}
${ld(jsonLd)}
</head>
<body class="page-listing page-guide">
  <a class="skip-link" href="#main">Saltar al contenido</a>
${header(pre)}

  <main id="main" class="container listing legal guide">
${breadcrumbNav(crumbs, pre)}
    <p class="guide-kicker">Para docentes · Actividad para el aula</p>
    <h1>${esc(h1)}</h1>
    <p class="${review.cls}" role="note">${review.text}</p>
${guide.body(link, pre)}
  </main>

${footer(pre)}
</body>
</html>
`;
  }

  return { gamePage, listingPages, textPage, guidePage, siteNav, paths, fileOf };
}

module.exports = { createSeo, siteGraph, forCourse, slugify, courseSlug, plain, examplesFor };
