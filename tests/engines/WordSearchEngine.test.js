/**
 * Tests del motor WordSearchEngine y del generador de sopas de letras.
 * Usa startEngine() de QuizEngine.test.js.
 */
describe('WordSearchEngine', () => {
  // Cuadrícula 4×4 con SOL (fila 0, →), MAR (columna 3, ↓) y PAN (diagonal ↘)
  const rounds = () => [{
    prompt: 'Busca', say: 'Busca', explanation: 'Has encontrado mar, pan y sol.',
    theme: { id: 't', title: 'Tema', img: '' },
    size: 4,
    grid: [
      ['S', 'O', 'L', 'M'],
      ['X', 'P', 'Z', 'A'],
      ['Q', 'J', 'A', 'R'],
      ['K', 'W', 'B', 'N']
    ],
    words: [
      { word: 'mar', key: 'MAR', label: 'MAR', cells: [[0, 3], [1, 3], [2, 3]] },
      { word: 'pan', key: 'PAN', label: 'PAN', cells: [[1, 1], [2, 2], [3, 3]] },
      { word: 'sol', key: 'SOL', label: 'SOL', cells: [[0, 0], [0, 1], [0, 2]] }
    ],
    texts: { found: '¡Bien! Has encontrado {word}.', wrong: 'No es una palabra de la lista.', hint: 'Mira la letra que brilla.' }
  }];
  const cell = (r, c) => document.querySelector(`.ws-cell[data-r="${r}"][data-c="${c}"]`);
  const tapLine = (a, b) => { cell(...a).click(); cell(...b).click(); };

  it('está registrado para el modo "wordsearch"', () => {
    expect(ENGINES.wordsearch).toBe(WordSearchEngine);
  });

  it('pinta la cuadrícula y la lista de palabras', () => {
    startEngine(WordSearchEngine, 'wordsearch', rounds());
    expect(document.querySelectorAll('.ws-cell').length).toBe(16);
    expect(document.querySelectorAll('.ws-word').length).toBe(3);
    expect(document.querySelector('.ws-grid').classList.contains('ws-size-4')).toBe(true);
  });

  it('encontrar una palabra la marca en la cuadrícula, la tacha en la lista y avisa', () => {
    startEngine(WordSearchEngine, 'wordsearch', rounds());
    tapLine([0, 0], [0, 2]);
    [[0, 0], [0, 1], [0, 2]].forEach(p => expect(cell(...p).classList.contains('is-found')).toBe(true));
    expect(document.querySelector('.ws-word[data-word="SOL"]').classList.contains('is-found')).toBe(true);
    expect(document.getElementById('ws-toast').textContent).toContain('SOL');
    expect(document.getElementById('ws-count').textContent).toContain('1 de 3');
    expect(!!document.querySelector('.feedback--ok')).toBe(false);
  });

  it('vale seleccionar la palabra de la última letra a la primera', () => {
    startEngine(WordSearchEngine, 'wordsearch', rounds());
    tapLine([2, 3], [0, 3]);
    expect(document.querySelector('.ws-word[data-word="MAR"]').classList.contains('is-found')).toBe(true);
  });

  it('encontrar todas a la primera completa la ronda con acierto', () => {
    const engine = startEngine(WordSearchEngine, 'wordsearch', rounds());
    tapLine([0, 0], [0, 2]);
    tapLine([0, 3], [2, 3]);
    tapLine([1, 1], [3, 3]);
    expect(!!document.querySelector('.feedback--ok')).toBe(true);
    expect(engine.firstTryCorrect).toBe(1);
    expect(document.getElementById('ws-hint').disabled).toBe(true);
  });

  it('una selección que no es palabra cuenta como fallo y da pista', () => {
    const engine = startEngine(WordSearchEngine, 'wordsearch', rounds());
    tapLine([3, 0], [3, 2]);
    expect(!!document.querySelector('.feedback--hint')).toBe(true);
    expect(engine.attemptsThisRound).toBe(1);
    tapLine([0, 0], [0, 2]);
    tapLine([0, 3], [2, 3]);
    tapLine([1, 1], [3, 3]);
    expect(engine.firstTryCorrect).toBe(0);
  });

  it('seleccionar solo parte de una palabra no la marca', () => {
    const engine = startEngine(WordSearchEngine, 'wordsearch', rounds());
    tapLine([0, 0], [0, 1]);
    expect(document.querySelectorAll('.ws-cell.is-found').length).toBe(0);
    expect(engine.attemptsThisRound).toBe(0);
  });

  it('la línea se ajusta a la recta más cercana', () => {
    const engine = startEngine(WordSearchEngine, 'wordsearch', rounds());
    expect(JSON.stringify(engine.snapLine([0, 0], [0, 3]))).toBe('[[0,0],[0,1],[0,2],[0,3]]');
    expect(JSON.stringify(engine.snapLine([0, 0], [3, 2]))).toBe('[[0,0],[1,1],[2,2],[3,3]]');
    expect(JSON.stringify(engine.snapLine([3, 0], [0, 0]))).toBe('[[3,0],[2,0],[1,0],[0,0]]');
  });

  it('la pista ilumina la primera letra de una palabra y la ronda ya no cuenta a la primera', () => {
    const engine = startEngine(WordSearchEngine, 'wordsearch', rounds());
    document.getElementById('ws-hint').click();
    expect(cell(0, 3).classList.contains('is-hint')).toBe(true);
    expect(engine.attemptsThisRound).toBe(1);
  });
});

describe('Generador de sopas de letras', () => {
  const level = { size: 8, words: 6, directions: ['E', 'S', 'SE'] };

  it('wordSearchKey quita tildes y diéresis pero conserva la Ñ', () => {
    expect(wordSearchKey('Árbol')).toBe('ARBOL');
    expect(wordSearchKey('pingüino')).toBe('PINGUINO');
    expect(wordSearchKey('piña')).toBe('PIÑA');
    expect(wordSearchKey('cigüeña')).toBe('CIGUEÑA');
  });

  it('coloca cada palabra una sola vez, en línea recta y en las direcciones permitidas', () => {
    const keys = ['GATO', 'PERRO', 'CABALLO', 'OVEJA', 'TIGRE', 'CEBRA'];
    for (let i = 0; i < 60; i++) {
      const built = buildWordSearch(keys, level);
      expect(!!built).toBe(true);
      expect(built.grid.length).toBe(8);
      built.grid.forEach(row => { expect(row.length).toBe(8); row.forEach(ch => expect(/^[A-ZÑ]$/.test(ch)).toBe(true)); });
      built.placed.forEach(p => {
        expect(p.cells.map(([r, c]) => built.grid[r][c]).join('')).toBe(p.key);
        const [dr, dc] = [p.cells[1][0] - p.cells[0][0], p.cells[1][1] - p.cells[0][1]];
        expect(['0,1', '1,0', '1,1'].includes(`${dr},${dc}`)).toBe(true);
      });
      keys.forEach(k => expect(wordSearchOccurrences(built.grid, k).length).toBe(1));
    }
  });

  it('solo usa la Ñ de relleno si el curso la tiene', () => {
    for (let i = 0; i < 40; i++) {
      const built = buildWordSearch(['SOL', 'MAR'], { size: 8, words: 2, directions: ['E', 'S'] });
      expect(built.grid.some(row => row.includes('Ñ'))).toBe(false);
    }
  });

  it('acepta un generador aleatorio propio (resultado reproducible)', () => {
    const seeded = seed => () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
    const a = buildWordSearch(['GATO', 'PERRO', 'OVEJA'], level, seeded(42));
    const b = buildWordSearch(['GATO', 'PERRO', 'OVEJA'], level, seeded(42));
    expect(JSON.stringify(a)).toBe(JSON.stringify(b));
  });
});
