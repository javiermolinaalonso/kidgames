/**
 * Tests del juego Robot programador: bucles
 */

describe('Robot programador: bucles', () => {
  const data = readGameData('robot-bucles');
  const cfg = data.config.program;

  it('carga sus rondas desde un JSON y no lleva rondas propias', () => {
    expect(RobotBuclesGame.dataSource).toBe('robot-bucles');
    expect(RobotBuclesGame.rounds.length).toBe(0);
    expect(RobotBuclesGame.roundCount).toBe(5);
    expect(data.config.roundCount).toBe(5);
  });

  it('metadatos: motor program, área Programación, 5º y 6º', () => {
    expect(RobotBuclesGame.mode).toBe('program');
    expect(RobotBuclesGame.area).toBe('prog');
    expect(RobotBuclesGame.level).toBe(2);
    expect(RobotBuclesGame.duration).toBe('5 min');
    expect(RobotBuclesGame.courses.join()).toBe('p5,p6');
  });

  it('ficha curricular del tercer ciclo con bucles y enlace oficial', () => {
    const c = RobotBuclesGame.curriculum;
    expect(c.competencias.some(k => k.code === 'CE4')).toBe(true);
    expect(c.criterios.some(t => t.startsWith('4.1.'))).toBe(true);
    expect(c.saberes.some(t => t.includes('bucles'))).toBe(true);
    expect(c.source).toContain('educagob');
    expect(c.source).toContain('tercer-ciclo');
  });

  it('niveles: controles relativos, bucles hasta ×3 en 5º y ×4 en 6º, con meta', () => {
    expect(cfg.byCourse.p5.controls).toBe('relative');
    expect(cfg.byCourse.p6.controls).toBe('relative');
    expect(cfg.byCourse.p5.repeat.enabled).toBe(true);
    expect(cfg.byCourse.p5.repeat.max).toBe(3);
    expect(cfg.byCourse.p6.repeat.max).toBe(4);
    expect(cfg.byCourse.p5.size).toBe(6);
    expect(cfg.byCourse.p6.size).toBe(7);
    ['p5', 'p6'].forEach(c => {
      expect(cfg.byCourse[c].goal).toBe(true);
      expect(cfg.byCourse[c].maxMoves >= 6 && cfg.byCourse[c].maxMoves <= 8).toBe(true);
    });
    expect(cfg.byCourse.p6.runs[0]).toBeGreaterThan(cfg.byCourse.p5.runs[0]);
  });

  it('cada tablero fijo tiene meta y sin bucles no se llega al máximo', () => {
    ['p5', 'p6'].forEach(course => {
      const level = cfg.byCourse[course];
      const own = data.boards.filter(b => b.courses.includes(course));
      expect(own.length >= 10).toBe(true);
      own.forEach(b => {
        expect(Array.isArray(b.goal)).toBe(true);
        const best = programMaxCoins(b, 'relative', level.repeat.max);
        expect(best.max).toBe(b.coins.length);
        expect(runProgram(b, best.program).score).toBe(b.coins.length);
        expect(programMaxCoins(b, 'relative', 1).max < best.max).toBe(true);
      });
    });
  });

  it('cada curso genera 5 tableros válidos con meta y su máximo calculado', () => {
    ['p5', 'p6'].forEach(course => {
      const level = cfg.byCourse[course];
      [1, 2].forEach(seed => {
        const rounds = generateProgramRounds(data, course, seed);
        expect(rounds.length).toBe(5);
        rounds.forEach(round => {
          expect(round.repeat).toBe(level.repeat.max);
          expect(round.board.size).toBe(level.size);
          expect(Array.isArray(round.board.goal)).toBe(true);
          expect(programValidateBoard(round.board, 'relative', round.repeat).length).toBe(0);
          expect(round.max).toBe(round.board.coins.length);
          expect(/\{|\}|undefined/.test(round.prompt + round.say + round.explanation)).toBe(false);
          expect(round.sprites.goal).toContain('emoji-img');
        });
      });
      expect(JSON.stringify(generateProgramRounds(data, course, 7).map(r => r.board))).toBe(JSON.stringify(generateProgramRounds(data, course, 7).map(r => r.board)));
    });
  });
});
