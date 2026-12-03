/**
 * Tests del juego Series numéricas
 */

describe('Series numéricas', () => {
  const data = readGameData('series');
  const cfg = data.config.sequence;
  const isPrime = n => n > 1 && Array.from({ length: Math.floor(Math.sqrt(n)) - 1 }, (_, i) => i + 2).every(d => n % d !== 0);
  const num = label => Number(String(label).replace(/\./g, ''));

  it('carga sus rondas desde un JSON y no lleva rondas propias', () => {
    expect(SeriesGame.dataSource).toBe('series');
    expect(SeriesGame.rounds.length).toBe(0);
    expect(SeriesGame.roundCount).toBeGreaterThanOrEqual(5);
  });

  it('metadatos: quiz, Matemáticas, 1º a 6º', () => {
    expect(SeriesGame.id).toBe('series');
    expect(SeriesGame.mode).toBe('quiz');
    expect(SeriesGame.area).toBe('mat');
    expect(SeriesGame.courses.join()).toBe('p1,p2,p3,p4,p5,p6');
  });

  it('ficha curricular con enlace oficial', () => {
    expect(SeriesGame.curriculum.competencias.length).toBeGreaterThan(0);
    expect(SeriesGame.curriculum.criterios.length).toBeGreaterThan(0);
    expect(SeriesGame.curriculum.saberes.length).toBeGreaterThan(0);
    expect(SeriesGame.curriculum.source).toContain('educagob');
  });

  it('cada curso genera rondas con 4 opciones distintas y una sola correcta', () => {
    SeriesGame.courses.forEach(course => {
      for (let i = 0; i < 100; i++) {
        const [round] = generateSequenceRounds(data, 1, course);
        expect(round.options.length).toBe(4);
        expect(round.options.filter(o => o.correct).length).toBe(1);
        expect(new Set(round.options.map(o => o.label)).size).toBe(4);
        expect(round.visual).toContain('seq-n--blank');
        expect(/NaN|undefined|\{|\}/.test(round.explanation + round.visual)).toBe(false);
      }
    });
  });

  it('la respuesta correcta cumple la regla de la serie', () => {
    SeriesGame.courses.forEach(course => {
      for (let i = 0; i < 150; i++) {
        const [round] = generateSequenceRounds(data, 1, course);
        const { kind, terms, hiddenIndex, answer } = round.meta;
        expect(num(round.options.find(o => o.correct).label)).toBe(answer);
        expect(terms[hiddenIndex]).toBe(answer);
        const diffs = terms.slice(1).map((t, k) => t - terms[k]);
        if (kind === 'add' || kind === 'sub' || kind === 'parity' || kind === 'multiples') expect(new Set(diffs).size).toBe(1);
        if (kind === 'mul' || kind === 'div') expect(new Set(terms.slice(1).map((t, k) => (kind === 'mul' ? t / terms[k] : terms[k] / t))).size).toBe(1);
        if (kind === 'parity') expect(new Set(terms.map(t => t % 2)).size).toBe(1);
        if (kind === 'fibonacci') terms.slice(2).forEach((t, k) => expect(t).toBe(terms[k] + terms[k + 1]));
        if (kind === 'primes') expect(terms.every(isPrime)).toBe(true);
        if (kind === 'squares') expect(terms.every(t => Number.isInteger(Math.sqrt(t)))).toBe(true);
        if (kind === 'growing') expect(diffs.every((d, k) => k === 0 || d > diffs[k - 1])).toBe(true);
      }
    });
  });

  it('los primos y los cubos solo aparecen en 6º', () => {
    ['p1', 'p2', 'p3', 'p4', 'p5'].forEach(course => {
      const kinds = cfg.byCourse[course].patterns.map(p => p.kind);
      expect(kinds.includes('primes') || kinds.includes('cubes')).toBe(false);
    });
    expect(cfg.byCourse.p6.patterns.some(p => p.kind === 'primes')).toBe(true);
  });

  it('respeta el máximo del curso, no hay negativos y en p1-p2 la serie siempre se pide al final', () => {
    SeriesGame.courses.forEach(course => {
      for (let i = 0; i < 100; i++) {
        const [round] = generateSequenceRounds(data, 1, course);
        const { terms, hiddenIndex } = round.meta;
        expect(terms.every(t => t >= 0 && t <= cfg.byCourse[course].max)).toBe(true);
        if (course === 'p1' || course === 'p2') expect(hiddenIndex).toBe(terms.length - 1);
      }
    });
  });

  it('una partida no repite la misma serie', () => {
    SeriesGame.courses.forEach(course => {
      for (let i = 0; i < 20; i++) {
        const rounds = generateSequenceRounds(data, 8, course);
        const keys = rounds.map(r => `${r.meta.kind}:${r.meta.terms.join()}:${r.meta.hiddenIndex}`);
        expect(new Set(keys).size).toBe(8);
      }
    });
  });
});
