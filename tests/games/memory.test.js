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

  it('metadatos: motor memory, Matemáticas, de Infantil 3 años a 6º', () => {
    expect(MemoryGame.mode).toBe('memory');
    expect(MemoryGame.area).toBe('mat');
    expect(MemoryGame.courses.join()).toBe('inf3,inf4,inf5,p1,p2,p3,p4,p5,p6');
  });

  it('ficha curricular con enlace oficial', () => {
    expect(MemoryGame.curriculum.competencias.length).toBeGreaterThan(0);
    expect(MemoryGame.curriculum.criterios.length).toBeGreaterThan(0);
    expect(MemoryGame.curriculum.saberes.length).toBeGreaterThan(0);
    expect(MemoryGame.curriculum.source).toContain('educagob');
  });

  it('la dificultad crece con el curso: más parejas y menos vista previa', () => {
    const courses = MemoryGame.courses;
    for (let i = 1; i < courses.length; i++) {
      expect(cfg.byCourse[courses[i]].pairs >= cfg.byCourse[courses[i - 1]].pairs).toBe(true);
      expect(cfg.byCourse[courses[i]].preview <= cfg.byCourse[courses[i - 1]].preview).toBe(true);
    }
    expect(cfg.byCourse.inf3.pairs).toBe(3);
    expect(cfg.byCourse.p6.pairs).toBe(12);
    ['inf3', 'inf4', 'inf5', 'p1'].forEach(c => expect(cfg.byCourse[c].preview).toBeGreaterThan(0));
    ['p2', 'p3', 'p4', 'p5', 'p6'].forEach(c => expect(cfg.byCourse[c].preview).toBe(0));
  });

  it('solo imágenes: ninguna baraja tiene tipo, texto ni segunda carta distinta', () => {
    Object.values(cfg.byCourse).forEach(l => expect('kind' in l).toBe(false));
    data.decks.forEach(dk => {
      expect('kind' in dk).toBe(false);
      dk.pairs.forEach(p => {
        expect(/^\{img:[a-z_]+\/[a-z0-9_]+\}$/.test(p.a)).toBe(true);
        expect('b' in p).toBe(false);
      });
    });
  });

  it('en los cursos altos hay barajas temáticas de imágenes parecidas', () => {
    ['p4', 'p5', 'p6'].forEach(c => {
      const ids = data.decks.filter(dk => dk.courses.includes(c)).map(dk => dk.id);
      expect(ids).toContain('frutas');
      expect(ids).toContain('caras');
      expect(ids.includes('animales')).toBe(false);
    });
  });
});
