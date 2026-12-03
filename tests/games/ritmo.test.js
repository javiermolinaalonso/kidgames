/**
 * Tests for Ritmo y figuras musicales game
 */

describe('Ritmo y figuras musicales', () => {
  it('carga sus rondas desde un JSON (dataSource)', () => {
    expect(typeof RitmoGame.dataSource).toBe('string');
    expect(RitmoGame.roundCount).toBeGreaterThanOrEqual(5);
  });

  it('tiene ID único', () => {
    expect(RitmoGame.id).toBe('ritmo');
  });

  it('tiene título y subtítulo', () => {
    expect(RitmoGame.title).toBe('Ritmo y figuras musicales');
    expect(RitmoGame.subtitle).toBeDefined();
  });

  it('usa el motor quiz', () => {
    expect(RitmoGame.mode).toBe('quiz');
  });

  it('tiene cursos de primaria', () => {
    expect(RitmoGame.courses).toContain('p2');
    expect(RitmoGame.courses).toContain('p3');
    expect(RitmoGame.courses).toContain('p4');
  });

  it('tiene área de Educación Artística', () => {
    expect(RitmoGame.area).toBe('art');
  });

  it('tiene curriculum LOMLOE completo', () => {
    expect(RitmoGame.curriculum).toBeDefined();
    expect(RitmoGame.curriculum.etapa).toBe('Educación Primaria');
    expect(RitmoGame.curriculum.competencias.length).toBeGreaterThan(0);
    expect(RitmoGame.curriculum.criterios.length).toBeGreaterThan(0);
    expect(RitmoGame.curriculum.saberes.length).toBeGreaterThan(0);
    expect(RitmoGame.curriculum.source).toContain('educagob');
  });

});
