/**
 * Tests para el juego: Las estaciones y el tiempo
 */

describe('Las estaciones y el tiempo', () => {
  const game = GameRegistry.get('estaciones');
  const data = readGameData('estaciones');
  const binsFor = c => data.bins.filter(b => isAvailableFor(b, c)).map(b => b.id);
  const roundsFor = c => data.rounds.filter(r => isAvailableFor(r, c));

  it('está registrado, usa el motor sort y carga sus rondas desde JSON', () => {
    expect(game).toBeDefined();
    expect(game.mode).toBe('sort');
    expect(game.dataSource).toBe('estaciones');
    expect(game.roundCount).toBe(6);
  });

  it('es de Descubrimiento del entorno para 3 años a 1º', () => {
    expect(game.area).toBe('inf_de');
    expect(game.courses.join()).toBe('inf3,inf4,inf5,p1');
    expect(game.level).toBe(1);
  });

  it('tiene curriculum LOMLOE de Infantil (3.3) y Primaria (5.2)', () => {
    expect(game.curriculum.source).toContain('educagob');
    expect(game.curriculum.criterios.some(c => c.startsWith('3.3.'))).toBe(true);
    expect(game.curriculum.criterios.some(c => c.startsWith('5.2.'))).toBe(true);
    expect(game.curriculum.saberes.some(s => s.includes('estaciones, ciclos, calendario'))).toBe(true);
    expect(game.curriculum.saberes.some(s => s.includes('Fenómenos atmosféricos'))).toBe(true);
  });

  it('los grupos cambian con el curso: sol/lluvia, frío/calor y las cuatro estaciones', () => {
    expect(binsFor('inf3').join()).toBe('sol,lluvia');
    expect(binsFor('inf4').join()).toBe('frio,calor');
    expect(binsFor('inf5').join()).toBe('primavera,verano,otono,invierno');
    expect(binsFor('p1').join()).toBe('primavera,verano,otono,invierno');
  });

  it('tiene al menos 60 dibujos, todos con curso, voz y explicación', () => {
    expect(data.rounds.length).toBeGreaterThanOrEqual(60);
    expect(data.rounds.every(r => r.name && r.courses && r.say && r.explanation)).toBe(true);
    expect(data.rounds.every(r => /^\{img:[a-z_]+\/[a-z_]+\}$/.test(r.item))).toBe(true);
  });

  it('cada curso tiene dibujos de todos sus grupos y pool suficiente', () => {
    for (const c of game.courses) {
      const pool = roundsFor(c);
      expect(pool.length).toBeGreaterThanOrEqual(game.roundCount * 2);
      expect(pool.every(r => binsFor(c).includes(r.bin))).toBe(true);
      const used = new Set(pool.map(r => r.bin));
      expect(binsFor(c).every(b => used.has(b))).toBe(true);
    }
  });

  it('1º tiene más dibujos que 5 años (fiestas y alimentos de temporada)', () => {
    expect(roundsFor('p1').length).toBeGreaterThan(roundsFor('inf5').length);
    expect(roundsFor('inf5').every(r => isAvailableFor(r, 'p1'))).toBe(true);
  });

  it('en ningún curso se repite un nombre ni un dibujo', () => {
    for (const c of game.courses) {
      const names = roundsFor(c).map(r => r.name.toLowerCase());
      expect(new Set(names).size).toBe(names.length);
      const items = roundsFor(c).map(r => r.item);
      expect(new Set(items).size).toBe(items.length);
    }
  });

  it('ningún dibujo coincide con el de un grupo de su curso', () => {
    for (const r of data.rounds) {
      const binImgs = data.bins.filter(b => r.courses.some(c => isAvailableFor(b, c))).map(b => b.emoji);
      expect(binImgs.includes(r.item)).toBe(false);
    }
  });
});
