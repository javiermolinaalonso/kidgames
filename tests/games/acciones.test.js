/**
 * Tests para el juego: What are they doing?
 */

describe('What are they doing?', () => {
  const game = GameRegistry.get('acciones');
  const data = readGameData('acciones');
  const roundsFor = c => data.rounds.filter(r => isAvailableFor(r, c));
  const answer = r => r.options.find(o => o.correct).label;

  it('está registrado, usa el motor quiz y carga sus rondas desde JSON', () => {
    expect(game).toBeDefined();
    expect(game.mode).toBe('quiz');
    expect(game.dataSource).toBe('acciones');
    expect(game.rounds.length).toBe(0);
  });

  it('es de Inglés para 4º, 5º y 6º', () => {
    expect(game.area).toBe('eng');
    expect(game.courses.join()).toBe('p4,p5,p6');
  });

  it('tiene curriculum LOMLOE de Lengua Extranjera (CE1, describir rutinas)', () => {
    expect(game.curriculum.source).toContain('educagob');
    expect(game.curriculum.competencias[0].code).toBe('CE1');
    expect(game.curriculum.criterios.some(c => c.startsWith('1.1.'))).toBe(true);
    expect(game.curriculum.saberes.some(s => s.includes('describir rutinas'))).toBe(true);
  });

  it('tiene al menos 60 rondas con dibujo, voz en inglés y un solo acierto', () => {
    expect(data.rounds.length).toBeGreaterThanOrEqual(60);
    for (const r of data.rounds) {
      expect(r.lang).toBe('en-GB');
      expect(r.prompt.startsWith('<span lang="en">')).toBe(true);
      expect(/\{img:[a-z]+\/[a-z_]+\}/.test(r.visual)).toBe(true);
      expect(r.options.length).toBe(3);
      expect(r.options.filter(o => o.correct).length).toBe(1);
      expect(r.options.every(o => o.lang === 'en')).toBe(true);
      expect(new Set(r.options.map(o => o.label)).size).toBe(3);
      expect(r.courses.length).toBe(1);
    }
  });

  it('cada curso tiene pool suficiente', () => {
    for (const c of game.courses) expect(roundsFor(c).length).toBeGreaterThanOrEqual(game.roundCount * 2);
  });

  it('4º: verbos sueltos, sin sujeto', () => {
    expect(roundsFor('p4').every(r => !/^(He|She|They|The) /.test(answer(r)))).toBe(true);
  });

  it('5º: presente continuo', () => {
    expect(roundsFor('p5').every(r => r.options.every(o => / (is|are) [a-z]+ing\b/.test(o.label)))).toBe(true);
  });

  it('6º: rutinas con hora y pasado de verbos irregulares', () => {
    const p6 = roundsFor('p6');
    const routines = p6.filter(r => r.prompt.includes('What does'));
    const past = p6.filter(r => r.prompt.includes('What did'));
    expect(routines.length + past.length).toBe(p6.length);
    expect(routines.length).toBeGreaterThanOrEqual(12);
    expect(past.length).toBeGreaterThanOrEqual(12);
    expect(routines.every(r => r.options.every(o => /o'clock|half past|quarter/.test(o.label)))).toBe(true);
    const wrongPast = /\b(eated|rided|writed|singed|runned|sleeped|maked|drawed|flied|catched|taked|waked|gived|builded|haved)\b/;
    expect(past.every(r => !wrongPast.test(answer(r)))).toBe(true);
  });
});
