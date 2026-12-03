/**
 * Tests for Tablas de multiplicar game
 */

describe('Tablas de multiplicar', () => {
  it('carga sus rondas desde un JSON (dataSource)', () => {
    expect(typeof TablasGame.dataSource).toBe('string');
    expect(TablasGame.roundCount).toBeGreaterThanOrEqual(5);
  });

  it('tiene ID único', () => {
    expect(TablasGame.id).toBe('tablas');
  });

  it('tiene título y subtítulo', () => {
    expect(TablasGame.title).toBe('Tablas de multiplicar');
    expect(TablasGame.subtitle).toBeDefined();
  });

  it('usa el motor quiz', () => {
    expect(TablasGame.mode).toBe('quiz');
  });

  it('tiene cursos de primaria', () => {
    expect(TablasGame.courses).toContain('p2');
    expect(TablasGame.courses).toContain('p3');
    expect(TablasGame.courses).toContain('p4');
  });

  it('tiene área de Matemáticas', () => {
    expect(TablasGame.area).toBe('mat');
  });

  it('tiene curriculum LOMLOE completo', () => {
    expect(TablasGame.curriculum).toBeDefined();
    expect(TablasGame.curriculum.etapa).toBe('Educación Primaria');
    expect(TablasGame.curriculum.competencias.length).toBeGreaterThan(0);
    expect(TablasGame.curriculum.criterios.length).toBeGreaterThan(0);
    expect(TablasGame.curriculum.saberes.length).toBeGreaterThan(0);
    expect(TablasGame.curriculum.source).toContain('educagob');
  });

});
