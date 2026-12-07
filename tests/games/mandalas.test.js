/**
 * Tests del juego Colorear mandalas
 */

describe('Colorear mandalas', () => {
  const data = readGameData('mandalas');
  const cfg = data.config.coloring;

  it('carga sus datos desde un JSON, sin rondas propias y con un único mandala por partida', () => {
    expect(MandalasGame.dataSource).toBe('mandalas');
    expect(MandalasGame.rounds.length).toBe(0);
    expect(MandalasGame.roundCount).toBe(1);
    expect(data.config.roundCount).toBe(1);
  });

  it('metadatos: motor coloring, Educación Artística, de Infantil 3 años a 6º', () => {
    expect(MandalasGame.mode).toBe('coloring');
    expect(MandalasGame.area).toBe('art');
    expect(MandalasGame.courses.join()).toBe('inf3,inf4,inf5,p1,p2,p3,p4,p5,p6');
  });

  it('ficha curricular con enlace oficial', () => {
    expect(MandalasGame.curriculum.competencias.length).toBeGreaterThan(0);
    expect(MandalasGame.curriculum.criterios.length).toBeGreaterThan(0);
    expect(MandalasGame.curriculum.source).toContain('educagob');
  });

  it('la dificultad crece con el curso: más secciones, más finas y más colores', () => {
    const courses = MandalasGame.courses;
    for (let i = 1; i < courses.length; i++) {
      const prev = cfg.byCourse[courses[i - 1]], cur = cfg.byCourse[courses[i]];
      expect(cur.minSections >= prev.minSections && cur.maxSections > prev.maxSections).toBe(true);
      expect(cur.minSectionSize <= prev.minSectionSize).toBe(true);
      expect(cur.colors >= prev.colors).toBe(true);
    }
  });
});
