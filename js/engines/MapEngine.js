/* ==========================================================================
   ColeJuegos · Motor "map"
   Mapa SVG: el juego nombra una región o un trazo (río, cordillera) y se toca en el mapa.
   ========================================================================== */

/**
 * MapEngine - Tocar en un mapa lo que se nombra.
 *
 * El SVG (game.mapSvg, cargado desde data.map) trae cada elemento tocable como
 *   <g id="prov-sevilla" class="map-feature" data-kind="provincia" data-group="ccaa-andalucia">…</g>
 * y los trazos (ríos, cordilleras) con un .map-hit ancho e invisible para tocarlos con el dedo.
 * Es reutilizable para otros mapas (Europa, el mundo) con otros ids y tipos.
 *
 * Ronda (generateMapRounds en js/data/rounds.js):
 * {
 *   target, match: 'id' | 'group',   // acierto: id del elemento o su data-group (p. ej. comunidad)
 *   live: ['provincia'],             // tipos de elemento que se pueden tocar
 *   focus,                           // data-group en el que se centra el mapa (o '')
 *   view: { tones, borders, lines }, // colores, bordes visibles y si se ven ríos y cordilleras
 *   prompt, say, explanation
 * }
 * Fallo: pista con el nombre de lo tocado; al agotar config.map.attempts, se ilumina la correcta.
 * Zoom: botones +/−/⟲, pellizco con dos dedos y Ctrl + rueda (o pellizco en el panel táctil);
 * con zoom, arrastrar mueve el mapa.
 */
class MapEngine extends GameEngine {
  renderRound() {
    if (this.roundIndex >= this.totalRounds) {
      this.renderResults();
      return;
    }
    this.locked = false;
    this.attemptsThisRound = 0;
    this.updateProgress();

    const round = this.game.rounds[this.roundIndex];
    const credit = (this.game.data && this.game.data.credit) || '';
    this.mountRound(this.roundShell({
      prompt: round.prompt,
      say: round.say || round.prompt,
      body: `<div class="map-board" id="map-board">
          ${this.game.mapSvg || ''}
          <div class="map-zoom">
            <button type="button" data-zoom="in" aria-label="Acercar el mapa">+</button>
            <button type="button" data-zoom="out" aria-label="Alejar el mapa">−</button>
            <button type="button" data-zoom="reset" aria-label="Ver el mapa entero">⟲</button>
          </div>
        </div>
        ${credit ? `<p class="map-credit">${Cole.escapeHTML(credit)}</p>` : ''}`
    }), { say: round.say || round.prompt });

    this.board = this.stage().querySelector('#map-board');
    this.svg = this.board.querySelector('svg');
    if (!this.svg) throw new Error('MapEngine: falta el SVG del mapa (data.map)');
    this.svg.classList.add('map-view');
    this.svg.setAttribute('role', 'group');
    this.svg.setAttribute('aria-label', 'Mapa');
    const view = round.view || {};
    if (view.tones) this.svg.dataset.tones = view.tones;
    this.svg.dataset.borders = view.borders || 'all';
    this.svg.dataset.showLines = String(!!view.lines);
    this.svg.dataset.match = round.match || 'id';

    this.features().forEach(el => {
      const live = round.live.includes(el.dataset.kind) && (!round.focus || el.dataset.group === round.focus);
      if (live) {
        el.classList.add('is-live');
        el.setAttribute('tabindex', '0');
        el.setAttribute('role', 'button');
        el.setAttribute('aria-label', this.nameOf(el, round));
      } else if (round.focus && round.live.includes(el.dataset.kind)) {
        el.classList.add('is-off');
      }
    });

    const vb = (this.svg.getAttribute('viewBox') || '0 0 100 100').split(/[\s,]+/).map(Number);
    this.base = { x: vb[0], y: vb[1], w: vb[2], h: vb[3] };
    this.home = this.focusBox(round.focus) || { ...this.base };
    this.setView(this.home);
    this.bindMap(round);
  }

  /** Todos los elementos del mapa que se pueden tocar en algún juego. */
  features() {
    return Array.from(this.svg.querySelectorAll('.map-feature'));
  }

  /** Datos de una región por id (data.regions). */
  region(id) {
    if (!this._regions || this._regionsFor !== this.game.data) {
      this._regionsFor = this.game.data;
      this._regions = {};
      ((this.game.data && this.game.data.regions) || []).forEach(r => { this._regions[r.id] = r; });
    }
    return this._regions[id] || null;
  }

  /** Cómo se nombra lo tocado: la comunidad entera si la ronda pregunta por grupos. */
  nameOf(el, round, field = 'name') {
    const r = this.regionOf(el, round);
    return r ? (r[field] || r.name) : '';
  }

  regionOf(el, round) {
    const ids = round.match === 'group' ? [el.dataset.group, el.id] : [el.id, el.dataset.group];
    return ids.map(id => id && this.region(id)).find(Boolean) || null;
  }

  isTarget(el, round) {
    return round.match === 'group' ? el.dataset.group === round.target : el.id === round.target;
  }

  /** Elementos del mismo grupo (o el propio elemento) según la ronda. */
  sameAs(el, round) {
    if (round.match !== 'group' || !el.dataset.group) return [el];
    return this.features().filter(f => f.dataset.group === el.dataset.group);
  }

  select(el, round) {
    if (this.locked || !el.classList.contains('is-live')) return;
    const attempts = (this.game.data && this.game.data.config && this.game.data.config.map && this.game.data.config.map.attempts) || 2;
    if (this.isTarget(el, round)) {
      this.finish(round);
      this.completeRound(round.explanation);
      return;
    }
    this.sameAs(el, round).forEach(f => {
      f.classList.add('is-wrong');
      f.classList.remove('is-live', 'is-hover');
      f.removeAttribute('tabindex');
    });
    if (this.registerMistake() >= attempts) {
      this.finish(round);
      this.revealRound(round.explanation);
    } else {
      const r = this.regionOf(el, round);
      const text = r ? fillMapText('Eso {es} {label}. Prueba otra vez.', r) : 'Casi. Prueba otra vez.';
      this.showHint(text, text);
    }
  }

  /** Ilumina la respuesta correcta y bloquea el mapa. */
  finish(round) {
    this.features().forEach(f => {
      if (this.isTarget(f, round)) f.classList.add('is-correct');
      f.classList.remove('is-live', 'is-hover');
      f.removeAttribute('tabindex');
    });
  }

  /** Recuadro (en unidades del SVG) que encuadra un grupo, con margen; null si no se puede medir. */
  focusBox(group) {
    if (!group) return null;
    const els = this.features().filter(f => f.dataset.group === group);
    let box = null;
    for (const el of els) {
      if (typeof el.getBBox !== 'function') return null;
      let b;
      try { b = el.getBBox(); } catch (e) { return null; }
      if (!b || !b.width) continue;
      box = box
        ? { x1: Math.min(box.x1, b.x), y1: Math.min(box.y1, b.y), x2: Math.max(box.x2, b.x + b.width), y2: Math.max(box.y2, b.y + b.height) }
        : { x1: b.x, y1: b.y, x2: b.x + b.width, y2: b.y + b.height };
    }
    if (!box) return null;
    const pad = Math.max(box.x2 - box.x1, box.y2 - box.y1) * 0.18 + 10;
    return this.fit({ x: box.x1 - pad, y: box.y1 - pad, w: box.x2 - box.x1 + pad * 2, h: box.y2 - box.y1 + pad * 2 });
  }

  /** Ajusta un recuadro a la proporción del mapa, al zoom máximo y a los bordes. */
  fit({ x, y, w, h }) {
    const ratio = this.base.w / this.base.h;
    const cx = x + w / 2, cy = y + h / 2;
    if (w / h > ratio) h = w / ratio; else w = h * ratio;
    const minW = this.base.w / MapEngine.MAX_ZOOM;
    if (w < minW) { w = minW; h = w / ratio; }
    if (w > this.base.w) { w = this.base.w; h = this.base.h; }
    x = Math.min(Math.max(cx - w / 2, this.base.x), this.base.x + this.base.w - w);
    y = Math.min(Math.max(cy - h / 2, this.base.y), this.base.y + this.base.h - h);
    return { x, y, w, h };
  }

  setView(box) {
    this.view = this.fit(box);
    const v = this.view;
    this.svg.setAttribute('viewBox', `${+v.x.toFixed(2)} ${+v.y.toFixed(2)} ${+v.w.toFixed(2)} ${+v.h.toFixed(2)}`);
    const zoomed = v.w < this.base.w - 0.5;
    this.board.classList.toggle('is-zoomed', zoomed);
    const zin = this.board.querySelector('[data-zoom="in"]');
    const zout = this.board.querySelector('[data-zoom="out"]');
    if (zin) zin.disabled = v.w <= this.base.w / MapEngine.MAX_ZOOM + 0.5;
    if (zout) zout.disabled = !zoomed;
  }

  /** Zoom por un factor alrededor de un punto del SVG (por defecto, el centro de la vista). */
  zoomBy(factor, cx, cy) {
    const v = this.view;
    if (cx === undefined) { cx = v.x + v.w / 2; cy = v.y + v.h / 2; }
    const w = v.w / factor, h = v.h / factor;
    this.setView({ x: cx - (cx - v.x) / factor, y: cy - (cy - v.y) / factor, w, h });
  }

  /** Punto de pantalla a coordenadas del SVG; null si no hay medidas (jsdom). */
  toSvg(clientX, clientY) {
    const rect = this.svg.getBoundingClientRect();
    if (!rect.width || !rect.height) return null;
    return {
      x: this.view.x + (clientX - rect.left) * this.view.w / rect.width,
      y: this.view.y + (clientY - rect.top) * this.view.h / rect.height,
      scale: this.view.w / rect.width
    };
  }

  bindMap(round) {
    const svg = this.svg;
    this.board.querySelectorAll('[data-zoom]').forEach(btn => {
      btn.addEventListener('click', () => {
        const z = btn.dataset.zoom;
        if (z === 'in') this.zoomBy(1.6);
        else if (z === 'out') this.zoomBy(1 / 1.6);
        else this.setView(this.home.w < this.base.w && this.view.w >= this.home.w - 0.5 ? this.base : this.home);
      });
    });

    svg.addEventListener('click', event => {
      if (this.dragged) { this.dragged = false; return; }
      const el = event.target.closest && event.target.closest('.map-feature');
      if (el) this.select(el, round);
    });
    // al pasar por encima de una provincia en rondas de comunidades, se resalta la comunidad entera
    if (round.match === 'group') {
      const hover = (event, on) => {
        const el = event.target.closest && event.target.closest('.map-feature.is-live');
        if (el) this.sameAs(el, round).forEach(f => f.classList.toggle('is-hover', on && f.classList.contains('is-live')));
      };
      svg.addEventListener('mouseover', event => hover(event, true));
      svg.addEventListener('mouseout', event => hover(event, false));
    }
    svg.addEventListener('keydown', event => {
      if (event.key !== 'Enter' && event.key !== ' ') return;
      const el = event.target.closest && event.target.closest('.map-feature');
      if (!el) return;
      event.preventDefault();
      this.select(el, round);
    });

    // arrastrar para mover (con zoom) y pellizcar con dos dedos para acercar o alejar
    const pointers = new Map();
    let start = null, pinch = null;
    svg.addEventListener('pointerdown', event => {
      pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
      this.dragged = false;
      if (pointers.size === 1) start = { x: event.clientX, y: event.clientY, view: { ...this.view } };
      if (pointers.size === 2) {
        const [a, b] = [...pointers.values()];
        pinch = { dist: Math.hypot(a.x - b.x, a.y - b.y) || 1, view: { ...this.view } };
      }
    });
    svg.addEventListener('pointermove', event => {
      if (!pointers.has(event.pointerId)) return;
      pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
      if (pointers.size === 2 && pinch) {
        const [a, b] = [...pointers.values()];
        const mid = this.toSvg((a.x + b.x) / 2, (a.y + b.y) / 2);
        if (!mid) return;
        const factor = (Math.hypot(a.x - b.x, a.y - b.y) || 1) / pinch.dist;
        this.view = { ...pinch.view };
        this.zoomBy(factor, mid.x, mid.y);
        this.dragged = true;
        event.preventDefault();
        return;
      }
      if (pointers.size !== 1 || !start || start.view.w >= this.base.w - 0.5) return;
      const dx = event.clientX - start.x, dy = event.clientY - start.y;
      if (!this.dragged && Math.hypot(dx, dy) < 8) return;
      const p = this.toSvg(event.clientX, event.clientY);
      if (!p) return;
      this.dragged = true;
      this.board.classList.add('is-panning');
      this.setView({ ...start.view, x: start.view.x - dx * p.scale, y: start.view.y - dy * p.scale });
      event.preventDefault();
    });
    const end = event => {
      pointers.delete(event.pointerId);
      if (pointers.size < 2) pinch = null;
      if (!pointers.size) { start = null; this.board.classList.remove('is-panning'); }
      // si fue un arrastre, el click que llega justo después se ignora (ver arriba)
      if (event.type === 'pointercancel') this.dragged = false;
    };
    svg.addEventListener('pointerup', end);
    svg.addEventListener('pointercancel', end);
    svg.addEventListener('wheel', event => {
      if (!event.ctrlKey) return;   // la rueda sola desplaza la página; Ctrl + rueda o pellizco del panel, zoom
      const p = this.toSvg(event.clientX, event.clientY);
      if (!p) return;
      event.preventDefault();
      this.zoomBy(Math.exp(-event.deltaY * 0.01), p.x, p.y);
    }, { passive: false });
  }
}

MapEngine.MAX_ZOOM = 6;

registerEngine('map', MapEngine);
