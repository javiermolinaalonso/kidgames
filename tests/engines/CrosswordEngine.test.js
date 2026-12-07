/**
 * Tests del motor CrosswordEngine y del generador de crucigramas.
 * Usa startEngine() de QuizEngine.test.js.
 */
describe('CrosswordEngine', () => {
  // G A T O     1 horizontal: GATO · 1 vertical: GAL · 2 vertical: OSO
  // A . . S
  // L . . O
  const rounds = (extra = {}) => [{
    prompt: 'Crucigrama: Prueba', say: 'Crucigrama', explanation: 'Muy bien.',
    rows: 3, cols: 4,
    grid: [['G', 'A', 'T', 'O'], ['A', null, null, 'S'], ['L', null, null, 'O']],
    words: [
      { number: 1, dir: 'across', row: 0, col: 0, answer: 'GATO', word: 'gato', clue: 'Animal que maúlla', img: '' },
      { number: 1, dir: 'down', row: 0, col: 0, answer: 'GAL', word: 'gal', clue: 'Tres letras', img: '' },
      { number: 2, dir: 'down', row: 0, col: 3, answer: 'OSO', word: 'oso', clue: 'Animal grande y peludo', img: '' }
    ],
    clueMode: 'text', enye: false, mistakesAllowed: 0,
    texts: { wrong: 'Revisa las letras en rojo.', hint: 'Te ayudo.', solved: '¡Bien!', across: 'Horizontales', down: 'Verticales', listen: 'Escuchar', idle: 'Toca una casilla' },
    ...extra
  }];
  const cell = (r, c) => document.querySelector(`.cw-cell[data-r="${r}"][data-c="${c}"]`);
  const letter = (r, c) => cell(r, c).querySelector('.cw-letter').textContent;
  const key = k => document.querySelector(`.cw-key[data-key="${k}"]`);
  const typeWord = text => text.split('').forEach(ch => key(ch).click());
  const clue = i => document.querySelector(`.cw-clue[data-word="${i}"]`);

  it('está registrado para el modo "crossword"', () => {
    expect(ENGINES.crossword).toBe(CrosswordEngine);
  });

  it('pinta casillas, casillas negras, números y las dos listas de pistas', () => {
    startEngine(CrosswordEngine, 'crossword', rounds());
    expect(document.querySelectorAll('.cw-cell').length).toBe(8);
    expect(document.querySelectorAll('.cw-block').length).toBe(4);
    expect(cell(0, 0).querySelector('.cw-num').textContent).toBe('1');
    expect(cell(0, 3).querySelector('.cw-num').textContent).toBe('2');
    expect(document.querySelectorAll('.cw-group').length).toBe(2);
    expect(document.querySelectorAll('.cw-clue').length).toBe(3);
  });

  it('el teclado lleva la Ñ solo si el curso la usa', () => {
    startEngine(CrosswordEngine, 'crossword', rounds());
    expect(!!key('Ñ')).toBe(false);
    expect(!!key('Backspace')).toBe(true);
    startEngine(CrosswordEngine, 'crossword', rounds({ enye: true }));
    expect(!!key('Ñ')).toBe(true);
  });

  it('tocar una casilla selecciona su palabra y tocar otra vez un cruce cambia de dirección', () => {
    const engine = startEngine(CrosswordEngine, 'crossword', rounds());
    cell(0, 1).click();
    expect(engine.current).toBe(0);
    expect(cell(0, 3).classList.contains('is-word')).toBe(true);
    expect(cell(1, 0).classList.contains('is-word')).toBe(false);
    expect(clue(0).classList.contains('is-current')).toBe(true);
    cell(0, 0).click();
    expect(engine.current).toBe(0);
    cell(0, 0).click();
    expect(engine.current).toBe(1);
    expect(cell(2, 0).classList.contains('is-word')).toBe(true);
    expect(clue(1).classList.contains('is-current')).toBe(true);
  });

  it('tocar una pista selecciona su palabra y pone el cursor en su primera casilla', () => {
    const engine = startEngine(CrosswordEngine, 'crossword', rounds());
    clue(2).click();
    expect(engine.current).toBe(2);
    expect(cell(0, 3).classList.contains('is-cursor')).toBe(true);
    expect(document.getElementById('cw-current-clue').textContent).toContain('Animal grande');
  });

  it('al escribir avanza el cursor y una palabra correcta se queda fija en verde y se tacha', () => {
    const engine = startEngine(CrosswordEngine, 'crossword', rounds());
    cell(0, 0).click();
    key('G').click();
    expect(letter(0, 0)).toBe('G');
    expect(cell(0, 1).classList.contains('is-cursor')).toBe(true);
    typeWord('ATO');
    [0, 1, 2, 3].forEach(c => expect(cell(0, c).classList.contains('is-solved')).toBe(true));
    expect(clue(0).classList.contains('is-solved')).toBe(true);
    expect(clue(0).querySelector('.cw-clue-answer').textContent).toBe('gato');
    expect(engine.attemptsThisRound).toBe(0);
    // pasa sola a la siguiente palabra sin resolver
    expect(engine.current).toBe(1);
  });

  it('las letras de una palabra resuelta ayudan en las que se cruzan', () => {
    const engine = startEngine(CrosswordEngine, 'crossword', rounds());
    cell(0, 0).click();
    typeWord('GATO');
    clue(2).click();
    expect(cell(1, 3).classList.contains('is-cursor')).toBe(true);
    typeWord('SO');
    expect(engine.solved.has(2)).toBe(true);
    expect(letter(0, 3)).toBe('O');
  });

  it('una palabra mal escrita marca en rojo solo las letras equivocadas y cuenta como fallo', () => {
    const engine = startEngine(CrosswordEngine, 'crossword', rounds());
    cell(0, 0).click();
    typeWord('GAPO');
    expect(cell(0, 2).classList.contains('is-wrong')).toBe(true);
    expect(cell(0, 1).classList.contains('is-wrong')).toBe(false);
    expect(engine.solved.has(0)).toBe(false);
    expect(document.querySelector('.feedback--hint').textContent).toContain('Revisa las letras en rojo');
    expect(engine.attemptsThisRound).toBe(1);
    // el cursor vuelve a la letra equivocada y se puede corregir
    expect(cell(0, 2).classList.contains('is-cursor')).toBe(true);
    key('T').click();
    expect(engine.solved.has(0)).toBe(true);
  });

  it('los fallos dentro del margen del curso no quitan el acierto a la primera', () => {
    const engine = startEngine(CrosswordEngine, 'crossword', rounds({ mistakesAllowed: 1 }));
    cell(0, 0).click();
    typeWord('GAPO');
    expect(engine.attemptsThisRound).toBe(0);
    key('T').click();
    clue(2).click();
    typeWord('SA');
    expect(engine.attemptsThisRound).toBe(1);
  });

  it('borrar quita la letra de la casilla o la anterior', () => {
    const engine = startEngine(CrosswordEngine, 'crossword', rounds());
    cell(0, 0).click();
    typeWord('GA');
    key('Backspace').click();
    expect(letter(0, 1)).toBe('');
    expect(cell(0, 1).classList.contains('is-cursor')).toBe(true);
    expect(engine.entries[0][0]).toBe('G');
  });

  it('funciona con el teclado físico: letras, retroceso y Tab', () => {
    const engine = startEngine(CrosswordEngine, 'crossword', rounds());
    cell(0, 0).click();
    const press = k => cell(0, 0).dispatchEvent(new window.KeyboardEvent('keydown', { key: k, bubbles: true }));
    press('g');
    press('á');
    expect(engine.entries[0][0]).toBe('G');
    expect(engine.entries[0][1]).toBe('A');
    press('Backspace');
    expect(engine.entries[0][1]).toBe('');
    press('Tab');
    expect(engine.current).toBe(1);
  });

  it('la pista revela una letra y la ronda ya no cuenta a la primera', () => {
    const engine = startEngine(CrosswordEngine, 'crossword', rounds());
    cell(0, 2).click();
    document.getElementById('cw-hint').click();
    expect(letter(0, 2)).toBe('T');
    expect(cell(0, 2).classList.contains('is-hinted')).toBe(true);
    expect(engine.attemptsThisRound).toBe(1);
  });

  it('completar todas las palabras sin fallos termina la ronda con acierto', () => {
    const engine = startEngine(CrosswordEngine, 'crossword', rounds());
    cell(0, 0).click();
    typeWord('GATO');
    clue(1).click();
    typeWord('AL');
    clue(2).click();
    typeWord('SO');
    expect(!!document.querySelector('.feedback--ok')).toBe(true);
    expect(engine.firstTryCorrect).toBe(1);
    expect(document.getElementById('cw-board').classList.contains('is-done')).toBe(true);
  });

  it('con dibujos, las pistas muestran la imagen y hay botón para escuchar la palabra', () => {
    const r = rounds({ clueMode: 'image' });
    r[0].words.forEach(w => { w.img = '<img class="emoji-img" src="x.png" alt="">'; });
    startEngine(CrosswordEngine, 'crossword', r);
    expect(document.querySelectorAll('.cw-clue .cw-clue-img img').length).toBe(3);
    expect(document.querySelectorAll('.cw-clue .cw-clue-text').length).toBe(0);
    expect(!!document.getElementById('cw-listen')).toBe(true);
  });
});

describe('Generador de crucigramas', () => {
  const seeded = seed => () => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; };
  // Todas las tiras de 2 o más letras seguidas (horizontales y verticales) de la cuadrícula
  const runs = grid => {
    const out = [];
    const scan = (get, a, b) => {
      for (let i = 0; i < a; i++) {
        let word = '';
        for (let j = 0; j <= b; j++) {
          const ch = j < b ? get(i, j) : null;
          if (ch) word += ch;
          else { if (word.length > 1) out.push(word); word = ''; }
        }
      }
    };
    scan((r, c) => grid[r][c], grid.length, grid[0].length);
    scan((c, r) => grid[r][c], grid[0].length, grid.length);
    return out.sort();
  };
  const connected = built => {
    const n = built.placed.length, seen = new Set([0]), stack = [0];
    const cellsOf = p => Array.from({ length: p.key.length }, (_, k) => p.dir === 'across' ? `${p.row},${p.col + k}` : `${p.row + k},${p.col}`);
    while (stack.length) {
      const a = cellsOf(built.placed[stack.pop()]);
      built.placed.forEach((p, i) => {
        if (!seen.has(i) && cellsOf(p).some(k => a.includes(k))) { seen.add(i); stack.push(i); }
      });
    }
    return seen.size === n;
  };

  it('coloca las palabras conectadas, sin palabras accidentales y dentro del tamaño', () => {
    const keys = ['GATO', 'PERRO', 'RATON', 'TORTUGA', 'OVEJA', 'CABALLO', 'CONEJO', 'ERIZO', 'TIGRE', 'CEBRA'];
    for (let s = 1; s <= 20; s++) {
      const built = buildCrossword(keys, 7, 10, seeded(s));
      expect(!!built).toBe(true);
      expect(built.placed.length).toBe(7);
      expect(built.rows <= 10 && built.cols <= 10).toBe(true);
      expect(runs(built.grid).join()).toBe(built.placed.map(p => p.key).sort().join());
      expect(connected(built)).toBe(true);
    }
  });

  it('acepta un generador aleatorio propio (resultado reproducible)', () => {
    const keys = ['GATO', 'PERRO', 'RATON', 'TORTUGA', 'OVEJA', 'CABALLO'];
    const a = buildCrossword(keys, 5, 9, seeded(7));
    const b = buildCrossword(keys, 5, 9, seeded(7));
    expect(JSON.stringify(a)).toBe(JSON.stringify(b));
  });

  it('numera en orden de lectura y una casilla que empieza dos palabras lleva un solo número', () => {
    const numbered = numberCrossword([
      { key: 'OSO', row: 0, col: 3, dir: 'down' },
      { key: 'GATO', row: 0, col: 0, dir: 'across' },
      { key: 'GAL', row: 0, col: 0, dir: 'down' },
      { key: 'LUZ', row: 2, col: 0, dir: 'across' }
    ]);
    expect(numbered.map(p => p.number).join()).toBe('2,1,1,3');
  });
});
