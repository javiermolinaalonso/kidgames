/**
 * Tests para el juego: ¿Está vivo?
 */

describe('¿Está vivo?', () => {
  const game = GameRegistry.get('seres-vivos');
  const data = readGameData('seres-vivos');
  const binsFor = c => data.bins.filter(b => isAvailableFor(b, c)).map(b => b.id);
  const roundsFor = c => data.rounds.filter(r => isAvailableFor(r, c));

  it('está registrado, usa el motor sort y carga sus rondas desde JSON', () => {
    expect(game).toBeDefined();
    expect(game.mode).toBe('sort');
    expect(game.dataSource).toBe('seres-vivos');
    expect(game.roundCount).toBe(8);
  });

  it('es de Conocimiento del Medio para 5 años a 4º', () => {
    expect(game.area).toBe('med');
    expect(game.courses.join()).toBe('inf5,p1,p2,p3,p4');
  });

  it('tiene curriculum LOMLOE de Infantil (3.2) y Primaria (CE5, A.2)', () => {
    expect(game.curriculum.source).toContain('educagob');
    expect(game.curriculum.competencias.map(c => c.code).join()).toBe('CE3 (Infantil),CE5 (Primaria)');
    expect(game.curriculum.criterios[0]).toContain('seres vivos e inertes');
    expect(game.curriculum.saberes.some(s => s.includes('objetos inertes'))).toBe(true);
  });

  it('los cajones cambian con el curso', () => {
    expect(binsFor('inf5').join()).toBe('vivo,inerte');
    expect(binsFor('p1').join()).toBe('vivo,inerte');
    expect(binsFor('p2').join()).toBe('animal,planta,inerte');
    expect(binsFor('p3').join()).toBe('vertebrado,invertebrado');
    expect(binsFor('p4').join()).toBe('mamifero,ave,pez,reptil,anfibio');
  });

  it('tiene al menos 80 elementos con dibujo, todos con curso y explicación', () => {
    expect(data.rounds.length).toBeGreaterThanOrEqual(80);
    expect(data.rounds.every(r => /^\{img:[a-z_]+\/[a-z_]+\}$/.test(r.item) && r.courses && r.explanation)).toBe(true);
  });

  it('cada curso tiene elementos de todos sus cajones y pool suficiente', () => {
    for (const c of game.courses) {
      const pool = roundsFor(c);
      expect(pool.length).toBeGreaterThanOrEqual(game.roundCount * 2);
      expect(pool.every(r => binsFor(c).includes(r.bin))).toBe(true);
      const used = new Set(pool.map(r => r.bin));
      expect(binsFor(c).every(b => used.has(b))).toBe(true);
    }
  });

  it('ningún elemento repite la imagen de su cajón', () => {
    for (const r of data.rounds) {
      const bin = data.bins.find(b => b.id === r.bin);
      expect(r.item === bin.emoji).toBe(false);
    }
  });

  it('en ningún curso un mismo dibujo aparece dos veces', () => {
    for (const c of game.courses) {
      const items = roundsFor(c).map(r => r.item);
      expect(new Set(items).size).toBe(items.length);
    }
  });

  it('en 4º incluye los casos que confunden', () => {
    const p4 = Object.fromEntries(roundsFor('p4').map(r => [r.name, r.bin]));
    expect(p4['Pingüino']).toBe('ave');
    expect(p4['Ballena']).toBe('mamifero');
    expect(p4['Murciélago']).toBe('mamifero');
    expect(p4['Tortuga']).toBe('reptil');
    expect(p4['Tiburón']).toBe('pez');
  });

  it('juguetes que parecen vivos no lo están', () => {
    const p1 = Object.fromEntries(roundsFor('p1').map(r => [r.name, r.bin]));
    expect(p1['Robot']).toBe('inerte');
    expect(p1['Osito de peluche']).toBe('inerte');
    expect(p1['Seta']).toBe('vivo');
  });
});
