/**
 * Tests for Cazador de erratas game
 */

describe('Cazador de erratas', () => {
  it('carga sus rondas desde un JSON (dataSource)', () => {
    expect(typeof OrtografiaGame.dataSource).toBe('string');
    expect(OrtografiaGame.roundCount).toBeGreaterThanOrEqual(5);
  });

  it('tiene ID único', () => {
    expect(OrtografiaGame.id).toBe('ortografia');
  });

  it('tiene título y subtítulo', () => {
    expect(OrtografiaGame.title).toBe('Cazador de erratas');
    expect(OrtografiaGame.subtitle).toBeDefined();
  });

  it('usa el motor quiz', () => {
    expect(OrtografiaGame.mode).toBe('quiz');
  });

  it('tiene cursos de primaria ciclo 2 y 3', () => {
    expect(OrtografiaGame.courses).toContain('p4');
    expect(OrtografiaGame.courses).toContain('p5');
    expect(OrtografiaGame.courses).toContain('p6');
  });

  it('tiene área de Lengua', () => {
    expect(OrtografiaGame.area).toBe('len');
  });

  it('tiene curriculum LOMLOE completo', () => {
    expect(OrtografiaGame.curriculum).toBeDefined();
    expect(OrtografiaGame.curriculum.etapa).toBe('Educación Primaria');
    expect(OrtografiaGame.curriculum.competencias.length).toBeGreaterThan(0);
    expect(OrtografiaGame.curriculum.criterios.length).toBeGreaterThan(0);
    expect(OrtografiaGame.curriculum.saberes.length).toBeGreaterThan(0);
    expect(OrtografiaGame.curriculum.source).toContain('educagob');
  });

});
