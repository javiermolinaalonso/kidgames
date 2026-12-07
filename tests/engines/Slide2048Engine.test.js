/**
 * Tests del motor Slide2048Engine y de la lógica pura del 2048.
 * Usa startEngine() de QuizEngine.test.js.
 */
describe('Lógica del 2048', () => {
  const seeded = seed => () => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; };

  it('desliza una línea y cada ficha se fusiona una sola vez por movimiento', () => {
    expect(slide2048Line([2, 2, 2, 2]).line.join()).toBe('4,4,0,0');
    expect(slide2048Line([2, 2, 4, 0]).line.join()).toBe('4,4,0,0');
    expect(slide2048Line([4, 0, 4, 8]).line.join()).toBe('8,8,0,0');
    expect(slide2048Line([2, 4, 2, 4]).line.join()).toBe('2,4,2,4');
    expect(slide2048Line([0, 0, 2, 2]).gained).toBe(4);
  });

  it('mueve en las cuatro direcciones', () => {
    const b = [[2, 0, 2], [0, 4, 0], [2, 4, 8]];
    expect(JSON.stringify(move2048(b, 'left').board)).toBe('[[4,0,0],[4,0,0],[2,4,8]]');
    expect(JSON.stringify(move2048(b, 'right').board)).toBe('[[0,0,4],[0,0,4],[2,4,8]]');
    expect(JSON.stringify(move2048(b, 'up').board)).toBe('[[4,8,2],[0,0,8],[0,0,0]]');
    expect(JSON.stringify(move2048(b, 'down').board)).toBe('[[0,0,0],[0,0,2],[4,8,8]]');
  });

  it('informa de puntos, fusiones y recorridos de cada ficha', () => {
    const res = move2048([[2, 2, 4], [0, 0, 0], [0, 0, 0]], 'left');
    expect(res.moved).toBe(true);
    expect(res.gained).toBe(4);
    expect(JSON.stringify(res.merges)).toBe('[{"r":0,"c":0,"value":4}]');
    expect(res.paths.length).toBe(3);
    expect(res.paths.find(p => p.from[1] === 2).to.join()).toBe('0,1');
  });

  it('si el movimiento no cambia nada, no se ha movido', () => {
    const res = move2048([[2, 4], [8, 16]], 'left');
    expect(res.moved).toBe(false);
    expect(res.gained).toBe(0);
  });

  it('pone la ficha nueva en una casilla vacía: siempre 2 si fourChance es 0', () => {
    const rng = seeded(5);
    for (let k = 0; k < 30; k++) {
      const res = spawn2048([[2, 0], [0, 4]], 0, rng);
      expect(res.value).toBe(2);
      expect([[0, 1], [1, 0]].some(([r, c]) => r === res.r && c === res.c)).toBe(true);
    }
    expect(spawn2048([[2, 4], [8, 16]], 0, rng)).toBe(null);
    const fours = Array.from({ length: 400 }, () => spawn2048([[0, 0], [0, 0]], 0.1, rng).value === 4).filter(Boolean).length;
    expect(fours > 15 && fours < 70).toBe(true);
  });

  it('detecta el tablero bloqueado', () => {
    expect(canMove2048([[2, 4], [8, 16]])).toBe(false);
    expect(canMove2048([[2, 4], [2, 16]])).toBe(true);
    expect(canMove2048([[2, 4], [0, 16]])).toBe(true);
  });

  it('el tablero inicial tiene dos fichas', () => {
    const b = newBoard2048(4, 0, seeded(9));
    expect(b.flat().filter(Boolean).length).toBe(2);
  });
});

describe('Slide2048Engine', () => {
  const rounds = (extra = {}) => [{
    prompt: 'Llega al 32', say: 'Llega', explanation: '¡Muy bien jugado!',
    size: 3, target: 32, fourChance: 0, showSums: true, speakSums: false, stars: [32, 16],
    texts: {
      board: 'Tablero', points: 'Puntos', best: 'Ficha más alta', moves: 'Movimientos', goal: 'Meta: {target}', record: 'Récord: {record}',
      pad: 'Mover', sums: 'Ver sumas', restart: 'Empezar de nuevo', confirm: '¿Empezar?', confirmYes: 'Sí', confirmNo: 'No',
      won: '¡Has llegado al {target}!', keepPlaying: 'Seguir jugando', finish: 'Terminar', full: '¡Tablero lleno! Has llegado hasta el {max}.',
      summary: 'Has conseguido {points} puntos y la ficha {max}.', detail: 'Has llegado hasta el {max} con {points} puntos.'
    },
    ...extra
  }];
  const tiles = () => Array.from(document.querySelectorAll('.s2k-tile:not(.is-dying)')).map(t => Number(t.dataset.v)).sort((a, b) => a - b);
  const dir = d => document.querySelector(`.s2k-dir[data-dir="${d}"]`).click();
  const start = (board, extra) => {
    const engine = startEngine(Slide2048Engine, 'slide2048', rounds(extra));
    engine.setBoard(board);
    return engine;
  };

  it('está registrado para el modo "slide2048"', () => {
    expect(ENGINES.slide2048).toBe(Slide2048Engine);
  });

  it('empieza con dos fichas, botones en cruz con aria-label y marcador a cero', () => {
    startEngine(Slide2048Engine, 'slide2048', rounds());
    expect(document.querySelectorAll('.s2k-tile').length).toBe(2);
    expect(document.querySelector('.s2k-dir[data-dir="left"]').getAttribute('aria-label')).toBe('Mover a la izquierda');
    expect(document.getElementById('s2k-moves').textContent).toBe('0');
  });

  it('un movimiento fusiona, suma puntos, muestra la suma y añade una ficha nueva', () => {
    const engine = start([[2, 2, 0], [0, 0, 0], [0, 0, 0]]);
    dir('left');
    expect(engine.board[0][0]).toBe(4);
    expect(tiles().join()).toBe('2,4');
    expect(document.getElementById('s2k-points').textContent).toBe('4');
    expect(document.getElementById('s2k-moves').textContent).toBe('1');
    expect(document.querySelector('.s2k-sum').textContent).toBe('2 + 2 = 4');
  });

  it('sin «Ver sumas» no aparece la operación', () => {
    start([[2, 2, 0], [0, 0, 0], [0, 0, 0]], { showSums: false });
    dir('left');
    expect(!!document.querySelector('.s2k-sum')).toBe(false);
  });

  it('un movimiento que no cambia nada no cuenta ni pone ficha nueva', () => {
    const engine = start([[2, 4, 8], [0, 0, 0], [0, 0, 0]]);
    dir('left');
    expect(engine.moves).toBe(0);
    expect(tiles().length).toBe(3);
    expect(document.getElementById('s2k-board').classList.contains('s2k-shake')).toBe(true);
  });

  it('se juega con las flechas del teclado', () => {
    const engine = start([[0, 0, 2], [0, 0, 0], [0, 0, 0]]);
    document.dispatchEvent(new window.KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true }));
    expect(engine.board[0][0]).toBe(2);
    expect(engine.moves).toBe(1);
  });

  it('se juega deslizando sobre el tablero', () => {
    const engine = start([[2, 0, 0], [0, 0, 0], [0, 0, 0]]);
    const board = document.getElementById('s2k-board');
    const ev = (type, x, y) => { const e = new window.Event(type, { bubbles: true }); e.clientX = x; e.clientY = y; board.dispatchEvent(e); };
    ev('pointerdown', 10, 10);
    ev('pointerup', 15, 80);
    expect(engine.board[2][0]).toBe(2);
    ev('pointerdown', 10, 10);
    ev('pointerup', 20, 15);
    expect(engine.moves).toBe(1);
  });

  it('al llegar a la meta felicita y deja seguir jugando o terminar con 3 estrellas', () => {
    const engine = start([[16, 16, 0], [0, 0, 0], [0, 0, 0]]);
    dir('left');
    expect(document.getElementById('s2k-overlay').hidden).toBe(false);
    document.getElementById('s2k-continue').click();
    expect(document.getElementById('s2k-overlay').hidden).toBe(true);
    dir('right');
    expect(engine.moves).toBe(2);
    engine.showGoal();
    document.getElementById('s2k-finish').click();
    expect(!!document.querySelector('.feedback--ok')).toBe(true);
    expect(engine.resultSummary().stars).toBe(3);
  });

  it('con el tablero lleno termina con un mensaje positivo y estrellas según la ficha más alta', () => {
    const engine = start([[2, 4, 2], [4, 8, 16], [16, 2, 0]]);
    engine.rng = () => 0;   // la ficha nueva cae en la única casilla vacía
    dir('right');
    expect(engine.ended).toBe(true);
    expect(document.querySelector('.feedback--ok').textContent).toContain('¡Tablero lleno! Has llegado hasta el 16');
    expect(engine.resultSummary().stars).toBe(2);
  });

  it('empezar de nuevo con la partida avanzada pide confirmación propia', () => {
    const engine = start([[2, 0, 0], [0, 0, 0], [0, 0, 0]]);
    engine.moves = 12;
    document.getElementById('s2k-restart').click();
    expect(document.getElementById('s2k-confirm').hidden).toBe(false);
    document.getElementById('s2k-confirm-yes').click();
    expect(engine.moves).toBe(0);
    expect(tiles().length).toBe(2);
  });

  it('los demás motores no cambian su resultado', () => {
    const engine = startEngine(SudokuEngine, 'sudoku', [{
      prompt: 'S', say: 'S', explanation: 'E', size: 4, box: [2, 2],
      puzzle: [[1, 2, 3, 4], [3, 4, 1, 2], [2, 1, 4, 3], [4, 3, 2, 1]],
      solution: [[1, 2, 3, 4], [3, 4, 1, 2], [2, 1, 4, 3], [4, 3, 2, 1]],
      symbols: null, mistakesAllowed: 0, texts: { wrong: 'w', hint: 'h', idle: 'i', given: 'g' }
    }]);
    engine.firstTryCorrect = 1;
    expect(engine.resultSummary().stars).toBe(3);
    expect(engine.resultSummary().detail).toBe('Has acertado 1 de 1 retos a la primera.');
  });
});
