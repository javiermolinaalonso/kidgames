/**
 * Tests del juego Comunidades y capitales
 */

describe('Comunidades y capitales', () => {
  const data = readGameData('comunidades');

  it('carga sus rondas desde un JSON (dataSource) y no lleva rondas propias', () => {
    expect(ComunidadesGame.dataSource).toBe('comunidades');
    expect(ComunidadesGame.rounds.length).toBe(0);
    expect(ComunidadesGame.roundCount).toBeGreaterThanOrEqual(4);
  });

  it('tiene ID, título, motor match y cursos 5º-6º', () => {
    expect(ComunidadesGame.id).toBe('comunidades');
    expect(ComunidadesGame.title).toBe('Comunidades y capitales');
    expect(ComunidadesGame.mode).toBe('match');
    expect(ComunidadesGame.courses.join()).toBe('p5,p6');
    expect(ComunidadesGame.area).toBe('med');
  });

  it('tiene ficha curricular con enlace oficial', () => {
    expect(ComunidadesGame.curriculum.competencias.length).toBeGreaterThan(0);
    expect(ComunidadesGame.curriculum.criterios.length).toBeGreaterThan(0);
    expect(ComunidadesGame.curriculum.saberes.length).toBeGreaterThan(0);
    expect(ComunidadesGame.curriculum.source).toContain('educagob');
  });

  it('los datos tienen al menos 50 pares, con id único y modo válido', () => {
    expect(data.pairs.length).toBeGreaterThanOrEqual(50);
    expect(new Set(data.pairs.map(p => p.id)).size).toBe(data.pairs.length);
    data.pairs.forEach(p => expect(typeof data.config.match.modes[p.mode]).toBe('object'));
  });

  it('las rondas respetan el nivel de cada curso y son resolubles', () => {
    ['p5', 'p6'].forEach(course => {
      const level = data.config.match.byCourse[course];
      for (let i = 0; i < 40; i++) {
        const [round] = generateMatchRounds(data, 1, course);
        expect(round.items.length).toBe(level.items);
        expect(round.targets.length).toBe(level.targets);
        const targetIds = round.targets.map(t => t.id);
        expect(new Set(targetIds).size).toBe(targetIds.length);
        round.items.forEach(item => expect(targetIds).toContain(item.target));
        expect(new Set(round.items.map(item => item.target)).size).toBe(level.items);
      }
    });
  });

  it('5º solo practica capitales conocidas; 6º añade las menos conocidas y las provincias', () => {
    const known = new Set(data.pairs.filter(p => p.courses.includes('p5')).map(p => p.id));
    for (let i = 0; i < 40; i++) {
      generateMatchRounds(data, 1, 'p5')[0].items.forEach(item => expect(known.has(item.id)).toBe(true));
    }
    let provinces = 0;
    for (let i = 0; i < 80; i++) {
      if (generateMatchRounds(data, 1, 'p6')[0].items[0].id.startsWith('prov_')) provinces++;
    }
    expect(provinces).toBeGreaterThan(0);
  });
});
