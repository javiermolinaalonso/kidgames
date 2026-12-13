/**
 * Tests del juego Robot programador: monedas
 */

describe('Robot programador: monedas', () => {
  const data = readGameData('robot-monedas');
  const cfg = data.config.program;

  it('carga sus rondas desde un JSON y no lleva rondas propias', () => {
    expect(RobotMonedasGame.dataSource).toBe('robot-monedas');
    expect(RobotMonedasGame.rounds.length).toBe(0);
    expect(RobotMonedasGame.roundCount).toBe(5);
    expect(data.config.roundCount).toBe(5);
  });

  it('metadatos: motor program, área Programación, de Infantil 5 años a 3º', () => {
    expect(RobotMonedasGame.mode).toBe('program');
    expect(RobotMonedasGame.area).toBe('prog');
    expect(RobotMonedasGame.level).toBe(2);
    expect(RobotMonedasGame.courses.join()).toBe('inf5,p1,p2,p3');
  });

  it('ficha curricular con pensamiento computacional y enlace oficial por ciclo', () => {
    const c = RobotMonedasGame.curriculum;
    expect(c.competencias.some(k => k.code === 'CE4')).toBe(true);
    expect(c.competencias.some(k => k.code === 'Infantil CE2')).toBe(true);
    expect(c.criterios.some(t => t.startsWith('Infantil 2.5.'))).toBe(true);
    expect(c.source).toContain('educagob');
    expect(c.cursos.inf5.source).toContain('ed-infantil');
    expect(c.cursos.p2.source).toContain('primer-ciclo');
    expect(c.cursos.p3.source).toContain('segundo-ciclo');
    const p3 = Curriculum.curriculumFor(RobotMonedasGame, COURSE_BY_ID.p3);
    expect(p3.criterios.every(t => !t.includes('(1º-2º)') && !t.startsWith('Infantil'))).toBe(true);
    const inf5 = Curriculum.curriculumFor(RobotMonedasGame, COURSE_BY_ID.inf5);
    expect(inf5.competencias.every(k => k.code.startsWith('Infantil'))).toBe(true);
  });

  it('controles por curso: flechas en inf5 y 1º, instrucciones relativas en 2º y 3º', () => {
    expect(cfg.byCourse.inf5.controls).toBe('absolute');
    expect(cfg.byCourse.p1.controls).toBe('absolute');
    expect(cfg.byCourse.p2.controls).toBe('relative');
    expect(cfg.byCourse.p3.controls).toBe('relative');
  });

  it('la dificultad crece con el curso: tablero, límite y monedas', () => {
    const courses = RobotMonedasGame.courses;
    for (let i = 1; i < courses.length; i++) {
      const prev = cfg.byCourse[courses[i - 1]], cur = cfg.byCourse[courses[i]];
      expect(cur.size >= prev.size).toBe(true);
      expect(cur.maxMoves).toBeGreaterThan(prev.maxMoves);
      expect(cur.coins[0]).toBeGreaterThan(prev.coins[0]);
    }
  });

  it('cada curso genera 5 tableros válidos con su máximo calculado', () => {
    RobotMonedasGame.courses.forEach(course => {
      const level = cfg.byCourse[course];
      [1, 2, 3].forEach(seed => {
        const rounds = generateProgramRounds(data, course, seed);
        expect(rounds.length).toBe(5);
        rounds.forEach(round => {
          expect(round.controls).toBe(level.controls);
          expect(round.board.size).toBe(level.size);
          expect(programValidateBoard(round.board, level.controls).length).toBe(0);
          expect(round.max).toBe(programMaxCoins(round.board, level.controls).max);
          expect(round.max).toBeGreaterThan(0);
          if (!level.partial) expect(round.max).toBe(round.board.coins.length);
          expect(/\{|\}|undefined/.test(round.prompt + round.say + round.explanation)).toBe(false);
          expect(round.sprites.robot).toContain('emoji-img');
        });
      });
      // misma semilla, mismos tableros
      expect(JSON.stringify(generateProgramRounds(data, course, 7).map(r => r.board))).toBe(JSON.stringify(generateProgramRounds(data, course, 7).map(r => r.board)));
    });
  });

  it('en 2º y 3º hay tableros fijos donde no se pueden coger todas las monedas', () => {
    ['p2', 'p3'].forEach(course => {
      const own = data.boards.filter(b => b.courses.includes(course));
      const partial = own.filter(b => programMaxCoins(b, 'relative').max < b.coins.length);
      expect(partial.length).toBeGreaterThan(2);
    });
  });
});
