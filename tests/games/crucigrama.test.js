/**
 * Tests del juego Crucigrama
 */

describe('Crucigrama', () => {
  const data = readGameData('crucigrama');
  const cfg = data.config.crossword;

  it('carga sus datos desde un JSON, sin rondas propias y con un único crucigrama', () => {
    expect(CrucigramaGame.dataSource).toBe('crucigrama');
    expect(CrucigramaGame.rounds.length).toBe(0);
    expect(CrucigramaGame.roundCount).toBe(1);
    expect(data.config.roundCount).toBe(1);
  });

  it('metadatos: motor crossword, Lengua, de 1º a 6º', () => {
    expect(CrucigramaGame.mode).toBe('crossword');
    expect(CrucigramaGame.area).toBe('len');
    expect(CrucigramaGame.courses.join()).toBe('p1,p2,p3,p4,p5,p6');
  });

  it('ficha curricular con enlace oficial', () => {
    expect(CrucigramaGame.curriculum.competencias.length).toBeGreaterThan(0);
    expect(CrucigramaGame.curriculum.criterios.length).toBeGreaterThan(0);
    expect(CrucigramaGame.curriculum.saberes.length).toBeGreaterThan(0);
    expect(CrucigramaGame.curriculum.source).toContain('educagob');
  });

  it('la dificultad crece con el curso: más palabras y más largas', () => {
    const courses = CrucigramaGame.courses;
    for (let i = 1; i < courses.length; i++) {
      const prev = cfg.byCourse[courses[i - 1]], cur = cfg.byCourse[courses[i]];
      expect(cur.words).toBeGreaterThan(prev.words);
      expect(cur.maxLen >= prev.maxLen).toBe(true);
    }
    expect(cfg.byCourse.p1.clue).toBe('image');
    expect(cfg.byCourse.p3.clue).toBe('image+text');
    expect(cfg.byCourse.p6.clue).toBe('text');
  });

  it('cada curso genera un crucigrama con sus palabras, pistas y sin tokens sin resolver', () => {
    CrucigramaGame.courses.forEach(course => {
      const level = cfg.byCourse[course];
      for (let i = 0; i < 4; i++) {
        const rounds = generateCrosswordRounds(data, course);
        expect(rounds.length).toBe(1);
        const round = rounds[0];
        expect(round.words.length).toBe(level.words);
        expect(round.rows <= level.size && round.cols <= level.size).toBe(true);
        round.words.forEach(w => {
          expect(w.answer.length >= level.minLen && w.answer.length <= level.maxLen).toBe(true);
          if (!level.enye) expect(w.answer.includes('Ñ')).toBe(false);
          if (level.clue !== 'text') expect(w.img).toContain('emoji-img');
          if (level.clue !== 'image') expect(w.clue.length).toBeGreaterThan(3);
          // la palabra está escrita en la cuadrícula
          const letters = w.answer.split('').map((_, k) => w.dir === 'across' ? round.grid[w.row][w.col + k] : round.grid[w.row + k][w.col]).join('');
          expect(letters).toBe(w.answer);
        });
        expect(new Set(round.words.map(w => w.answer)).size).toBe(round.words.length);
        expect(/\{|\}|undefined/.test(round.prompt + round.say + round.explanation)).toBe(false);
      }
    });
  });
});
