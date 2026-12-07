/* ==========================================================================
   ColeJuegos · Portada y ludoteca
   ========================================================================== */

(function () {
  function param(name) {
    return new URLSearchParams(window.location.search).get(name);
  }

  function goToGame(gameId, courseId) {
    window.location.href = `juego.html?id=${encodeURIComponent(gameId)}&curso=${encodeURIComponent(courseId)}`;
  }

  /* ================= PORTADA ================= */
  function initHome() {
    const grid = document.getElementById('course-grid');
    if (!grid) return;

    const tabs = Array.from(document.querySelectorAll('[data-stage-tab]'));
    let activeStage = 'Infantil';

    function courseCard(course) {
      const games = Cole.gamesForCourse(course.id);
      const areas = [...new Set(games.map(game => game.area))].slice(0, 4);
      const stars = Cole.totalStars(course.id);
      return `
        <a class="course-card" href="juegos.html?curso=${course.id}" style="--c:${course.color};--soft:${course.soft}">
          <span class="course-card__top">
            <span class="course-emoji" aria-hidden="true">${course.emoji}</span>
            <span class="course-stars" aria-label="${stars} estrellas conseguidas">${stars > 0 ? `★ ${stars}` : '★ 0'}</span>
          </span>
          <span class="course-name">${course.name}</span>
          <span class="course-meta">${course.stage} · ${course.cycle}</span>
          <span class="course-tagline">${course.tagline}</span>
          <span class="course-footer">
            <span class="course-areas" aria-hidden="true">${areas.map(area => AREAS[area].emoji).join(' ')}</span>
            <span class="course-count">${games.length} juegos <span aria-hidden="true">→</span></span>
          </span>
        </a>`;
    }

    function render() {
      const courses = COURSES.filter(course => course.stage === activeStage);
      grid.innerHTML = courses.map(courseCard).join('');
      tabs.forEach(tab => {
        const isActive = tab.dataset.stageTab === activeStage;
        tab.classList.toggle('is-active', isActive);
        tab.setAttribute('aria-selected', String(isActive));
      });
    }

    tabs.forEach(tab => {
      tab.addEventListener('click', () => {
        activeStage = tab.dataset.stageTab;
        render();
      });
    });

    const surprise = document.getElementById('surprise-btn');
    if (surprise) {
      surprise.addEventListener('click', () => {
        const game = GAMES[Math.floor(Math.random() * GAMES.length)];
        goToGame(game.id, game.courses[0]);
      });
    }

    render();
  }

  /* ================= LUDOTECA ================= */
  function initLobby() {
    const lobby = document.getElementById('lobby');
    if (!lobby) return;

    const courseId = param('curso');
    const course = COURSE_BY_ID[courseId];
    if (!course) {
      window.location.replace('index.html');
      return;
    }

    const games = Cole.gamesForCourse(courseId);
    const areasPresent = [...new Set(games.map(game => game.area))];
    let activeArea = 'todas';

    document.title = `${course.name} · ColeJuegos`;
    document.documentElement.style.setProperty('--course', course.color);
    document.documentElement.style.setProperty('--course-soft', course.soft);

    const context = document.querySelectorAll('[data-course-name]');
    context.forEach(el => { el.textContent = course.name; });

    const hero = document.getElementById('lobby-hero');
    if (hero) {
      const stars = Cole.totalStars(courseId);
      const total = Cole.maxStars(courseId);
      const completed = Cole.completedCount(courseId);
      hero.innerHTML = `
        <div class="lobby-hero__copy">
          <a class="back-link" href="index.html"><span aria-hidden="true">←</span> Cambiar de curso</a>
          <span class="eyebrow">${course.stage} · ${course.cycle}</span>
          <h1>${course.name}</h1>
          <p>${course.tagline}. Elige un juego y practica lo que estás aprendiendo en el cole.</p>
          <div class="lobby-stats">
            <span class="stat-pill"><strong>${games.length}</strong> juegos</span>
            <span class="stat-pill"><strong>${completed}</strong> completados</span>
            <span class="stat-pill" aria-label="${stars} de ${total} estrellas"><strong>${stars}</strong>/${total} ★</span>
          </div>
        </div>
        <div class="lobby-hero__art" aria-hidden="true">
          <span class="hero-blob"></span>
          <span class="lobby-mascot">${course.emoji}</span>
          <span class="float-chip float-chip--1">${AREAS[areasPresent[0]] ? AREAS[areasPresent[0]].emoji : '✨'}</span>
          <span class="float-chip float-chip--2">${AREAS[areasPresent[1]] ? AREAS[areasPresent[1]].emoji : '🎲'}</span>
          <span class="float-chip float-chip--3">${AREAS[areasPresent[2]] ? AREAS[areasPresent[2]].emoji : '⭐'}</span>
        </div>`;
    }

    const filterBar = document.getElementById('area-filters');
    if (filterBar) {
      filterBar.innerHTML = [
        `<button class="filter-chip is-active" type="button" data-area="todas" aria-pressed="true">✨ Todas <span>${games.length}</span></button>`,
        ...areasPresent.map(areaId => {
          const area = AREAS[areaId];
          const count = games.filter(game => game.area === areaId).length;
          return `<button class="filter-chip" type="button" data-area="${areaId}" aria-pressed="false" style="--c:${area.color};--soft:${area.soft}">
            <span aria-hidden="true">${area.emoji}</span> ${area.short} <span>${count}</span>
          </button>`;
        })
      ].join('');

      filterBar.addEventListener('click', event => {
        const chip = event.target.closest('[data-area]');
        if (!chip) return;
        activeArea = chip.dataset.area;
        filterBar.querySelectorAll('[data-area]').forEach(btn => {
          const isActive = btn.dataset.area === activeArea;
          btn.classList.toggle('is-active', isActive);
          btn.setAttribute('aria-pressed', String(isActive));
        });
        renderGames();
      });
    }

    const grid = document.getElementById('game-grid');
    const empty = document.getElementById('empty-state');

    function gameCard(game, index) {
      const area = AREAS[game.area];
      const stars = Cole.starsFor(game.id);
      const levelDots = [1, 2, 3].map(level => `<span class="level-dot ${level <= game.level ? 'is-on' : ''}"></span>`).join('');
      return `
        <article class="game-card" style="--c:${area.color};--soft:${area.soft};--btn-ink:${area.btnInk || '#FFFFFF'};--i:${index}">
          <div class="game-art">
            <span class="game-art__pattern" aria-hidden="true"></span>
            <span class="game-art__emoji" aria-hidden="true">${game.emoji}</span>
            <span class="game-area-pill"><span aria-hidden="true">${area.emoji}</span> ${area.short}</span>
            ${stars > 0 ? `<span class="game-stars" aria-label="${stars} de 3 estrellas">${Cole.starsMarkup(stars, 'stars--small')}</span>` : ''}
          </div>
          <div class="game-card__body">
            <div class="game-card__top">
              <h3>${game.title}</h3>
              <span class="level" aria-label="Nivel ${game.level} de 3">${levelDots}</span>
            </div>
            <p>${game.subtitle}</p>
            <div class="game-meta">
              <span>⏱ ${game.duration}</span>
              <span>🎯 ${game.roundCount || game.rounds.length} ${(game.roundCount || game.rounds.length) === 1 ? 'reto' : 'retos'}</span>
            </div>
            <div class="game-actions">
              <button class="btn btn-play" type="button" data-play="${game.id}" aria-label="Jugar a ${game.title}">Jugar <span aria-hidden="true">▶</span></button>
              <button class="btn btn-icon" type="button" data-open-curriculum="${game.id}" aria-label="Ver ficha curricular de ${game.title}" title="Qué se aprende">ⓘ</button>
            </div>
          </div>
        </article>`;
    }

    function renderGames() {
      const visible = activeArea === 'todas' ? games : games.filter(game => game.area === activeArea);
      if (grid) grid.innerHTML = visible.map(gameCard).join('');
      if (empty) empty.hidden = visible.length > 0;
      if (grid) {
        grid.querySelectorAll('[data-play]').forEach(btn => {
          btn.addEventListener('click', () => goToGame(btn.dataset.play, courseId));
        });
        grid.querySelectorAll('[data-open-curriculum]').forEach(btn => {
          btn.addEventListener('click', () => Cole.openCurriculum(btn.dataset.openCurriculum));
        });
      }
    }

    renderGames();

    const randomBtn = document.getElementById('random-game');
    if (randomBtn) {
      randomBtn.addEventListener('click', () => {
        if (!games.length) return;
        goToGame(games[Math.floor(Math.random() * games.length)].id, courseId);
      });
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    initHome();
    initLobby();
  });
})();
