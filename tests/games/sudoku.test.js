/**
 * Tests del juego Sudoku
 */

describe('Sudoku', () => {
  const data = readGameData('sudoku');
  const cfg = data.config.sudoku;

  it('carga sus rondas desde un JSON y no lleva rondas propias', () => {
    expect(SudokuGame.dataSource).toBe('sudoku');
    expect(SudokuGame.rounds.length).toBe(0);
    expect(SudokuGame.roundCount).toBe(1);
    expect(data.config.roundCount).toBe(1);
  });

  it('metadatos: motor sudoku, Matemáticas, de Infantil 5 años a 6º', () => {
    expect(SudokuGame.mode).toBe('sudoku');
    expect(SudokuGame.area).toBe('mat');
    expect(SudokuGame.courses.join()).toBe('inf5,p1,p2,p3,p4,p5,p6');
  });

  it('ficha curricular con enlace oficial', () => {
    expect(SudokuGame.curriculum.competencias.length).toBeGreaterThan(0);
    expect(SudokuGame.curriculum.criterios.length).toBeGreaterThan(0);
    expect(SudokuGame.curriculum.saberes.length).toBeGreaterThan(0);
    expect(SudokuGame.curriculum.source).toContain('educagob');
  });

  it('la dificultad crece con el curso: tablero y casillas vacías', () => {
    const courses = SudokuGame.courses;
    for (let i = 1; i < courses.length; i++) {
      const prev = cfg.byCourse[courses[i - 1]], cur = cfg.byCourse[courses[i]];
      expect(cur.size >= prev.size).toBe(true);
      if (cur.size === prev.size) expect(cur.empty[0]).toBeGreaterThan(prev.empty[1] - 1);
    }
    expect(cfg.byCourse.inf5.symbols.length).toBe(4);
    expect(cfg.byCourse.p1.symbols).toBe(undefined);
  });

  it('cada curso genera sus sudokus con solución única y las vacías de su nivel', () => {
    SudokuGame.courses.forEach(course => {
      const level = cfg.byCourse[course];
      for (let i = 0; i < 3; i++) {
        const rounds = generateSudokuRounds(data, course);
        expect(rounds.length).toBe(1);
        rounds.forEach(round => {
          const empties = round.puzzle.flat().filter(v => !v).length;
          expect(empties >= level.empty[0] && empties <= level.empty[1]).toBe(true);
          expect(sudokuSolve(round.puzzle.map(row => row.slice()), round.box, 2)).toBe(1);
          if (level.logic) expect(sudokuSolvableBy(round.puzzle, round.box, level.logic)).toBe(true);
          expect(/\{|\}|undefined/.test(round.prompt + round.say + round.explanation)).toBe(false);
          if (round.symbols) round.symbols.forEach(s => expect(s.html).toContain('emoji-img'));
        });
      }
    });
  });
});
