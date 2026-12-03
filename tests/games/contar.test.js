/**
 * Tests for Contar hasta 10 game
 */

describe('Contar hasta 10', () => {
  it('carga sus rondas desde un JSON (dataSource)', () => {
    expect(typeof ContarGame.dataSource).toBe('string');
    expect(ContarGame.roundCount).toBeGreaterThanOrEqual(5);
  });

  it('tiene ID único', () => {
    expect(ContarGame.id).toBe('contar');
  });

  it('tiene título y subtítulo', () => {
    expect(ContarGame.title).toBe('Contar hasta 10');
    expect(ContarGame.subtitle).toBeDefined();
  });

  it('usa el motor quiz', () => {
    expect(ContarGame.mode).toBe('quiz');
  });

  it('tiene cursos de infantil', () => {
    expect(ContarGame.courses).toContain('inf3');
    expect(ContarGame.courses).toContain('inf4');
    expect(ContarGame.courses).toContain('inf5');
  });

  it('tiene área de Descubrimiento del entorno', () => {
    expect(ContarGame.area).toBe('inf_de');
  });

  it('tiene curriculum LOMLOE completo', () => {
    expect(ContarGame.curriculum).toBeDefined();
    expect(ContarGame.curriculum.etapa).toBe('Educación Infantil');
    expect(ContarGame.curriculum.competencias.length).toBeGreaterThan(0);
    expect(ContarGame.curriculum.criterios.length).toBeGreaterThan(0);
    expect(ContarGame.curriculum.saberes.length).toBeGreaterThan(0);
    expect(ContarGame.curriculum.source).toContain('educagob');
  });

});
