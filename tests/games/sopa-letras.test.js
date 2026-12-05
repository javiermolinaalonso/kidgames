/**
 * Tests del juego Sopa de letras
 */

describe('Sopa de letras', () => {
  const data = readGameData('sopa-letras');
  const cfg = data.config.wordsearch;
  const VECTORS = { E: '0,1', S: '1,0', SE: '1,1', NE: '-1,1', W: '0,-1', N: '-1,0', NW: '-1,-1', SW: '1,-1' };

  it('carga sus rondas desde un JSON y no lleva rondas propias', () => {
    expect(SopaLetrasGame.dataSource).toBe('sopa-letras');
    expect(SopaLetrasGame.rounds.length).toBe(0);
    expect(SopaLetrasGame.roundCount).toBe(data.config.roundCount);
  });

  it('metadatos: motor wordsearch, Lengua, 1º a 6º', () => {
    expect(SopaLetrasGame.mode).toBe('wordsearch');
    expect(SopaLetrasGame.area).toBe('len');
    expect(SopaLetrasGame.courses.join()).toBe('p1,p2,p3,p4,p5,p6');
  });

  it('ficha curricular con enlace oficial', () => {
    expect(SopaLetrasGame.curriculum.competencias.length).toBeGreaterThan(0);
    expect(SopaLetrasGame.curriculum.criterios.length).toBeGreaterThan(0);
    expect(SopaLetrasGame.curriculum.saberes.length).toBeGreaterThan(0);
    expect(SopaLetrasGame.curriculum.source).toContain('educagob');
  });

  it('la dificultad crece con el curso: cuadrícula, nº de palabras y direcciones', () => {
    const courses = SopaLetrasGame.courses;
    for (let i = 1; i < courses.length; i++) {
      const prev = cfg.byCourse[courses[i - 1]], cur = cfg.byCourse[courses[i]];
      expect(cur.size).toBeGreaterThan(prev.size);
      expect(cur.words).toBeGreaterThan(prev.words);
      expect(cur.directions.length >= prev.directions.length).toBe(true);
    }
    expect(cfg.byCourse.p1.directions.join()).toBe('E,S');
    expect(cfg.byCourse.p6.directions.length).toBe(8);
  });

  it('cada curso genera sopas válidas: palabras del tema, colocadas una vez y en sus direcciones', () => {
    SopaLetrasGame.courses.forEach(course => {
      const level = cfg.byCourse[course];
      const allowed = level.directions.map(d => VECTORS[d]);
      for (let i = 0; i < 15; i++) {
        const rounds = generateWordSearchRounds(data, data.config.roundCount, course);
        expect(rounds.length).toBe(data.config.roundCount);
        expect(new Set(rounds.map(r => r.theme.id)).size).toBe(rounds.length);
        rounds.forEach(round => {
          expect(round.grid.length).toBe(level.size);
          expect(round.words.length).toBe(level.words);
          const theme = data.themes.find(t => t.id === round.theme.id);
          round.words.forEach(w => {
            expect(theme.words.some(x => x.word === w.word && (!x.courses || x.courses.includes(course)))).toBe(true);
            expect(w.cells.map(([r, c]) => round.grid[r][c]).join('')).toBe(w.key);
            expect(allowed.includes(`${w.cells[1][0] - w.cells[0][0]},${w.cells[1][1] - w.cells[0][1]}`)).toBe(true);
            expect(wordSearchOccurrences(round.grid, w.key).length).toBe(1);
          });
          if (!level.enye) expect(round.grid.some(row => row.includes('Ñ'))).toBe(false);
          expect(/\{|\}|undefined/.test(round.prompt + round.say + round.explanation)).toBe(false);
        });
      }
    });
  });

  it('en 1º solo hay palabras cortas de sílabas directas', () => {
    data.themes.forEach(t => t.words.filter(w => (w.courses || []).includes('p1')).forEach(w => {
      const k = wordSearchKey(w.word);
      expect(k.length >= 3 && k.length <= 5).toBe(true);
      expect(/[^AEIOU][^AEIOU]/.test(k)).toBe(false);
    }));
  });
});
