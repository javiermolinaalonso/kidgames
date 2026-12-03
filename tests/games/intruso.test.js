/**
 * Tests del juego ¿Cuál es el intruso?
 */

describe('¿Cuál es el intruso?', () => {
  const data = readGameData('intruso');
  const categoryOf = label => data.categories.find(c => c.members.some(m => m.label === label));

  it('carga sus rondas desde un JSON (dataSource) y no lleva rondas propias', () => {
    expect(IntrusoGame.dataSource).toBe('intruso');
    expect(IntrusoGame.rounds.length).toBe(0);
    expect(IntrusoGame.roundCount).toBeGreaterThanOrEqual(5);
  });

  it('tiene ID, título, motor quiz y cursos Infantil 4 años a 2º', () => {
    expect(IntrusoGame.id).toBe('intruso');
    expect(IntrusoGame.title).toBe('¿Cuál es el intruso?');
    expect(IntrusoGame.mode).toBe('quiz');
    expect(IntrusoGame.courses.join()).toBe('inf4,inf5,p1,p2');
    expect(IntrusoGame.area).toBe('inf_de');
  });

  it('tiene ficha curricular con enlace oficial', () => {
    expect(IntrusoGame.curriculum.competencias.length).toBeGreaterThan(0);
    expect(IntrusoGame.curriculum.criterios.length).toBeGreaterThan(0);
    expect(IntrusoGame.curriculum.saberes.length).toBeGreaterThan(0);
    expect(IntrusoGame.curriculum.source).toContain('educagob');
  });

  it('los datos tienen al menos 50 miembros y ningún nombre repetido', () => {
    const labels = data.categories.flatMap(c => c.members.map(m => m.label));
    expect(labels.length).toBeGreaterThanOrEqual(50);
    expect(new Set(labels).size).toBe(labels.length);
  });

  it('cada ronda tiene una sola respuesta correcta y opciones distintas', () => {
    ['inf4', 'inf5', 'p1', 'p2'].forEach(course => {
      const level = data.config.oddOneOut.byCourse[course];
      for (let i = 0; i < 60; i++) {
        const [round] = generateOddRounds(data, 1, course);
        expect(round.options.length).toBe(level.options);
        expect(round.options.filter(o => o.correct).length).toBe(1);
        expect(new Set(round.options.map(o => o.aria)).size).toBe(level.options);
        expect(JSON.stringify(round).includes('{img:')).toBe(false);
      }
    });
  });

  it('los demás elementos son de una categoría y el intruso de otra (lejana o cercana según el curso)', () => {
    const check = (course, expectedDistance) => {
      for (let i = 0; i < 60; i++) {
        const [round] = generateOddRounds(data, 1, course);
        const odd = round.options.find(o => o.correct).aria;
        const rest = round.options.filter(o => !o.correct).map(o => categoryOf(o.aria));
        expect(new Set(rest.map(c => c.id)).size).toBe(1);
        const main = rest[0];
        const oddCat = categoryOf(odd);
        expect(oddCat.id === main.id).toBe(false);
        if (expectedDistance === 'far') expect(oddCat.group === main.group).toBe(false);
        if (expectedDistance === 'near') expect(oddCat.group === main.group).toBe(true);
      }
    };
    check('inf4', 'far');
    check('inf5', 'far');
    check('p2', 'near');
  });

  it('cada curso solo usa categorías disponibles para él', () => {
    const allowed = new Set(data.categories.filter(c => !c.courses || c.courses.includes('inf4')).flatMap(c => c.members.map(m => m.label)));
    for (let i = 0; i < 60; i++) {
      generateOddRounds(data, 1, 'inf4')[0].options.forEach(o => expect(allowed.has(o.aria)).toBe(true));
    }
  });
});
