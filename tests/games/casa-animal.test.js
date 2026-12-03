/**
 * Tests para el juego: Cada animal a su casa (MatchEngine)
 */

describe('Cada animal a su casa', () => {
  const game = GameRegistry.get('casa-animal');

  it('está registrado en GameRegistry', () => {
    expect(game).toBeDefined();
  });

  it('usa el motor match con los datos de habitats-animales', () => {
    expect(game.mode).toBe('match');
    expect(game.dataSource).toBe('habitats-animales');
  });

  it('está asignado a 3º y 4º de primaria', () => {
    expect(game.courses).toContain('p3');
    expect(game.courses).toContain('p4');
  });

  it('tiene curriculum e instrucciones', () => {
    expect(game.curriculum).toBeDefined();
    expect(game.instructions.length).toBeGreaterThanOrEqual(2);
  });
});

describe('generateMatchRounds', () => {
  if (typeof Cole === 'undefined') {
    window.Cole = { shuffle: items => items.slice().sort(() => Math.random() - 0.5) };
  }
  const habitats = ['agua', 'polo', 'selva', 'bosque', 'granja'].map(id => ({ id, label: id, emoji: '' }));
  const entities = [];
  habitats.forEach(h => ['a', 'b'].forEach(n => entities.push({ id: `${h.id}_${n}`, label: `${h.id}${n}`, habitat: h.id, courses: n === 'a' ? ['p3', 'p4'] : ['p4'] })));
  const data = { habitats, entities, config: { match: { byCourse: { p3: { items: 3, targets: 3 }, p4: { items: 4, targets: 5 } } } } };

  it('p3 genera 3 elementos y 3 destinos; p4 genera 4 y 5', () => {
    const p3 = generateMatchRounds(data, 5, 'p3')[0];
    const p4 = generateMatchRounds(data, 5, 'p4')[0];
    expect(p3.items.length).toBe(3);
    expect(p3.targets.length).toBe(3);
    expect(p4.items.length).toBe(4);
    expect(p4.targets.length).toBe(5);
  });

  it('cada elemento tiene su destino entre los destinos y no se repiten hábitats', () => {
    generateMatchRounds(data, 20, 'p4').forEach(round => {
      const ids = round.targets.map(t => t.id);
      round.items.forEach(item => expect(ids.includes(item.target)).toBe(true));
      expect(new Set(round.items.map(i => i.target)).size).toBe(round.items.length);
    });
  });

  it('en p3 solo usa animales etiquetados para p3', () => {
    generateMatchRounds(data, 20, 'p3').forEach(round => {
      round.items.forEach(item => expect(item.id.endsWith('_a')).toBe(true));
    });
  });
});
