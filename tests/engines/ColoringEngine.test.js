/**
 * Tests del motor ColoringEngine y del generador de mandalas.
 * Usa startEngine() de QuizEngine.test.js.
 */
describe('ColoringEngine', () => {
  const def = { center: 0.3, rings: [{ radius: 1, petals: 4, shape: 'sector' }] };   // 5 secciones
  const option = (id, name) => ({ id, name, sections: buildMandala(def).sections.map(s => ({ id: s.id, d: s.d, hole: s.hole })) });
  const rounds = () => [{
    prompt: 'Elige un mandala', say: 'Elige', explanation: '¡Qué mandala tan bonito!',
    options: [option('a', 'Flor'), option('b', 'Sol')],
    palette: [{ id: 'rojo', color: '#FF6B6B', label: 'Rojo' }, { id: 'azul', color: '#3D8BFF', label: 'Azul' }],
    texts: {
      paint: 'Pinta el mandala {name}', progress: 'Secciones pintadas: {done} de {total}', undo: 'Deshacer',
      change: 'Elegir otro mandala', confirm: '¿Cambiar?', confirmYes: 'Sí', confirmNo: 'No', again: 'Pintar otro',
      save: 'Guardar', done: 'Bien', detail: 'Has pintado el mandala «{name}» entero, con {total} secciones.'
    }
  }];
  const sec = i => document.querySelector(`.clr-main .clr-section[data-s="${i}"]`);
  const tapSec = i => sec(i).dispatchEvent(new window.MouseEvent('click', { bubbles: true }));
  const open = (i = 0) => document.querySelectorAll('.clr-option')[i].click();

  it('está registrado para el modo "coloring"', () => {
    expect(ENGINES.coloring).toBe(ColoringEngine);
  });

  it('empieza con la galería de mandalas y abre el elegido', () => {
    startEngine(ColoringEngine, 'coloring', rounds());
    expect(document.querySelectorAll('.clr-option').length).toBe(2);
    expect(document.querySelector('.clr-option').textContent).toContain('Flor');
    open(1);
    expect(!!document.querySelector('.clr-main')).toBe(true);
    expect(document.getElementById('game-prompt').textContent).toContain('Sol');
    expect(document.getElementById('clr-count').textContent).toBe('Secciones pintadas: 0 de 5');
  });

  it('tocar una sección la rellena entera con el color elegido y la etiqueta lo dice', () => {
    startEngine(ColoringEngine, 'coloring', rounds());
    open();
    tapSec(2);
    expect(sec(2).getAttribute('fill')).toBe('#FF6B6B');
    expect(sec(2).getAttribute('aria-label')).toBe('Sección 3 de 5, pintada de rojo');
    expect(document.getElementById('clr-count').textContent).toBe('Secciones pintadas: 1 de 5');
    document.querySelector('.clr-color[data-color="1"]').click();
    expect(document.querySelector('.clr-color[data-color="1"]').getAttribute('aria-pressed')).toBe('true');
    tapSec(2);
    expect(sec(2).getAttribute('fill')).toBe('#3D8BFF');
    expect(document.getElementById('clr-count').textContent).toBe('Secciones pintadas: 1 de 5');
  });

  it('deshacer quita el último relleno', () => {
    startEngine(ColoringEngine, 'coloring', rounds());
    open();
    tapSec(0);
    document.querySelector('.clr-color[data-color="1"]').click();
    tapSec(0);
    document.getElementById('clr-undo').click();
    expect(sec(0).getAttribute('fill')).toBe('#FF6B6B');
    document.getElementById('clr-undo').click();
    expect(sec(0).classList.contains('is-painted')).toBe(false);
    expect(document.getElementById('clr-undo').disabled).toBe(true);
  });

  it('cambiar de mandala con algo pintado pide confirmación propia', () => {
    startEngine(ColoringEngine, 'coloring', rounds());
    open();
    tapSec(1);
    document.getElementById('clr-change').click();
    expect(document.getElementById('clr-confirm').hidden).toBe(false);
    document.getElementById('clr-confirm-no').click();
    expect(!!document.querySelector('.clr-main')).toBe(true);
    document.getElementById('clr-change').click();
    document.getElementById('clr-confirm-yes').click();
    expect(!!document.querySelector('.clr-gallery')).toBe(true);
  });

  it('sin nada pintado vuelve a la galería sin preguntar', () => {
    startEngine(ColoringEngine, 'coloring', rounds());
    open();
    document.getElementById('clr-change').click();
    expect(!!document.querySelector('.clr-gallery')).toBe(true);
  });

  it('con todas las secciones pintadas termina sin fallos y con 3 estrellas', () => {
    const engine = startEngine(ColoringEngine, 'coloring', rounds());
    open();
    [0, 1, 2, 3, 4].forEach(tapSec);
    expect(!!document.querySelector('.feedback--ok')).toBe(true);
    expect(engine.attemptsThisRound).toBe(0);
    expect(!!document.getElementById('clr-again')).toBe(true);
    const summary = engine.resultSummary();
    expect(summary.stars).toBe(3);
    expect(summary.detail).toBe('Has pintado el mandala «Flor» entero, con 5 secciones.');
  });

  it('la pantalla final usa la frase propia del motor y los demás motores no cambian', () => {
    const engine = startEngine(ColoringEngine, 'coloring', rounds());
    open();
    [0, 1, 2, 3, 4].forEach(tapSec);
    document.getElementById('next-round').click();
    expect(document.querySelector('.results-detail').textContent).toBe('Has pintado el mandala «Flor» entero, con 5 secciones.');
    expect(engine.roundIndex).toBe(1);
    const sudoku = startEngine(SudokuEngine, 'sudoku', [{
      prompt: 'S', say: 'S', explanation: 'E', size: 4, box: [2, 2],
      puzzle: [[1, 2, 3, 4], [3, 4, 1, 2], [2, 1, 4, 3], [4, 3, 2, 1]],
      solution: [[1, 2, 3, 4], [3, 4, 1, 2], [2, 1, 4, 3], [4, 3, 2, 1]],
      symbols: null, mistakesAllowed: 0, texts: { wrong: 'w', hint: 'h', idle: 'i', given: 'g' }
    }]);
    sudoku.firstTryCorrect = 1;
    expect(sudoku.resultSummary().detail).toBe('Has acertado 1 de 1 retos a la primera.');
  });

  it('se pinta con el teclado: Intro pinta y las flechas pasan de sección', () => {
    startEngine(ColoringEngine, 'coloring', rounds());
    open();
    const key = (el, k) => el.dispatchEvent(new window.KeyboardEvent('keydown', { key: k, bubbles: true }));
    key(sec(0), 'Enter');
    expect(sec(0).classList.contains('is-painted')).toBe(true);
    key(sec(0), 'ArrowRight');
    expect(sec(1).getAttribute('tabindex')).toBe('0');
    expect(sec(0).getAttribute('tabindex')).toBe('-1');
  });
});

describe('Generador de mandalas', () => {
  const data = readGameData('mandalas');
  const cfg = data.config.coloring;

  it('construye secciones con ids únicos y sin huecos (las áreas suman el círculo)', () => {
    const defs = [
      { center: 0.3, rings: [{ radius: 1, petals: 6, shape: 'sector' }] },
      { center: 0.2, rings: [{ radius: 0.6, petals: 8, shape: 'petal', dots: true }, { radius: 1, petals: 8, shape: 'wave', twist: 0.3 }] }
    ];
    defs.forEach(def => {
      const s = buildMandala(def).sections;
      expect(new Set(s.map(x => x.id)).size).toBe(s.length);
      const total = s.reduce((a, x) => a + x.area, 0);
      const circle = Math.PI * MANDALA_R * MANDALA_R;
      expect(Math.abs(total - circle) / circle < 0.01).toBe(true);
    });
  });

  it('con contorno (polígono, estrella, festón) las secciones cubren la figura sin huecos', () => {
    const outlines = [
      { type: 'polygon', sides: 4, turn: 0.5 },
      { type: 'star', points: 5, inner: 0.55 },
      { type: 'scallop', bumps: 8, depth: 0.2 }
    ];
    outlines.forEach(outline => {
      const def = { center: 0.25, outline, rings: [{ radius: 0.6, petals: 8, shape: 'petal', dots: true }, { radius: 1, petals: 8, shape: 'sector' }] };
      const s = buildMandala(def).sections;
      const total = s.reduce((a, x) => a + x.area, 0);
      // área de la figura por integración polar: ½ ∫ (R·f(a))² da
      const { f } = mandalaOutline(outline), N = 20000;
      let figure = 0;
      for (let k = 0; k < N; k++) figure += 0.5 * Math.pow(MANDALA_R * f((k + 0.5) * 2 * Math.PI / N), 2) * 2 * Math.PI / N;
      expect(Math.abs(total - figure) / figure < 0.01).toBe(true);
      // la figura no se sale del lienzo y no es un círculo
      expect(Math.abs(figure - Math.PI * MANDALA_R * MANDALA_R) / figure > 0.05).toBe(true);
    });
  });

  it('cada mandala de cada curso tiene las secciones de su nivel y ninguna demasiado pequeña', () => {
    MandalasGame.courses.forEach(course => {
      const lvl = cfg.byCourse[course];
      const mine = data.mandalas.filter(m => m.courses.includes(course));
      expect(mine.length >= 12).toBe(true);
      mine.forEach(m => {
        const s = buildMandala(m).sections;
        expect(s.length >= lvl.minSections && s.length <= lvl.maxSections).toBe(true);
        expect(Math.min(...s.map(x => x.thickness)) >= lvl.minSectionSize).toBe(true);
      });
    });
  });

  it('cada partida ofrece una galería de 6 mandalas distintos del curso y los colores del nivel', () => {
    MandalasGame.courses.forEach(course => {
      const r = generateColoringRounds(data, course)[0];
      expect(r.options.length).toBe(6);
      expect(new Set(r.options.map(o => o.id)).size).toBe(6);
      expect(r.palette.length).toBe(cfg.byCourse[course].colors);
    });
  });
});
