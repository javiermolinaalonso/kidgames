/**
 * Tests del motor ProgramEngine y de las reglas puras del robot programable
 * (js/data/rounds.js). Usa startEngine() de QuizEngine.test.js.
 */
describe('Reglas del robot programable', () => {
  // . . .      salida (0,0) mirando a la derecha
  // . # .      ladrillo en (1,1)
  // o . o      monedas en (0,2) y (2,2)
  const board = () => ({ size: 3, start: { x: 0, y: 0, dir: 'right' }, coins: [[0, 2], [2, 2]], walls: [[1, 1]], maxMoves: 6 });

  it('aplica instrucciones absolutas y relativas', () => {
    const s = { x: 1, y: 1, dir: 'up' };
    expect(JSON.stringify(programApply(s, 'right'))).toBe('{"x":2,"y":1,"dir":"right","moved":true}');
    expect(JSON.stringify(programApply(s, 'forward'))).toBe('{"x":1,"y":0,"dir":"up","moved":true}');
    expect(JSON.stringify(programApply(s, 'back'))).toBe('{"x":1,"y":2,"dir":"up","moved":true}');
    expect(JSON.stringify(programApply(s, 'turnLeft'))).toBe('{"x":1,"y":1,"dir":"left","moved":false}');
    expect(programApply({ x: 0, y: 0, dir: 'left' }, 'turnRight').dir).toBe('up');
  });

  it('bloquea bordes, ladrillos y casillas ya pisadas', () => {
    const b = board();
    const visited = new Set(['0,0']);
    expect(programBlocked(b, visited, -1, 0)).toBe('edge');
    expect(programBlocked(b, visited, 0, 3)).toBe('edge');
    expect(programBlocked(b, visited, 1, 1)).toBe('wall');
    expect(programBlocked(b, visited, 0, 0)).toBe('repeat');
    expect(programBlocked(b, visited, 1, 0)).toBe(null);
  });

  it('ejecuta un programa absoluto y recoge las monedas del camino', () => {
    const res = runProgram(board(), ['down', 'down', 'right', 'right']);
    expect(res.stop).toBe(null);
    expect(res.coins).toBe(2);
    expect(res.steps.length).toBe(4);
    expect(res.collected.join()).toBe('0,1');
    expect(`${res.end.x},${res.end.y}`).toBe('2,2');
  });

  it('ejecuta un programa relativo: los giros no mueven y cuentan como paso', () => {
    const res = runProgram(board(), ['turnRight', 'forward', 'forward', 'turnLeft', 'back']);
    // gira a mirar abajo, baja dos (moneda en 0,2), mira a la derecha y retrocede: se sale por la izquierda
    expect(res.coins).toBe(1);
    expect(res.steps.length).toBe(4);
    expect(res.steps[0].moved).toBe(false);
    expect(res.stop.reason).toBe('edge');
    expect(res.stop.index).toBe(4);
  });

  it('se para al chocar con un ladrillo y conserva lo recogido', () => {
    const res = runProgram(board(), ['down', 'right', 'right']);
    expect(res.stop.reason).toBe('wall');
    expect(`${res.stop.x},${res.stop.y}`).toBe('1,1');
    expect(res.steps.length).toBe(1);
    expect(`${res.end.x},${res.end.y}`).toBe('0,1');
  });

  it('se para al volver a una casilla pisada, también la salida', () => {
    const res = runProgram(board(), ['down', 'down', 'up']);
    expect(res.stop.reason).toBe('repeat');
    expect(res.coins).toBe(1);
    expect(runProgram(board(), ['right', 'left']).stop.reason).toBe('repeat');
  });

  it('no ejecuta instrucciones más allá del límite y no deja añadirlas', () => {
    const b = { ...board(), maxMoves: 2 };
    const res = runProgram(b, ['down', 'down', 'right']);
    expect(res.stop.reason).toBe('limit');
    expect(res.coins).toBe(1);
    expect(programCanAdd(['down'], 2)).toBe(true);
    expect(programCanAdd(['down', 'down'], 2)).toBe(false);
  });

  it('el buscador encuentra el máximo en tableros con resultado conocido', () => {
    const best = programMaxCoins(board(), 'absolute');
    expect(best.max).toBe(2);
    expect(best.program.length).toBe(4);
    expect(runProgram(board(), best.program).coins).toBe(2);
    // en línea recta: dos monedas a la derecha
    const line = { size: 4, start: { x: 0, y: 0, dir: 'right' }, coins: [[1, 0], [3, 0]], walls: [], maxMoves: 3 };
    expect(programMaxCoins(line, 'relative').max).toBe(2);
    expect(programMaxCoins(line, 'relative').program.join()).toBe('forward,forward,forward');
  });

  it('las monedas rodeadas de ladrillos son inalcanzables', () => {
    const b = { size: 4, start: { x: 0, y: 0, dir: 'down' }, coins: [[1, 0], [3, 3]], walls: [[2, 3], [3, 2]], maxMoves: 12 };
    expect(programMaxCoins(b, 'absolute').max).toBe(1);
    expect(programMaxCoins(b, 'relative').max).toBe(1);
  });

  it('el límite impide cogerlas todas, y los giros gastan movimientos', () => {
    // monedas en esquinas opuestas: con 3 movimientos solo llega a una
    const b = { size: 4, start: { x: 0, y: 0, dir: 'right' }, coins: [[3, 0], [0, 3]], walls: [], maxMoves: 3 };
    expect(programMaxCoins(b, 'absolute').max).toBe(1);
    // abajo y a la derecha: con flechas bastan 2 movimientos, con giros hacen falta 4
    const turn = { size: 3, start: { x: 0, y: 0, dir: 'right' }, coins: [[0, 1], [1, 1]], walls: [], maxMoves: 2 };
    expect(programMaxCoins(turn, 'absolute').max).toBe(2);
    expect(programMaxCoins(turn, 'relative').max).toBe(1);
    expect(programMaxCoins({ ...turn, maxMoves: 3 }, 'relative').max).toBe(1);
    expect(programMaxCoins({ ...turn, maxMoves: 4 }, 'relative').max).toBe(2);
  });

  it('valida tableros: salida encerrada, casillas repetidas y fuera del tablero', () => {
    expect(programValidateBoard(board()).length).toBe(0);
    const closed = { size: 3, start: { x: 0, y: 0, dir: 'up' }, coins: [[2, 2]], walls: [[1, 0], [0, 1]], maxMoves: 5 };
    expect(programValidateBoard(closed).join()).toContain('encerrada');
    expect(programValidateBoard({ ...board(), coins: [[0, 0]] }).join()).toContain('repetida');
    expect(programValidateBoard({ ...board(), walls: [[5, 1]] }).join()).toContain('fuera');
    const far = { size: 4, start: { x: 0, y: 0, dir: 'up' }, coins: [[3, 3]], walls: [], maxMoves: 2 };
    expect(programValidateBoard(far).join()).toContain('alcanzable');
  });

  it('el generador con semilla repite los tableros y cumple el nivel', () => {
    const level = { size: 5, maxMoves: 10, coins: [4, 5], walls: [3, 5], controls: 'relative', partial: 0.5 };
    const a = buildProgramBoard(level, programRng(42));
    const b = buildProgramBoard(level, programRng(42));
    expect(JSON.stringify(a)).toBe(JSON.stringify(b));
    for (let seed = 1; seed <= 15; seed++) {
      const board = buildProgramBoard(level, programRng(seed));
      expect(programValidateBoard(board, 'relative').length).toBe(0);
      expect(board.coins.length >= 4 && board.coins.length <= 5).toBe(true);
      expect(board.walls.length >= 3 && board.walls.length <= 5).toBe(true);
      expect(board.max).toBe(programMaxCoins(board, 'relative').max);
      expect(board.max >= board.coins.length - 2).toBe(true);
    }
  });
});

describe('ProgramEngine', () => {
  const texts = () => readGameData('robot-monedas').config.program.texts;
  const round = (extra = {}) => ({
    prompt: 'Recoge', say: 'Recoge', explanation: 'Un programa es una lista de instrucciones.',
    controls: 'absolute',
    board: { size: 3, start: { x: 0, y: 0, dir: 'right' }, coins: [[0, 2], [2, 2]], walls: [[1, 1]], maxMoves: 6 },
    max: 2,
    sprites: { robot: '<span class="prg-sprite">R</span>', item: '<span class="prg-sprite">M</span>', wall: '<span class="prg-sprite">L</span>' },
    texts: texts(),
    ...extra
  });
  const key = instr => document.querySelector(`.prg-key[data-instr="${instr}"]`);
  const press = (...list) => list.forEach(i => key(i).click());
  const runAll = () => { document.getElementById('prg-run').click(); document.getElementById('prg-skip').click(); };

  it('está registrado para el modo "program"', () => {
    expect(ENGINES.program).toBe(ProgramEngine);
  });

  it('pinta tablero, robot, monedas, ladrillos y el contador de movimientos', () => {
    startEngine(ProgramEngine, 'program', [round()]);
    expect(document.querySelectorAll('.prg-cell').length).toBe(9);
    expect(document.querySelectorAll('.prg-cell.is-coin').length).toBe(2);
    expect(document.querySelectorAll('.prg-cell.is-wall').length).toBe(1);
    expect(document.querySelectorAll('.prg-key').length).toBe(4);
    expect(document.getElementById('prg-counter').textContent).toBe('Movimientos: 0 / 6');
    expect(document.getElementById('prg-run').disabled).toBe(true);
    expect(document.getElementById('prg-board').getAttribute('aria-label')).toContain('fila 3, columna 1');
  });

  it('escribe, borra una ficha concreta, la última y todas', () => {
    const engine = startEngine(ProgramEngine, 'program', [round()]);
    press('down', 'right', 'up');
    expect(engine.program.join()).toBe('down,right,up');
    expect(document.querySelectorAll('.prg-tile').length).toBe(3);
    expect(document.querySelectorAll('.prg-slot').length).toBe(3);
    document.querySelector('.prg-tile[data-index="1"]').click();
    expect(engine.program.join()).toBe('down,up');
    document.getElementById('prg-undo').click();
    expect(engine.program.join()).toBe('down');
    document.getElementById('prg-clear').click();
    expect(engine.program.length).toBe(0);
  });

  it('bloquea los botones al llegar al límite de movimientos', () => {
    const engine = startEngine(ProgramEngine, 'program', [round({ board: { ...round().board, maxMoves: 2 } })]);
    press('down', 'down');
    expect(key('right').disabled).toBe(true);
    expect(document.getElementById('prg-counter').textContent).toBe('Movimientos: 2 / 2');
    engine.add('right');
    expect(engine.program.length).toBe(2);
  });

  it('ejecuta el programa, deja huella y muestra lo recogido frente al máximo', () => {
    startEngine(ProgramEngine, 'program', [round(), round()]);
    press('down', 'down', 'right', 'right');
    runAll();
    expect(document.querySelectorAll('.prg-cell.is-trail').length).toBe(5);
    expect(document.querySelectorAll('.prg-cell.is-collected').length).toBe(2);
    const result = document.querySelector('.prg-result');
    expect(result.dataset.got).toBe('2');
    expect(result.textContent).toContain('2 monedas posibles');
    expect(key('up').disabled).toBe(true);
  });

  it('la animación avanza sola paso a paso', () => {
    const engine = startEngine(ProgramEngine, 'program', [round()]);
    engine.stepMs = 0;
    press('down');
    document.getElementById('prg-run').click();
    expect(engine.running).toBe(true);
    expect(document.getElementById('prg-robot').dataset.y).toBe('1');
    engine.tick();
    expect(engine.running).toBe(false);
    expect(!!document.querySelector('.prg-result')).toBe(true);
  });

  it('un choque para al robot, marca la casilla y la ficha, y «Otra vez» repite el tablero', () => {
    const engine = startEngine(ProgramEngine, 'program', [round(), round()]);
    press('down', 'right', 'down');
    runAll();
    expect(document.querySelector('.prg-cell[data-x="1"][data-y="1"]').classList.contains('is-crash')).toBe(true);
    expect(document.querySelector('.prg-tile[data-index="1"]').classList.contains('is-error')).toBe(true);
    expect(document.querySelector('.prg-result').textContent).toContain('ladrillo');
    expect(document.querySelector('.prg-result').dataset.got).toBe('0');
    document.getElementById('prg-retry').click();
    expect(engine.roundIndex).toBe(0);
    expect(engine.program.join()).toBe('down,right,down');
    expect(document.querySelectorAll('.prg-cell.is-trail').length).toBe(1);
    document.querySelector('.prg-tile[data-index="1"]').click();
    press('right', 'right');
    runAll();
    expect(document.querySelector('.prg-result').dataset.got).toBe('2');
    expect(engine.best[0]).toBe(2);
  });

  it('pisar una casilla ya pisada para el programa', () => {
    startEngine(ProgramEngine, 'program', [round()]);
    press('down', 'up');
    runAll();
    expect(document.querySelector('.prg-result').textContent).toContain('ya había pasado');
  });

  it('con instrucciones relativas el robot muestra su orientación y gira sin moverse', () => {
    startEngine(ProgramEngine, 'program', [round({ controls: 'relative' })]);
    expect(!!document.querySelector('.prg-wrap.prg-relative')).toBe(true);
    expect(key('turnLeft').getAttribute('aria-label')).toContain('Gira a la izquierda');
    press('turnRight', 'forward', 'forward');
    runAll();
    const robot = document.getElementById('prg-robot');
    expect(robot.dataset.dir).toBe('down');
    expect(`${robot.dataset.x},${robot.dataset.y}`).toBe('0,2');
  });

  it('se escribe con las flechas del teclado y Retroceso borra la última', () => {
    const engine = startEngine(ProgramEngine, 'program', [round()]);
    const k = name => document.dispatchEvent(new window.KeyboardEvent('keydown', { key: name, bubbles: true }));
    k('ArrowDown'); k('ArrowRight'); k('Backspace');
    expect(engine.program.join()).toBe('down');
  });

  it('el reintento no resta: estrellas por el mejor intento frente al máximo', () => {
    const engine = startEngine(ProgramEngine, 'program', [round(), round()]);
    press('down', 'down');
    runAll();
    document.getElementById('prg-retry').click();
    press('right', 'right');
    runAll();
    document.getElementById('next-round').click();
    press('down', 'down', 'right', 'right');
    runAll();
    expect(engine.resultSummary().stars).toBe(3);
    expect(engine.resultSummary().detail).toContain('4 de 4');
    engine.best = [1, 1];
    expect(engine.resultSummary().stars).toBe(1);
    engine.best = [2, 1];
    expect(engine.resultSummary().stars).toBe(2);
  });
});

describe('Reglas del robot programable: bucles y meta', () => {
  // . . . .    salida (0,0) mirando a la derecha
  // . # . .    ladrillo en (1,1)
  // * . * F    estrellas en (0,2) y (2,2), meta en (3,2)
  // . . . .
  const board = () => ({ size: 4, start: { x: 0, y: 0, dir: 'right' }, coins: [[0, 2], [2, 2]], walls: [[1, 1]], goal: [3, 2], maxMoves: 4 });
  const s = (instr, times) => ({ instr, times });

  it('una ficha repetida pisa cada casilla y cuenta como un movimiento', () => {
    const res = runProgram(board(), [s('turnRight', 1), s('forward', 2), s('turnLeft', 1), s('forward', 3)]);
    expect(res.stop).toBe(null);
    expect(res.steps.length).toBe(7);
    expect(res.steps.filter(st => st.index === 3).map(st => st.rep).join()).toBe('0,1,2');
    expect(res.coins).toBe(2);
    expect(res.atGoal).toBe(true);
    expect(res.score).toBe(2);
    expect(programStep('forward').times).toBe(1);
    expect(programStep(s('back', 3)).times).toBe(3);
  });

  it('el choque a mitad de una repetición para al robot en ese paso', () => {
    const res = runProgram(board(), [s('forward', 4)]);
    expect(res.stop.reason).toBe('edge');
    expect(res.stop.index).toBe(0);
    expect(res.stop.rep).toBe(3);
    expect(`${res.end.x},${res.end.y}`).toBe('3,0');
    const wall = runProgram(board(), [s('turnRight', 1), s('forward', 1), s('turnLeft', 1), s('forward', 2)]);
    expect(wall.stop.reason).toBe('wall');
    expect(wall.stop.rep).toBe(0);
  });

  it('una repetición que vuelve sobre sus pasos también se para (casilla pisada)', () => {
    const res = runProgram(board(), [s('forward', 2), s('turnLeft', 2), s('forward', 2)]);
    expect(res.stop.reason).toBe('repeat');
    expect(res.stop.index).toBe(2);
    expect(res.steps[res.steps.length - 1].dir).toBe('left');
  });

  it('el límite cuenta fichas, no pasos', () => {
    const b = { ...board(), maxMoves: 2 };
    expect(runProgram(b, [s('forward', 3), s('turnRight', 1)]).stop).toBe(null);
    expect(runProgram(b, [s('forward', 3), s('turnRight', 1), s('forward', 2)]).stop.reason).toBe('limit');
  });

  it('con meta, lo recogido solo cuenta si termina en ella', () => {
    const res = runProgram(board(), [s('turnRight', 1), s('forward', 2), s('turnLeft', 1), s('forward', 2)]);
    expect(res.coins).toBe(2);
    expect(res.atGoal).toBe(false);
    expect(res.score).toBe(0);
    // sin meta, el mismo programa cuenta como siempre
    const free = { ...board() };
    delete free.goal;
    expect(runProgram(free, [s('turnRight', 1), s('forward', 2), s('turnLeft', 1), s('forward', 2)]).score).toBe(2);
  });

  it('el buscador usa los multiplicadores y termina en la meta', () => {
    const best = programMaxCoins(board(), 'relative', 3);
    expect(best.max).toBe(2);
    expect(best.reachable).toBe(true);
    expect(best.program.length).toBe(4);
    expect(runProgram(board(), best.program).score).toBe(2);
    // sin bucles no llega a la meta con 4 movimientos
    const plain = programMaxCoins(board(), 'relative', 1);
    expect(plain.reachable).toBe(false);
    expect(plain.max).toBe(0);
    // con flechas absolutas: abajo ×2, derecha ×3
    const abs = programMaxCoins({ ...board(), maxMoves: 2 }, 'absolute', 3);
    expect(abs.max).toBe(2);
    expect(JSON.stringify(abs.program)).toBe('[{"instr":"down","times":2},{"instr":"right","times":3}]');
  });

  it('el buscador elige entre estrellas y meta: no vale pasar por la meta y seguir', () => {
    // estrella detrás de la meta en línea recta: si la coge, ya no puede volver a la bandera
    const b = { size: 4, start: { x: 0, y: 0, dir: 'right' }, coins: [[3, 0]], walls: [], goal: [2, 0], maxMoves: 1 };
    const best = programMaxCoins(b, 'relative', 4);
    expect(best.max).toBe(0);
    expect(best.reachable).toBe(true);
    expect(JSON.stringify(best.program)).toBe('[{"instr":"forward","times":2}]');
    expect(programValidateBoard(b, 'relative', 4).join()).toContain('ninguna moneda');
    expect(programValidateBoard({ ...b, goal: [1, 1], walls: [[1, 0], [0, 1], [2, 1], [1, 2]] }, 'relative', 4).join()).toContain('encerrada');
    expect(programValidateBoard({ ...b, goal: [0, 0] }, 'relative', 4).join()).toContain('goal');
  });

  it('el generador con bucles: semilla, meta al final y sin bucles no se llega', () => {
    const level = { size: 6, maxMoves: 7, coins: [4, 6], walls: [3, 6], controls: 'relative', repeat: { max: 3 }, runs: [1, 3], goal: true, slack: 1 };
    expect(JSON.stringify(buildProgramLoopBoard(level, programRng(3)))).toBe(JSON.stringify(buildProgramLoopBoard(level, programRng(3))));
    for (let seed = 1; seed <= 6; seed++) {
      const b = buildProgramLoopBoard(level, programRng(seed));
      expect(programValidateBoard(b, 'relative', 3).length).toBe(0);
      expect(b.max).toBe(b.coins.length);
      expect(Array.isArray(b.goal)).toBe(true);
      expect(programMaxCoins(b, 'relative', 1).max < b.max).toBe(true);
      expect(programMaxCoins(b, 'relative', 3).program.length >= 6).toBe(true);
    }
  });
});

describe('ProgramEngine con bucles y meta', () => {
  const texts = () => readGameData('robot-bucles').config.program.texts;
  const round = (extra = {}) => ({
    prompt: 'Recoge', say: 'Recoge', explanation: 'Un bucle repite una instrucción.',
    controls: 'relative',
    board: { size: 4, start: { x: 0, y: 0, dir: 'right' }, coins: [[0, 2], [2, 2]], walls: [[1, 1]], goal: [3, 2], maxMoves: 4 },
    max: 2,
    repeat: 3,
    sprites: { robot: '<span class="prg-sprite">R</span>', item: '<span class="prg-sprite">E</span>', wall: '<span class="prg-sprite">L</span>', goal: '<span class="prg-sprite">B</span>' },
    texts: texts(),
    ...extra
  });
  const key = instr => document.querySelector(`.prg-key[data-instr="${instr}"]`);
  const press = (...list) => list.forEach(i => key(i).click());
  const tile = i => document.querySelector(`.prg-tile[data-index="${i}"]`);
  const times = (i, n) => { tile(i).click(); document.querySelector(`.prg-times-opt[data-times="${n}"]`).click(); };
  const runAll = () => { document.getElementById('prg-run').click(); document.getElementById('prg-skip').click(); };

  it('pinta la meta y el selector tiene ×1…×repeat', () => {
    startEngine(ProgramEngine, 'program', [round()]);
    expect(!!document.querySelector('.prg-cell.is-goal[data-x="3"][data-y="2"]')).toBe(true);
    expect(document.getElementById('prg-board').dataset.repeat).toBe('3');
    expect(document.querySelectorAll('.prg-times-opt').length).toBe(3);
    expect(document.getElementById('prg-times').hidden).toBe(true);
    expect(document.getElementById('prg-board').getAttribute('aria-label')).toContain('Bandera: fila 3, columna 4');
  });

  it('pulsar una ficha abre el selector y elegir ×3 no gasta más movimientos', () => {
    const engine = startEngine(ProgramEngine, 'program', [round()]);
    press('forward');
    tile(0).click();
    expect(document.getElementById('prg-times').hidden).toBe(false);
    expect(document.getElementById('prg-times-title').textContent).toContain('Avanza');
    document.querySelector('.prg-times-opt[data-times="3"]').click();
    expect(document.getElementById('prg-times').hidden).toBe(true);
    expect(JSON.stringify(engine.program)).toBe('[{"instr":"forward","times":3}]');
    expect(tile(0).textContent).toContain('×3');
    expect(tile(0).getAttribute('aria-label')).toContain('3 veces');
    expect(document.getElementById('prg-counter').textContent).toBe('Movimientos: 1 / 4');
  });

  it('«Quitar paso» del selector borra la ficha', () => {
    const engine = startEngine(ProgramEngine, 'program', [round()]);
    press('forward', 'turnRight');
    tile(0).click();
    document.getElementById('prg-times-remove').click();
    expect(engine.program.map(e => e.instr).join()).toBe('turnRight');
    expect(document.getElementById('prg-times').hidden).toBe(true);
  });

  it('con teclado: las cifras cambian las veces de la última ficha y Escape cierra el selector', () => {
    const engine = startEngine(ProgramEngine, 'program', [round()]);
    const k = name => document.dispatchEvent(new window.KeyboardEvent('keydown', { key: name, bubbles: true }));
    k('ArrowUp'); k('2');
    expect(engine.program[0].times).toBe(2);
    k('4');   // por encima del máximo (×3): no cambia
    expect(engine.program[0].times).toBe(2);
    engine.openTimes(0);
    k('Escape');
    expect(document.getElementById('prg-times').hidden).toBe(true);
    expect(engine.program[0].times).toBe(2);
  });

  it('terminar en la bandera cuenta las estrellas', () => {
    startEngine(ProgramEngine, 'program', [round()]);
    press('turnRight', 'forward', 'turnLeft', 'forward');
    times(1, 2);
    times(3, 3);
    runAll();
    const result = document.querySelector('.prg-result');
    expect(result.dataset.got).toBe('2');
    expect(result.dataset.max).toBe('2');
    expect(document.querySelector('.prg-cell.is-goal').classList.contains('is-reached')).toBe(true);
    expect(result.textContent).toContain('bandera');
  });

  it('sin llegar a la bandera las estrellas no cuentan', () => {
    const engine = startEngine(ProgramEngine, 'program', [round()]);
    press('turnRight', 'forward', 'turnLeft', 'forward');
    times(1, 2);
    times(3, 2);
    runAll();
    const result = document.querySelector('.prg-result');
    expect(result.dataset.got).toBe('0');
    expect(result.textContent).toContain('no ha terminado en la bandera');
    expect(engine.best[0]).toBe(0);
  });

  it('el choque a mitad de una repetición marca la ficha', () => {
    startEngine(ProgramEngine, 'program', [round()]);
    press('forward');
    times(0, 3);
    press('forward');
    runAll();
    expect(document.querySelector('.prg-result').textContent).toContain('salirse');
    expect(tile(1).classList.contains('is-error')).toBe(true);
  });
});
