/* ==========================================================================
   ColeJuegos · Catálogo público de contenido para familias
   ========================================================================== */

(function () {
  const COURSE_INDEX = new Map(COURSES.map((course, index) => [course.id, index]));

  function escape(value) {
    return Cole.escapeHTML(value);
  }

  function joinList(items) {
    if (items.length <= 1) return items.join('');
    if (items.length === 2) return `${items[0]} y ${items[1]}`;
    return `${items.slice(0, -1).join(', ')} y ${items[items.length - 1]}`;
  }

  function courseLabel(courses) {
    const allInfantil = courses.every(id => COURSE_BY_ID[id].stage === 'Infantil');
    if (allInfantil) {
      if (courses.length === 3) return '3, 4 y 5 años';
      const ages = courses.map(id => COURSE_BY_ID[id].age.replace(' años', ''));
      return `${joinList(ages)} años`;
    }
    if (courses.length === 6) return '1º a 6º de Primaria';
    return `${joinList(courses.map(id => COURSE_BY_ID[id].short))} de Primaria`;
  }

  function stageOf(game) {
    return game.courses.some(id => COURSE_BY_ID[id].stage === 'Infantil')
      ? 'Infantil'
      : 'Primaria';
  }

  function sortedGames() {
    return GAMES.slice().sort((a, b) => {
      const aIndex = Math.min(...a.courses.map(id => COURSE_INDEX.get(id)));
      const bIndex = Math.min(...b.courses.map(id => COURSE_INDEX.get(id)));
      return aIndex - bIndex || a.level - b.level || a.title.localeCompare(b.title, 'es');
    });
  }

  function areaPill(area) {
    return `<span class="game-area-pill"><span aria-hidden="true">${area.emoji}</span> ${escape(area.short)}</span>`;
  }

  function levelDots(level) {
    return [1, 2, 3]
      .map(value => `<span class="level-dot ${value <= level ? 'is-on' : ''}"></span>`)
      .join('');
  }

  function availableCard(game, index) {
    const area = AREAS[game.area];
    const titleLang = game.area === 'eng' ? ' lang="en"' : '';
    return `
      <article class="catalog-card" style="--c:${area.color};--soft:${area.soft};--btn-ink:${area.btnInk || '#FFFFFF'};--i:${index}">
        <div class="catalog-card__art">
          <span class="catalog-card__pattern" aria-hidden="true"></span>
          <span class="catalog-card__emoji" aria-hidden="true">${game.emoji}</span>
          ${areaPill(area)}
        </div>
        <div class="catalog-card__body">
          <div class="catalog-card__top">
            <h4${titleLang}>${escape(game.title)}</h4>
            <span class="level" aria-label="Nivel ${game.level} de 3">${levelDots(game.level)}</span>
          </div>
          <p class="catalog-card__sub">${escape(game.subtitle)}</p>
          <p class="catalog-learn"><strong>Qué trabaja:</strong> ${escape(game.learn)}</p>
          <div class="catalog-courses">
            <span class="catalog-course-pill"><span aria-hidden="true">🎓</span> ${courseLabel(game.courses)}</span>
          </div>
          <div class="catalog-meta">
            <span>⏱ ${escape(game.duration)}</span>
            <span>🎯 ${game.roundCount || game.rounds.length} ${(game.roundCount || game.rounds.length) === 1 ? 'reto' : 'retos'}</span>
          </div>
          <div class="catalog-actions">
            <a class="btn btn-play" href="juego.html?id=${encodeURIComponent(game.id)}&curso=${encodeURIComponent(game.courses[0])}" aria-label="Jugar a ${escape(game.title)}">
              Jugar <span aria-hidden="true">▶</span>
            </a>
            <button class="btn btn-icon" type="button" data-open-curriculum="${game.id}" aria-label="Ver ficha curricular de ${escape(game.title)}" title="Qué se aprende">ⓘ</button>
          </div>
        </div>
      </article>`;
  }

  function upcomingCard(game, index) {
    const area = AREAS[game.area];
    const titleLang = game.area === 'eng' ? ' lang="en"' : '';
    return `
      <article class="upcoming-card" style="--c:${area.color};--soft:${area.soft};--i:${index}">
        <div class="upcoming-card__top">
          <span class="upcoming-card__emoji" aria-hidden="true">${game.emoji}</span>
          <span class="status-pill">${escape(game.status)}</span>
        </div>
        <span class="upcoming-card__area"><span aria-hidden="true">${area.emoji}</span> ${escape(area.short)}</span>
        <h3${titleLang}>${escape(game.title)}</h3>
        <p class="upcoming-card__sub">${escape(game.subtitle)}</p>
        <p class="catalog-learn"><strong>Qué trabajará:</strong> ${escape(game.learn)}</p>
        <div class="upcoming-card__foot">
          <span class="catalog-course-pill"><span aria-hidden="true">🎓</span> ${courseLabel(game.courses)}</span>
          <span class="catalog-meta catalog-meta--plain">⏱ ${escape(game.duration)}</span>
        </div>
      </article>`;
  }

  function renderAvailable() {
    const target = document.getElementById('available-catalog');
    if (!target) return;

    const groups = { Infantil: [], Primaria: [] };
    sortedGames().forEach(game => groups[stageOf(game)].push(game));

    target.innerHTML = ['Infantil', 'Primaria'].map(stage => {
      const games = groups[stage];
      if (!games.length) return '';
      const ages = stage === 'Infantil' ? '3 a 5 años' : '1º a 6º de Primaria';
      const headingId = `catalog-${stage.toLowerCase()}`;
      return `
        <section class="catalog-group" aria-labelledby="${headingId}">
          <div class="catalog-group__head">
            <h3 id="${headingId}">${stage}</h3>
            <span>${ages} · ${games.length} juegos</span>
          </div>
          <div class="catalog-grid">
            ${games.map(availableCard).join('')}
          </div>
        </section>`;
    }).join('');
  }

  function renderCoverage() {
    const target = document.getElementById('course-coverage');
    if (!target) return;

    target.innerHTML = COURSES.map(course => {
      const games = Cole.gamesForCourse(course.id);
      const areas = [...new Set(games.map(game => game.area))].map(id => AREAS[id].short);
      const areasText = areas.length > 2
        ? `${areas.slice(0, 2).join(', ')} +${areas.length - 2}`
        : areas.join(', ');
      return `
        <a class="coverage-card" href="juegos.html?curso=${course.id}" style="--c:${course.color};--soft:${course.soft}">
          <span class="coverage-card__top">
            <span class="coverage-card__emoji" aria-hidden="true">${course.emoji}</span>
            <span class="coverage-card__stage">${escape(course.stage)}</span>
          </span>
          <strong>${escape(course.name)}</strong>
          <span class="coverage-card__meta">${games.length} juegos · ${escape(course.age)}</span>
          <span class="coverage-card__areas">${escape(areasText)}</span>
          <span class="coverage-card__link">Ver ludoteca <span aria-hidden="true">→</span></span>
        </a>`;
    }).join('');
  }

  function renderUpcoming() {
    const target = document.getElementById('upcoming-grid');
    if (!target) return;
    target.innerHTML = UPCOMING_GAMES.map(upcomingCard).join('');
  }

  function renderStats() {
    const areas = new Set(GAMES.map(game => game.area));
    const values = {
      games: GAMES.length,
      courses: COURSES.length,
      areas: areas.size,
      upcoming: UPCOMING_GAMES.length
    };
    Object.entries(values).forEach(([key, value]) => {
      document.querySelectorAll(`[data-stat="${key}"]`).forEach(el => {
        el.textContent = value;
      });
    });
  }

  function init() {
    renderStats();
    renderAvailable();
    renderCoverage();
    renderUpcoming();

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

    /* Las tarjetas se generan después del arranque de core.js. */
    document.addEventListener('click', event => {
      const button = event.target.closest('[data-open-curriculum]');
      if (!button) return;
      Cole.openCurriculum(button.dataset.openCurriculum);
    });
  }

  document.addEventListener('DOMContentLoaded', init);
})();
