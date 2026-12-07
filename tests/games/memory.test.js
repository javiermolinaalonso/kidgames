/**
 * Tests del juego Memory de parejas
 */

describe('Memory de parejas', () => {
  const data = readGameData('memory');
  const cfg = data.config.memory;

  it('carga sus datos desde un JSON, sin rondas propias y con un único memory', () => {
    expect(MemoryGame.dataSource).toBe('memory');
    expect(MemoryGame.rounds.length).toBe(0);
    expect(MemoryGame.roundCount).toBe(1);
    expect(data.config.roundCount).toBe(1);
  });

  it('metadatos: motor memory, Lengua, de Infantil 3 años a 6º', () => {
    expect(MemoryGame.mode).toBe('memory');
    expect(MemoryGame.area).toBe('len');
    expect(MemoryGame.courses.join()).toBe('inf3,inf4,inf5,p1,p2,p3,p4,p5,p6');
  });

  it('ficha curricular con enlace oficial', () => {
    expect(MemoryGame.curriculum.competencias.length).toBeGreaterThan(0);
    expect(MemoryGame.curriculum.criterios.length).toBeGreaterThan(0);
    expect(MemoryGame.curriculum.saberes.length).toBeGreaterThan(0);
    expect(MemoryGame.curriculum.source).toContain('educagob');
  });

  it('el número de parejas no baja con el curso y el tipo de pareja sigue la tabla', () => {
    const courses = MemoryGame.courses;
    for (let i = 1; i < courses.length; i++) expect(cfg.byCourse[courses[i]].pairs >= cfg.byCourse[courses[i - 1]].pairs).toBe(true);
    expect(courses.map(c => cfg.byCourse[c].kind).join()).toBe('same,same,same,word,word,relation,synonym,antonym,family');
    ['inf3', 'inf4', 'inf5', 'p1'].forEach(c => expect(cfg.byCourse[c].preview).toBeGreaterThan(0));
    ['p2', 'p3', 'p4', 'p5', 'p6'].forEach(c => expect(cfg.byCourse[c].preview).toBe(0));
  });
});
