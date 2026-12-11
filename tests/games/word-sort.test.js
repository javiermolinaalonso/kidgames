/**
 * Tests para el juego: Word sort
 */

describe('Word sort', () => {
  const game = GameRegistry.get('word-sort');
  const data = readGameData('word-sort');
  const binsFor = c => data.bins.filter(b => isAvailableFor(b, c)).map(b => b.id);
  const roundsFor = c => data.rounds.filter(r => isAvailableFor(r, c));

  it('está registrado, usa el motor sort y carga sus rondas desde JSON', () => {
    expect(game).toBeDefined();
    expect(game.mode).toBe('sort');
    expect(game.dataSource).toBe('word-sort');
    expect(game.roundCount).toBe(8);
  });

  it('es de Inglés para 4º a 6º', () => {
    expect(game.area).toBe('eng');
    expect(game.courses.join()).toBe('p4,p5,p6');
  });

  it('tiene curriculum LOMLOE de Lengua Extranjera (CE1, A. Comunicación)', () => {
    expect(game.curriculum.source).toContain('educagob');
    expect(game.curriculum.competencias.map(c => c.code).join()).toBe('CE1');
    expect(game.curriculum.criterios.every(c => c.startsWith('1.1'))).toBe(true);
    expect(game.curriculum.saberes.some(s => s.includes('lugares y entornos cercanos'))).toBe(true);
  });

  it('la voz y el texto de las tarjetas van en inglés', () => {
    expect(data.config.sort.lang).toBe('en-GB');
    expect(data.config.sort.prompt).toContain('lang="en"');
  });

  it('los grupos cambian con el curso: 3 en 4º, 4 en 5º y clases de palabras en 6º', () => {
    expect(binsFor('p4').join()).toBe('food,clothes,animals');
    expect(binsFor('p5').join()).toBe('food,clothes,jobs,places');
    expect(binsFor('p6').join()).toBe('noun,verb,adjective');
  });

  it('tiene al menos 90 palabras, todas con curso y explicación', () => {
    expect(data.rounds.length).toBeGreaterThanOrEqual(90);
    expect(data.rounds.every(r => r.name && r.courses && r.explanation)).toBe(true);
  });

  it('cada curso tiene palabras de todos sus grupos y pool suficiente', () => {
    for (const c of game.courses) {
      const pool = roundsFor(c);
      expect(pool.length).toBeGreaterThanOrEqual(game.roundCount * 2);
      expect(pool.every(r => binsFor(c).includes(r.bin))).toBe(true);
      const used = new Set(pool.map(r => r.bin));
      expect(binsFor(c).every(b => used.has(b))).toBe(true);
    }
  });

  it('en 4º todas las palabras tienen dibujo; en 5º algunas no', () => {
    expect(roundsFor('p4').every(r => /^\{img:[a-z_]+\/[a-z_]+\}$/.test(r.item))).toBe(true);
    const p5 = roundsFor('p5');
    expect(p5.some(r => !r.item)).toBe(true);
    expect(p5.filter(r => r.item).length).toBeGreaterThan(p5.length / 2);
  });

  it('en 6º solo texto, con frase de ejemplo que contiene la palabra y voz propia', () => {
    for (const r of roundsFor('p6')) {
      expect(!!r.item).toBe(false);
      expect(new RegExp(`(^|[^\\p{L}])${r.name}(?![\\p{L}])`, 'iu').test(r.sentence)).toBe(true);
      expect(r.say.startsWith(r.sentence)).toBe(true);
    }
  });

  it('en ningún curso se repite una palabra ni un dibujo', () => {
    for (const c of game.courses) {
      const names = roundsFor(c).map(r => r.name.toLowerCase());
      expect(new Set(names).size).toBe(names.length);
      const items = roundsFor(c).filter(r => r.item).map(r => r.item);
      expect(new Set(items).size).toBe(items.length);
    }
  });

  it('ningún dibujo coincide con el de su grupo', () => {
    for (const r of data.rounds) {
      const bin = data.bins.find(b => b.id === r.bin);
      expect(r.item === bin.emoji).toBe(false);
    }
  });
});
