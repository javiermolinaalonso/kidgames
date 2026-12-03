/**
 * Tests for Problemas del día a día game
 */

describe('Problemas del día a día', () => {
  it('carga sus rondas desde un JSON (dataSource)', () => {
    expect(typeof ProblemasGame.dataSource).toBe('string');
    expect(ProblemasGame.roundCount).toBeGreaterThanOrEqual(5);
  });

  it('tiene ID único', () => {
    expect(ProblemasGame.id).toBe('problemas');
  });

  it('tiene título y subtítulo', () => {
    expect(ProblemasGame.title).toBe('Problemas del día a día');
    expect(ProblemasGame.subtitle).toBeDefined();
  });

  it('usa el motor quiz', () => {
    expect(ProblemasGame.mode).toBe('quiz');
  });

  it('tiene cursos de primaria', () => {
    expect(ProblemasGame.courses).toContain('p3');
    expect(ProblemasGame.courses).toContain('p4');
    expect(ProblemasGame.courses).toContain('p5');
  });

  it('tiene área de Matemáticas', () => {
    expect(ProblemasGame.area).toBe('mat');
  });

  it('tiene curriculum LOMLOE completo', () => {
    expect(ProblemasGame.curriculum).toBeDefined();
    expect(ProblemasGame.curriculum.etapa).toBe('Educación Primaria');
    expect(ProblemasGame.curriculum.competencias.length).toBeGreaterThan(0);
    expect(ProblemasGame.curriculum.criterios.length).toBeGreaterThan(0);
    expect(ProblemasGame.curriculum.saberes.length).toBeGreaterThan(0);
    expect(ProblemasGame.curriculum.source).toContain('educagob');
  });

});
