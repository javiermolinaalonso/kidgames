/**
 * Tests del motor MemoryEngine y del generador de memory.
 * Usa startEngine() de QuizEngine.test.js.
 */
describe('MemoryEngine', () => {
  // carta de imagen: las dos cartas de una pareja son la misma
  const pair = (id, label) => { const c = { html: `<span class="mem-img"><span class="emoji-img" data-id="${id}"></span></span>`, label }; return { id, a: c, b: c, say: label }; };
  // 3 parejas; cartas en este orden: A0 B1 A1 B0 A2 B2
  const rounds = (extra = {}) => [{
    prompt: 'Busca las parejas de animales iguales.', say: 'Memory', explanation: 'Muy bien.',
    pairs: [pair('gato', 'Gato'), pair('perro', 'Perro'), pair('vaca', 'Vaca')],
    cards: [{ pair: 0, side: 'a' }, { pair: 1, side: 'b' }, { pair: 1, side: 'a' }, { pair: 0, side: 'b' }, { pair: 2, side: 'a' }, { pair: 2, side: 'b' }],
    columns: 3, preview: 0, stars: [1.5, 2.5],
    texts: { pairs: 'Parejas: {found} de {total}', tries: 'Intentos: {tries}', found: 'Parejas encontradas', preview: 'Mira', detail: 'Has encontrado las {total} parejas en {tries} intentos.' },
    ...extra
  }];
  const el = i => document.querySelector(`.mem-card[data-i="${i}"]`);
  const tap = (...ids) => ids.forEach(i => el(i).click());

  it('está registrado para el modo "memory"', () => {
    expect(ENGINES.memory).toBe(MemoryEngine);
  });

  it('pinta las cartas boca abajo, iguales por detrás y con aria-label', () => {
    startEngine(MemoryEngine, 'memory', rounds());
    expect(document.querySelectorAll('.mem-card').length).toBe(6);
    expect(document.querySelectorAll('.mem-card.is-up').length).toBe(0);
    expect(el(0).getAttribute('aria-label')).toBe('Carta 1, boca abajo');
    expect(document.getElementById('mem-pairs').textContent).toBe('Parejas: 0 de 3');
    expect(document.getElementById('mem-tries').textContent).toBe('Intentos: 0');
  });

  it('una pareja se queda descubierta, suma al contador y aparece en las encontradas', () => {
    const engine = startEngine(MemoryEngine, 'memory', rounds());
    tap(0);
    expect(el(0).classList.contains('is-up')).toBe(true);
    expect(el(0).getAttribute('aria-label')).toBe('Carta 1: Gato');
    // la cara de la carta es solo imagen, sin texto
    expect(el(0).querySelector('.mem-front').textContent.trim()).toBe('');
    tap(3);
    expect(el(0).classList.contains('is-matched')).toBe(true);
    expect(el(3).classList.contains('is-matched')).toBe(true);
    expect(document.getElementById('mem-pairs').textContent).toBe('Parejas: 1 de 3');
    expect(document.getElementById('mem-tries').textContent).toBe('Intentos: 1');
    expect(document.getElementById('mem-found').hidden).toBe(false);
    expect(document.querySelector('#mem-found-list .mem-mini').getAttribute('aria-label')).toBe('Gato');
    expect(engine.attemptsThisRound).toBe(0);
  });

  it('dos cartas que no son pareja se marcan, bloquean el tablero y se tapan al tocar otra', () => {
    const engine = startEngine(MemoryEngine, 'memory', rounds());
    tap(0, 1);
    expect(el(0).classList.contains('is-miss')).toBe(true);
    expect(el(1).classList.contains('is-up')).toBe(true);
    // mientras tanto no se puede levantar una tercera
    tap(4);
    expect(el(4).classList.contains('is-up')).toBe(false);
    expect(el(0).classList.contains('is-up')).toBe(false);
    expect(el(1).classList.contains('is-miss')).toBe(false);
    expect(engine.tries).toBe(1);
    // equivocarse en un memory no es un fallo
    expect(engine.attemptsThisRound).toBe(0);
  });

  it('tocar dos veces la misma carta no cuenta como intento', () => {
    const engine = startEngine(MemoryEngine, 'memory', rounds());
    tap(0, 0);
    expect(engine.tries).toBe(0);
    expect(engine.up.length).toBe(1);
  });

  it('con vista previa se ven todas las cartas y tocar una la termina', () => {
    startEngine(MemoryEngine, 'memory', rounds({ preview: 5 }));
    expect(document.querySelectorAll('.mem-card.is-up').length).toBe(6);
    expect(document.getElementById('mem-board').classList.contains('is-preview')).toBe(true);
    tap(2);
    expect(document.querySelectorAll('.mem-card.is-up').length).toBe(0);
    tap(2);
    expect(el(2).classList.contains('is-up')).toBe(true);
  });

  it('al encontrar todas las parejas termina la ronda', () => {
    startEngine(MemoryEngine, 'memory', rounds());
    tap(0, 3, 1, 2, 4, 5);
    expect(!!document.querySelector('.feedback--ok')).toBe(true);
    expect(document.getElementById('mem-board').classList.contains('is-done')).toBe(true);
  });

  it('las estrellas dependen de los intentos frente a las parejas (umbrales del curso)', () => {
    let engine = startEngine(MemoryEngine, 'memory', rounds());
    tap(0, 3, 1, 2, 4, 5);
    expect(engine.resultSummary().stars).toBe(3);
    expect(engine.resultSummary().detail).toBe('Has encontrado las 3 parejas en 3 intentos.');

    engine = startEngine(MemoryEngine, 'memory', rounds());
    // 3 fallos + 3 aciertos = 6 intentos: 6 > 4,5 (3★) pero ≤ 7,5 (2★)
    tap(0, 1); tap(0); tap(0, 2); tap(0); tap(0, 4); tap(0);
    tap(0, 3, 1, 2, 4, 5);
    expect(engine.tries).toBe(6);
    expect(engine.resultSummary().stars).toBe(2);
  });

  it('los demás motores siguen calculando las estrellas por aciertos a la primera', () => {
    const engine = startEngine(SudokuEngine, 'sudoku', [{
      prompt: 'S', say: 'S', explanation: 'E', size: 4, box: [2, 2],
      puzzle: [[1, 2, 3, 4], [3, 4, 1, 2], [2, 1, 4, 3], [4, 3, 2, 0]],
      solution: [[1, 2, 3, 4], [3, 4, 1, 2], [2, 1, 4, 3], [4, 3, 2, 1]],
      symbols: null, mistakesAllowed: 0, texts: { wrong: 'w', hint: 'h', idle: 'i', given: 'g' }
    }]);
    expect(engine.resultSummary().stars).toBe(1);
    engine.firstTryCorrect = 1;
    expect(engine.resultSummary().stars).toBe(3);
    expect(engine.resultSummary().detail).toBe('Has acertado 1 de 1 retos a la primera.');
  });

  it('se mueve entre cartas con las flechas', () => {
    startEngine(MemoryEngine, 'memory', rounds());
    el(0).focus();
    el(0).dispatchEvent(new window.KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    expect(document.activeElement).toBe(el(1));
  });
});

describe('Generador de memory', () => {
  const seeded = seed => () => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; };
  const data = readGameData('memory');

  it('cada curso genera un memory de imágenes iguales: sus parejas, sin texto y sin imágenes repetidas', () => {
    MemoryGame.courses.forEach(course => {
      const level = data.config.memory.byCourse[course];
      for (let i = 0; i < 5; i++) {
        const rounds = generateMemoryRounds(data, course);
        expect(rounds.length).toBe(1);
        const r = rounds[0];
        expect(r.pairs.length).toBe(level.pairs);
        expect(r.cards.length).toBe(level.pairs * 2);
        expect(r.preview).toBe(level.preview);
        // las dos cartas de cada pareja son la misma imagen, y ninguna imagen se repite entre parejas
        expect(new Set(r.pairs.map(p => p.a.html)).size).toBe(r.pairs.length);
        r.pairs.forEach(p => {
          expect(p.b.html).toBe(p.a.html);
          expect(p.a.html).toContain('mem-img');
          expect(p.a.html.replace(/<[^>]*>/g, '').trim()).toBe('');
          expect(p.a.label.length).toBeGreaterThan(0);
        });
        // cada pareja aparece exactamente dos veces en el tablero
        r.pairs.forEach((p, k) => expect(r.cards.filter(c => c.pair === k).length).toBe(2));
        expect(/\{|\}|undefined/.test(r.prompt + r.say + r.explanation + JSON.stringify(r.pairs.map(p => p.say + p.a.html)))).toBe(false);
      }
    });
  });

  it('acepta un generador aleatorio propio (resultado reproducible)', () => {
    const a = generateMemoryRounds(data, 'p4', seeded(3));
    const b = generateMemoryRounds(data, 'p4', seeded(3));
    expect(JSON.stringify(a)).toBe(JSON.stringify(b));
  });
});
