/**
 * Tests del motor SudokuEngine y del generador de sudokus.
 * Usa startEngine() de QuizEngine.test.js.
 */
describe('SudokuEngine', () => {
  // Solución:      Tablero (0 = vacía): (0,3) admite 3 y 4 (la buena es 4)
  // 1 2 3 4        1 0 0 0
  // 3 4 1 2        0 0 1 2
  // 2 1 4 3        2 1 0 0
  // 4 3 2 1        0 0 2 1
  const solution = [[1, 2, 3, 4], [3, 4, 1, 2], [2, 1, 4, 3], [4, 3, 2, 1]];
  const rounds = (extra = {}) => [{
    prompt: 'Sudoku', say: 'Sudoku', explanation: 'Sin repetir.',
    size: 4, box: [2, 2],
    puzzle: [[1, 0, 0, 0], [0, 0, 1, 2], [2, 1, 0, 0], [0, 0, 2, 1]],
    solution, symbols: null, mistakesAllowed: 0,
    texts: { wrong: 'No encaja.', hint: 'Te ayudo.', idle: 'Toca una casilla vacía', given: 'Ya viene puesta', conflict: { row: 'Ya hay un {value} en esta fila.', col: 'Ya hay un {value} en esta columna.', box: 'Ya hay un {value} en este bloque.' } },
    ...extra
  }];
  const cell = (r, c) => document.querySelector(`.sdk-cell[data-r="${r}"][data-c="${c}"]`);
  const key = v => document.querySelector(`.sdk-key[data-value="${v}"]`);
  const solveAll = () => solution.forEach((row, r) => row.forEach((v, c) => {
    if (!cell(r, c).dataset.value) { cell(r, c).click(); key(v).click(); }
  }));

  it('está registrado para el modo "sudoku"', () => {
    expect(ENGINES.sudoku).toBe(SudokuEngine);
  });

  it('sin casilla seleccionada el teclado está desactivado', () => {
    startEngine(SudokuEngine, 'sudoku', rounds());
    expect(document.querySelectorAll('.sdk-key').length).toBe(4);
    expect(Array.from(document.querySelectorAll('.sdk-key')).every(k => k.disabled)).toBe(true);
    expect(document.getElementById('sdk-status').textContent).toContain('Toca');
  });

  it('al seleccionar se resaltan fila, columna y bloque', () => {
    startEngine(SudokuEngine, 'sudoku', rounds());
    cell(0, 1).click();
    expect(cell(0, 1).classList.contains('is-selected')).toBe(true);
    expect(cell(0, 3).classList.contains('is-peer')).toBe(true);
    expect(cell(3, 1).classList.contains('is-peer')).toBe(true);
    expect(cell(1, 0).classList.contains('is-peer')).toBe(true);
    expect(cell(2, 2).classList.contains('is-peer')).toBe(false);
  });

  it('sin la ayuda de disponibles, todos los números se pueden pulsar y se ven igual', () => {
    startEngine(SudokuEngine, 'sudoku', rounds());
    cell(0, 3).click();
    [1, 2, 3, 4].forEach(v => {
      expect(key(v).disabled).toBe(false);
      expect(key(v).classList.contains('is-available')).toBe(true);
      expect(key(v).classList.contains('is-unavailable')).toBe(false);
    });
  });

  it('un número repetido se retira, cuenta como fallo y señala la casilla con la que choca', () => {
    const engine = startEngine(SudokuEngine, 'sudoku', rounds());
    cell(0, 3).click();
    key(1).click();
    expect(engine.grid[0][3]).toBe(0);
    expect(cell(0, 3).classList.contains('is-wrong')).toBe(true);
    expect(cell(0, 0).classList.contains('is-conflict')).toBe(true);
    expect(document.querySelector('.feedback--hint').textContent).toContain('Ya hay un 1 en esta fila');
    expect(engine.attemptsThisRound).toBe(1);
    key(2).click();
    expect(cell(1, 3).classList.contains('is-conflict')).toBe(true);
    expect(document.querySelector('.feedback--hint').textContent).toContain('en esta columna');
  });

  it('con la ayuda showAvailable, solo están disponibles los números que no están en la fila, la columna ni el bloque', () => {
    startEngine(SudokuEngine, 'sudoku', rounds({ showAvailable: true }));
    cell(0, 3).click();
    [3, 4].forEach(v => {
      expect(key(v).disabled).toBe(false);
      expect(key(v).classList.contains('is-available')).toBe(true);
    });
    [1, 2].forEach(v => {
      expect(key(v).disabled).toBe(true);
      expect(key(v).classList.contains('is-unavailable')).toBe(true);
    });
    cell(0, 1).click();
    expect([2, 3, 4].every(v => !key(v).disabled)).toBe(true);
    expect(key(1).disabled).toBe(true);
  });

  it('las casillas que vienen puestas no se pueden cambiar', () => {
    startEngine(SudokuEngine, 'sudoku', rounds());
    cell(1, 2).click();
    expect(Array.from(document.querySelectorAll('.sdk-key')).every(k => k.disabled)).toBe(true);
    expect(document.getElementById('sdk-status').textContent).toContain('Ya viene');
  });

  it('un número correcto se coloca y actualiza los disponibles de las demás casillas (con ayuda)', () => {
    startEngine(SudokuEngine, 'sudoku', rounds({ showAvailable: true }));
    cell(0, 2).click();
    expect(key(4).disabled).toBe(false);
    cell(0, 3).click();
    key(4).click();
    expect(cell(0, 3).dataset.value).toBe('4');
    expect(cell(0, 3).classList.contains('is-filled')).toBe(true);
    cell(0, 2).click();
    expect(key(4).disabled).toBe(true);
    expect(key(3).disabled).toBe(false);
  });

  it('un número que no repite pero no es el correcto no se queda y cuenta como fallo', () => {
    const engine = startEngine(SudokuEngine, 'sudoku', rounds());
    cell(0, 3).click();
    key(3).click();
    expect(cell(0, 3).dataset.value).toBe('');
    expect(document.querySelectorAll('.sdk-cell.is-conflict').length).toBe(0);
    expect(document.querySelector('.feedback--hint').textContent).toContain('No encaja');
    expect(cell(0, 3).classList.contains('is-wrong')).toBe(true);
    expect(engine.grid[0][3]).toBe(0);
    expect(!!document.querySelector('.feedback--hint')).toBe(true);
    expect(engine.attemptsThisRound).toBe(1);
  });

  it('los fallos dentro del margen del curso no quitan el acierto a la primera', () => {
    const engine = startEngine(SudokuEngine, 'sudoku', rounds({ mistakesAllowed: 1 }));
    cell(0, 3).click(); key(3).click();
    expect(engine.attemptsThisRound).toBe(0);
    solveAll();
    expect(!!document.querySelector('.feedback--ok')).toBe(true);
    expect(engine.firstTryCorrect).toBe(1);
  });

  it('completar el tablero sin fallos termina la ronda con acierto', () => {
    const engine = startEngine(SudokuEngine, 'sudoku', rounds());
    solveAll();
    expect(!!document.querySelector('.feedback--ok')).toBe(true);
    expect(engine.firstTryCorrect).toBe(1);
    expect(document.getElementById('sdk-board').classList.contains('is-done')).toBe(true);
  });

  it('la pista rellena la casilla seleccionada y la ronda ya no cuenta a la primera', () => {
    const engine = startEngine(SudokuEngine, 'sudoku', rounds());
    cell(0, 3).click();
    document.getElementById('sdk-hint').click();
    expect(cell(0, 3).dataset.value).toBe('4');
    expect(engine.attemptsThisRound).toBe(1);
  });

  it('con dibujos, el teclado muestra los dibujos', () => {
    const symbols = ['a', 'b', 'c', 'd'].map(l => ({ html: `<span class="sdk-symbol">${l}</span>`, label: l }));
    startEngine(SudokuEngine, 'sudoku', rounds({ symbols }));
    expect(key(1).querySelector('.sdk-symbol').textContent).toBe('a');
    expect(cell(0, 0).textContent).toBe('a');
  });
});

describe('Generador de sudokus', () => {
  const valid = (grid, box) => {
    const n = grid.length, [br, bc] = box;
    const ok = cells => new Set(cells).size === n && cells.every(v => v >= 1 && v <= n);
    for (let i = 0; i < n; i++) {
      if (!ok(grid[i]) || !ok(grid.map(row => row[i]))) return false;
    }
    for (let r0 = 0; r0 < n; r0 += br) for (let c0 = 0; c0 < n; c0 += bc) {
      const cells = [];
      for (let y = r0; y < r0 + br; y++) for (let x = c0; x < c0 + bc; x++) cells.push(grid[y][x]);
      if (!ok(cells)) return false;
    }
    return true;
  };

  [{ size: 4, box: [2, 2], empty: [8, 10], logic: 'naked' }, { size: 6, box: [2, 3], empty: [16, 20], logic: 'singles' }, { size: 9, box: [3, 3], empty: [40, 45] }].forEach(level => {
    it(`${level.size}×${level.size}: solución válida, única y con las vacías pedidas`, () => {
      for (let i = 0; i < 8; i++) {
        const { puzzle, solution } = buildSudoku(level);
        expect(valid(solution, level.box)).toBe(true);
        const empties = puzzle.flat().filter(v => !v).length;
        expect(empties >= level.empty[0] && empties <= level.empty[1]).toBe(true);
        puzzle.forEach((row, r) => row.forEach((v, c) => { if (v) expect(v).toBe(solution[r][c]); }));
        expect(sudokuSolve(puzzle.map(row => row.slice()), level.box, 2)).toBe(1);
        if (level.logic) expect(sudokuSolvableBy(puzzle, level.box, level.logic)).toBe(true);
      }
    });
  });

  it('sudokuCandidates descarta lo que hay en fila, columna y bloque', () => {
    const grid = [[1, 0, 0, 0], [0, 0, 1, 2], [2, 1, 0, 0], [0, 0, 2, 1]];
    expect(sudokuCandidates(grid, 0, 1, [2, 2]).join()).toBe('2,3,4');
    expect(sudokuCandidates(grid, 0, 3, [2, 2]).join()).toBe('3,4');
  });

  it('acepta un generador aleatorio propio (resultado reproducible)', () => {
    const seeded = seed => () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
    const level = { size: 6, box: [2, 3], empty: [14, 18] };
    expect(JSON.stringify(buildSudoku(level, seeded(7)))).toBe(JSON.stringify(buildSudoku(level, seeded(7))));
  });
});
