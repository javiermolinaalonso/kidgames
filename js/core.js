/* ==========================================================================
   ColeJuegos · Núcleo compartido
   Progreso local, voz, sonidos, modal curricular y utilidades.
   ========================================================================== */

const Cole = (() => {
  const STORAGE_KEY = 'colejuegos.progress.v1';
  const SOUND_KEY = 'colejuegos.sound.v1';
  let audioCtx = null;

  /* ---------- Almacenamiento seguro ---------- */
  function readJSON(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) {
      return fallback;
    }
  }

  function writeJSON(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (e) {
      /* Modo privado o almacenamiento bloqueado: la app sigue funcionando. */
    }
  }

  /* ---------- Progreso ---------- */
  // Juegos renombrados: el progreso guardado con el id antiguo pasa al nuevo
  const RENAMED = { move: 'pausa-activa', phonics: 'primer-sonido' };

  function getProgress() {
    const data = readJSON(STORAGE_KEY, {});
    if (!data || typeof data !== 'object') return {};
    let migrated = false;
    for (const [from, to] of Object.entries(RENAMED)) {
      if (!(from in data)) continue;
      if (!data[to]) data[to] = data[from];
      delete data[from];
      migrated = true;
    }
    if (migrated) writeJSON(STORAGE_KEY, data);
    return data;
  }

  function recordResult(gameId, stars, score) {
    const progress = getProgress();
    const previous = progress[gameId] || { stars: 0, best: 0, plays: 0 };
    progress[gameId] = {
      stars: Math.max(previous.stars || 0, stars),
      best: Math.max(previous.best || 0, score),
      plays: (previous.plays || 0) + 1,
      last: new Date().toISOString()
    };
    writeJSON(STORAGE_KEY, progress);
    // estadística anónima sin cookies (ver privacidad.html): qué juego y curso se terminan
    if (typeof window.cjTrack === 'function') window.cjTrack(`completado${window.location.pathname}`, `Completado: ${document.title}`, true);
    return progress[gameId];
  }

  function starsFor(gameId) {
    return (getProgress()[gameId] || {}).stars || 0;
  }

  function bestFor(gameId) {
    return (getProgress()[gameId] || {}).best || 0;
  }

  function gamesForCourse(courseId) {
    return GameRegistry.forCourse(courseId);
  }

  function totalStars(courseId) {
    return gamesForCourse(courseId).reduce((sum, game) => sum + starsFor(game.id), 0);
  }

  function maxStars(courseId) {
    return gamesForCourse(courseId).length * 3;
  }

  function completedCount(courseId) {
    return gamesForCourse(courseId).filter(game => starsFor(game.id) > 0).length;
  }

  /* ---------- Voz ---------- */
  function isSoundOn() {
    return readJSON(SOUND_KEY, true) !== false;
  }

  function setSound(on) {
    writeJSON(SOUND_KEY, !!on);
    if (!on && 'speechSynthesis' in window) window.speechSynthesis.cancel();
    document.querySelectorAll('[data-sound-toggle]').forEach(btn => {
      btn.setAttribute('aria-pressed', String(!!on));
      btn.setAttribute('aria-label', on ? 'Silenciar sonidos y voz' : 'Activar sonidos y voz');
      btn.innerHTML = on ? '<span aria-hidden="true">🔊</span><span class="sound-label">Sonido</span>' : '<span aria-hidden="true">🔇</span><span class="sound-label">Silencio</span>';
    });
  }

  function speak(text, lang = 'es-ES') {
    if (!isSoundOn() || !text || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = lang;
    utterance.rate = lang.startsWith('en') ? 0.82 : 0.92;
    utterance.pitch = 1.04;
    const voices = window.speechSynthesis.getVoices();
    const match = voices.find(v => v.lang === lang) || voices.find(v => v.lang.startsWith(lang.slice(0, 2)));
    if (match) utterance.voice = match;
    window.speechSynthesis.speak(utterance);
  }

  /* ---------- Efectos de sonido ---------- */
  function ensureAudio() {
    if (audioCtx) {
      if (audioCtx.state === 'suspended') audioCtx.resume();
      return audioCtx;
    }
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return null;
    audioCtx = new AudioContextClass();
    if (audioCtx.state === 'suspended') audioCtx.resume();
    return audioCtx;
  }

  function tone(frequency, start, duration, type = 'sine', volume = 0.06) {
    const ctx = ensureAudio();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(frequency, ctx.currentTime + start);
    gain.gain.setValueAtTime(0.0001, ctx.currentTime + start);
    gain.gain.exponentialRampToValueAtTime(volume, ctx.currentTime + start + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + start + duration);
    osc.connect(gain).connect(ctx.destination);
    osc.start(ctx.currentTime + start);
    osc.stop(ctx.currentTime + start + duration + 0.02);
  }

  function sfx(type) {
    if (!isSoundOn()) return;
    try {
      if (type === 'correct') {
        tone(660, 0, 0.12, 'triangle', 0.05);
        tone(880, 0.1, 0.16, 'triangle', 0.05);
      } else if (type === 'wrong') {
        tone(220, 0, 0.18, 'sine', 0.045);
        tone(180, 0.12, 0.22, 'sine', 0.04);
      } else if (type === 'win') {
        [523, 659, 784, 1046].forEach((f, i) => tone(f, i * 0.12, 0.22, 'triangle', 0.05));
      } else {
        tone(520, 0, 0.06, 'sine', 0.03);
      }
    } catch (e) {
      /* Sin audio disponible. */
    }
  }

  /* ---------- Utilidades ---------- */
  function shuffle(items) {
    const copy = items.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function escapeHTML(value) {
    return String(value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function starsMarkup(stars, size = '') {
    const total = 3;
    let html = `<span class="stars ${size}" aria-label="${stars} de ${total} estrellas">`;
    for (let i = 0; i < total; i++) {
      html += `<span class="star ${i < stars ? 'is-on' : ''}" aria-hidden="true">★</span>`;
    }
    return html + '</span>';
  }

  function starsForScore(correct, total) {
    const ratio = total ? correct / total : 0;
    if (ratio >= 0.9) return 3;
    if (ratio >= 0.6) return 2;
    return 1;
  }

  function confetti(target) {
    if (!target) return;
    const colors = ['#FF5A5F', '#FFD23F', '#3D8BFF', '#18B99A', '#8E5BFF', '#FF8A3D'];
    const layer = document.createElement('div');
    layer.className = 'confetti-layer';
    layer.setAttribute('aria-hidden', 'true');
    for (let i = 0; i < 42; i++) {
      const piece = document.createElement('span');
      piece.className = 'confetti-piece';
      piece.style.left = `${Math.random() * 100}%`;
      piece.style.background = colors[i % colors.length];
      piece.style.animationDelay = `${Math.random() * 0.5}s`;
      piece.style.animationDuration = `${1.8 + Math.random() * 1.4}s`;
      piece.style.transform = `rotate(${Math.random() * 360}deg)`;
      layer.appendChild(piece);
    }
    target.appendChild(layer);
    window.setTimeout(() => layer.remove(), 3800);
  }

  /* ---------- Modal curricular ---------- */
  let lastFocused = null;

  function ensureModal() {
    let modal = document.getElementById('cole-modal');
    if (modal) return modal;
    modal = document.createElement('div');
    modal.id = 'cole-modal';
    modal.className = 'modal';
    modal.hidden = true;
    modal.innerHTML = `
      <div class="modal-backdrop" data-modal-close></div>
      <div class="modal-dialog" role="dialog" aria-modal="true" aria-labelledby="modal-title">
        <button class="modal-close" type="button" aria-label="Cerrar ficha curricular" data-modal-close>✕</button>
        <div id="modal-content"></div>
      </div>`;
    document.body.appendChild(modal);
    modal.addEventListener('click', event => {
      if (event.target.closest('[data-modal-close]')) closeModal();
    });
    document.addEventListener('keydown', event => {
      if (modal.hidden) return;
      if (event.key === 'Escape') closeModal();
      if (event.key === 'Tab') {
        const focusables = modal.querySelectorAll('button, a[href], [tabindex]:not([tabindex="-1"])');
        if (!focusables.length) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    });
    return modal;
  }

  /**
   * Ficha curricular en ventana. Con curso, la misma ficha que la página del juego en ese curso
   * (Curriculum.curriculumFor); sin curso (catálogo), la general del juego.
   */
  function openCurriculum(gameId, courseId) {
    const entry = GameRegistry.get(gameId);
    if (!entry) return;
    // Portada y catálogo solo cargan el índice ligero: la ficha (.game.js) y el currículo se traen al abrirla
    if (entry.stub || typeof Curriculum === 'undefined') {
      Promise.all([GameRegistry.loadFull(gameId), typeof Curriculum === 'undefined' ? loadScriptOnce('js/data/curriculum.js') : null])
        .then(() => { if (!GameRegistry.get(gameId).stub && typeof Curriculum !== 'undefined') openCurriculum(gameId, courseId); })
        .catch(() => {
          // sin conexión o archivo que falta: la ficha estática del juego tiene el mismo currículo
          window.location.href = gameUrl(gameId, courseId || entry.courses[0]);
        });
      return;
    }
    const game = entry;
    const course = (typeof COURSE_BY_ID !== 'undefined' && COURSE_BY_ID[courseId]) || null;
    const c = Curriculum.curriculumFor(game, course);
    const modal = ensureModal();
    const content = modal.querySelector('#modal-content');
    const area = AREAS[game.area] || { name: c.area, emoji: '📚', color: '#5B5BD6', soft: '#EEEBFF' };
    const list = (title, items, render) => (items.length ? `
      <h3>${title}</h3>
      <ul class="curriculum-list">
        ${items.map(item => `<li>${render(item)}</li>`).join('')}
      </ul>` : '');
    const others = !course && c.complementaryCourses.length
      ? `Práctica complementaria en ${c.complementaryCourses.map(id => (COURSE_BY_ID[id] || { name: id }).name).join(', ')}: en el currículo básico estatal estos contenidos son de otro ciclo.`
      : '';
    const note = c.nota || others || area.note || '';
    content.innerHTML = `
      <div class="modal-eyebrow" style="--pill:${area.color};--pill-soft:${area.soft}">
        <span aria-hidden="true">${area.emoji}</span> Currículo LOMLOE
      </div>
      <h2 id="modal-title">${escapeHTML(game.title)}${course ? ` · ${escapeHTML(course.name)}` : ''}</h2>
      <p class="modal-lead">${escapeHTML(game.subtitle)}</p>

      <div class="curriculum-grid">
        <div class="curriculum-item"><span>Etapa</span><strong>${escapeHTML(c.etapa)}</strong></div>
        <div class="curriculum-item"><span>Ciclo</span><strong>${escapeHTML(c.ciclo)}</strong></div>
        <div class="curriculum-item curriculum-item--wide"><span>Área</span><strong>${escapeHTML(c.area)}</strong></div>
      </div>
${note ? `
      <p class="curriculum-complementary">${escapeHTML(note)}</p>` : ''}
${list('Competencias específicas', c.competencias, item => `<strong>${escapeHTML(item.code)}</strong> ${escapeHTML(item.text)}`)}
${list('Criterios de evaluación', c.criterios, escapeHTML)}
${list('Saberes básicos', c.saberes, escapeHTML)}
${c.clave.length ? `
      <h3>Competencias clave</h3>
      <div class="clave-row">
        ${c.clave.map(item => `<span class="clave-badge">${escapeHTML(item)}</span>`).join('')}
      </div>` : ''}

      <div class="curriculum-note">
        <p><strong>Cómo se juega y qué se aprende.</strong> ${escapeHTML(game.instructions.join(' '))}</p>
        <p class="curriculum-source">Referencia oficial: <a href="${escapeHTML(c.source)}" target="_blank" rel="noopener noreferrer">Currículo LOMLOE · Educagob</a>. El juego practica una parte de estos contenidos; no sustituye la programación didáctica del centro. ColeJuegos no es oficial ni representa a ninguna administración pública.</p>
      </div>

      <button class="btn btn-primary btn-block" type="button" data-modal-close>Entendido</button>`;
    // si ya estaba abierta, el foco al cerrar vuelve al botón que la abrió
    if (modal.hidden) lastFocused = document.activeElement;
    modal.hidden = false;
    document.body.classList.add('modal-open');
    modal.querySelector('.modal-close').focus();
  }

  function closeModal() {
    const modal = document.getElementById('cole-modal');
    if (!modal) return;
    modal.hidden = true;
    document.body.classList.remove('modal-open');
    if (lastFocused && typeof lastFocused.focus === 'function') lastFocused.focus();
  }

  /* ---------- Arranque compartido ---------- */
  function initShared() {
    setSound(isSoundOn());

    /* Delegación: la cabecera del juego se pinta después de cargar la página. */
    document.addEventListener('click', event => {
      const btn = event.target.closest('[data-sound-toggle]');
      if (!btn) return;
      const next = !isSoundOn();
      setSound(next);
      if (next) sfx('click');
    });

    document.querySelectorAll('[data-open-curriculum]').forEach(btn => {
      btn.addEventListener('click', () => openCurriculum(btn.dataset.openCurriculum));
    });
    if ('speechSynthesis' in window) {
      window.speechSynthesis.getVoices();
      window.speechSynthesis.onvoiceschanged = () => window.speechSynthesis.getVoices();
    }
  }

  document.addEventListener('DOMContentLoaded', initShared);

  return {
    getProgress, recordResult, starsFor, bestFor,
    gamesForCourse, totalStars, maxStars, completedCount,
    isSoundOn, setSound, speak, sfx,
    shuffle, escapeHTML, starsMarkup, starsForScore, confetti,
    openCurriculum, closeModal
  };
})();
