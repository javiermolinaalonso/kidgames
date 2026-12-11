// Contenido estático de la portada (index.html) y del catálogo (contenido.html): tarjetas de curso,
// juegos por área, catálogo de juegos y cobertura por curso. Antes lo pintaba JavaScript en el
// navegador; ahora sale en el HTML para que los buscadores lo lean y sigan los enlaces.
// Lo usa scripts/build.js, que lo inserta entre marcas <!-- build:<nombre> --> … <!-- /build:<nombre> -->.
const esc = s => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const joinList = items => (items.length <= 1 ? items.join('') : `${items.slice(0, -1).join(', ')} y ${items[items.length - 1]}`);

function createCatalog({ courses, areas, games, upcoming = [], paths }) {
  const courseList = Object.values(courses);
  const courseIndex = new Map(courseList.map((c, i) => [c.id, i]));
  // mismo orden que GameRegistry.forCourse: nivel y luego título
  const byLevel = (a, b) => a.level - b.level || a.title.localeCompare(b.title, 'es');
  const gamesFor = courseId => Object.values(games).filter(g => g.courses.includes(courseId)).sort(byLevel);
  const label = c => (c.stage === 'Infantil' ? `Infantil ${c.name}` : c.name);
  const firstCourse = g => g.courses.slice().sort((a, b) => courseIndex.get(a) - courseIndex.get(b))[0];
  const titleLang = g => (g.area === 'eng' ? ' lang="en"' : '');

  function courseLabel(ids) {
    if (ids.every(id => courses[id].stage === 'Infantil')) {
      return ids.length === 3 ? '3, 4 y 5 años' : `${joinList(ids.map(id => courses[id].age.replace(' años', '')))} años`;
    }
    if (ids.length === 6 && ids.every(id => courses[id].stage === 'Primaria')) return '1º a 6º de Primaria';
    if (ids.length === courseList.length) return 'Infantil 3 años a 6º de Primaria';
    return joinList(ids.map(id => courses[id].short));
  }

  // ---------- portada: tarjetas de curso, todas visibles en el HTML con un encabezado por etapa.
  // Sin JavaScript se ven los dos grupos; js/app.js (initHome) oculta los encabezados y la etapa no elegida.
  const STAGE_HEADINGS = { Infantil: ['🧸', 'Educación Infantil · 3 a 5 años'], Primaria: ['🚀', 'Educación Primaria · 1º a 6º'] };
  function homeCourses() {
    let lastStage = null;
    return courseList.map(course => {
      const heading = course.stage === lastStage ? '' : `
          <h3 class="course-stage" data-stage-heading="${esc(course.stage)}"><span aria-hidden="true">${(STAGE_HEADINGS[course.stage] || [''])[0]}</span> ${esc((STAGE_HEADINGS[course.stage] || [, course.stage])[1])}</h3>`;
      lastStage = course.stage;
      const list = gamesFor(course.id);
      const areaEmojis = [...new Set(list.map(g => g.area))].slice(0, 4).map(a => areas[a].emoji).join(' ');
      return `${heading}
          <a class="course-card" href="${paths.course(course)}" data-stage="${esc(course.stage)}" style="--c:${course.color};--soft:${course.soft}">
            <span class="course-card__top">
              <span class="course-emoji" aria-hidden="true">${course.emoji}</span>
              <span class="course-stars" data-course-stars="${course.id}" aria-label="0 estrellas conseguidas">★ 0</span>
            </span>
            <span class="course-name">${esc(course.name)}</span>
            <span class="course-meta">${esc(course.stage)}${course.stage === 'Infantil' ? '' : ` · ${esc(course.cycle)}`}</span>
            <span class="course-tagline">${esc(course.tagline)}</span>
            <span class="course-footer">
              <span class="course-areas" aria-hidden="true">${areaEmojis}</span>
              <span class="course-count">${list.length} juegos <span aria-hidden="true">→</span></span>
            </span>
          </a>`;
    }).join('') + '\n        ';
  }

  // ---------- portada: todos los juegos agrupados por área, con enlace a su ficha
  function homeAreas() {
    const ids = Object.keys(areas).filter(a => Object.values(games).some(g => g.area === a));
    return ids.map(a => {
      const area = areas[a];
      const list = Object.values(games).filter(g => g.area === a).sort((x, y) => x.title.localeCompare(y.title, 'es'));
      return `
          <section class="area-block" style="--c:${area.color};--soft:${area.soft}">
            <h3><span aria-hidden="true">${area.emoji}</span> ${esc(area.name)}</h3>
            <ul class="area-games">
              ${list.map(g => `<li><a href="${paths.game(g.id, firstCourse(g))}"><span aria-hidden="true">${g.emoji}</span> <span${titleLang(g)}>${esc(g.title)}</span></a> <span class="area-games__courses">${esc(courseLabel(g.courses))}</span></li>`).join('\n              ')}
            </ul>
          </section>`;
    }).join('') + '\n        ';
  }

  // ---------- catálogo: juegos disponibles por etapa
  const stageOf = g => (g.courses.some(id => courses[id].stage === 'Infantil') ? 'Infantil' : 'Primaria');
  const sorted = () => Object.values(games).sort((a, b) =>
    courseIndex.get(firstCourse(a)) - courseIndex.get(firstCourse(b)) || byLevel(a, b));
  const levelDots = level => [1, 2, 3].map(v => `<span class="level-dot ${v <= level ? 'is-on' : ''}"></span>`).join('');

  function availableCard(game, index) {
    const area = areas[game.area];
    const rounds = game.roundCount || (game.rounds || []).length;
    const ordered = game.courses.slice().sort((a, b) => courseIndex.get(a) - courseIndex.get(b));
    return `
          <article class="catalog-card" style="--c:${area.color};--soft:${area.soft};--btn-ink:${area.btnInk || '#FFFFFF'};--i:${index}">
            <div class="catalog-card__art">
              <span class="catalog-card__pattern" aria-hidden="true"></span>
              <span class="catalog-card__emoji" aria-hidden="true">${game.emoji}</span>
              <span class="game-area-pill"><span aria-hidden="true">${area.emoji}</span> ${esc(area.short)}</span>
            </div>
            <div class="catalog-card__body">
              <div class="catalog-card__top">
                <h4${titleLang(game)}>${esc(game.title)}</h4>
                <span class="level" aria-label="Nivel ${game.level} de 3">${levelDots(game.level)}</span>
              </div>
              <p class="catalog-card__sub">${esc(game.subtitle)}</p>
              <p class="catalog-learn"><strong>Qué trabaja:</strong> ${esc(game.learn)}</p>
              <div class="catalog-courses">
                <span class="catalog-course-pill"><span aria-hidden="true">🎓</span> ${esc(courseLabel(game.courses))}</span>
              </div>
              <ul class="catalog-course-links" aria-label="${esc(game.title)} por curso">
                ${ordered.map(id => `<li><a href="${paths.game(game.id, id)}">${esc(courses[id].short)}</a></li>`).join('')}
              </ul>
              <div class="catalog-meta">
                <span>⏱ ${esc(game.duration)}</span>
                <span>🎯 ${rounds} ${rounds === 1 ? 'reto' : 'retos'}</span>
              </div>
              <div class="catalog-actions">
                <a class="btn btn-play" href="${paths.game(game.id, ordered[0])}" aria-label="Jugar a ${esc(game.title)}">
                  Jugar <span aria-hidden="true">▶</span>
                </a>
                <button class="btn btn-icon" type="button" data-open-curriculum="${game.id}" aria-label="Ver ficha curricular de ${esc(game.title)}" title="Qué se aprende">ⓘ</button>
              </div>
            </div>
          </article>`;
  }

  function catalogAvailable() {
    const groups = { Infantil: [], Primaria: [] };
    sorted().forEach(g => groups[stageOf(g)].push(g));
    return ['Infantil', 'Primaria'].filter(s => groups[s].length).map(stage => `
        <section class="catalog-group" aria-labelledby="catalog-${stage.toLowerCase()}">
          <div class="catalog-group__head">
            <h3 id="catalog-${stage.toLowerCase()}">${stage}</h3>
            <span>${stage === 'Infantil' ? '3 a 5 años' : '1º a 6º de Primaria'} · ${groups[stage].length} juegos</span>
          </div>
          <div class="catalog-grid">${groups[stage].map(availableCard).join('')}
          </div>
        </section>`).join('') + '\n        ';
  }

  function catalogCoverage() {
    return courseList.map(course => {
      const list = gamesFor(course.id);
      const names = [...new Set(list.map(g => g.area))].map(a => areas[a].short);
      const areasText = names.length > 2 ? `${names.slice(0, 2).join(', ')} +${names.length - 2}` : names.join(', ');
      return `
          <a class="coverage-card" href="${paths.course(course)}" style="--c:${course.color};--soft:${course.soft}">
            <span class="coverage-card__top">
              <span class="coverage-card__emoji" aria-hidden="true">${course.emoji}</span>
              <span class="coverage-card__stage">${esc(course.stage)}</span>
            </span>
            <strong>${esc(course.name)}</strong>
            <span class="coverage-card__meta">${list.length} juegos · ${esc(course.age)}</span>
            <span class="coverage-card__areas">${esc(areasText)}</span>
            <span class="coverage-card__link">Ver juegos de ${esc(label(course))} <span aria-hidden="true">→</span></span>
          </a>`;
    }).join('') + '\n        ';
  }

  // sección «Juegos en preparación» y su cifra: solo si hay propuestas
  function catalogUpcomingStat() {
    return upcoming.length ? `<div class="catalog-stat">
              <dt>En preparación</dt>
              <dd data-stat="upcoming">${upcoming.length}</dd>
            </div>` : '';
  }

  function catalogUpcoming() {
    if (!upcoming.length) return '';
    return `
    <section class="catalog-section" id="proximos">
      <div class="container">
        <div class="section-head">
          <div>
            <span class="eyebrow">Hoja de ruta</span>
            <h2>Juegos en preparación</h2>
            <p>
              Estas son las ideas que estamos diseñando para ampliar la ludoteca.
              Todavía no se pueden jugar, no tienen fecha cerrada y pueden cambiar.
            </p>
          </div>
          <span class="catalog-count catalog-count--soft"><strong data-stat="upcoming">${upcoming.length}</strong> propuestas</span>
        </div>
        <div class="upcoming-grid" id="upcoming-grid">${upcomingCards()}</div>
      </div>
    </section>
    `;
  }

  function upcomingCards() {
    return upcoming.map((game, index) => {
      const area = areas[game.area];
      return `
          <article class="upcoming-card" style="--c:${area.color};--soft:${area.soft};--i:${index}">
            <div class="upcoming-card__top">
              <span class="upcoming-card__emoji" aria-hidden="true">${game.emoji}</span>
              <span class="status-pill">${esc(game.status)}</span>
            </div>
            <span class="upcoming-card__area"><span aria-hidden="true">${area.emoji}</span> ${esc(area.short)}</span>
            <h3${titleLang(game)}>${esc(game.title)}</h3>
            <p class="upcoming-card__sub">${esc(game.subtitle)}</p>
            <p class="catalog-learn"><strong>Qué trabajará:</strong> ${esc(game.learn)}</p>
            <div class="upcoming-card__foot">
              <span class="catalog-course-pill"><span aria-hidden="true">🎓</span> ${esc(courseLabel(game.courses))}</span>
              <span class="catalog-meta catalog-meta--plain">⏱ ${esc(game.duration)}</span>
            </div>
          </article>`;
    }).join('') + '\n        ';
  }

  const stats = {
    games: Object.keys(games).length,
    courses: courseList.length,
    areas: new Set(Object.values(games).map(g => g.area)).size,
    upcoming: upcoming.length
  };

  return { homeCourses, homeAreas, catalogAvailable, catalogCoverage, catalogUpcoming, catalogUpcomingStat, stats };
}

module.exports = { createCatalog };
