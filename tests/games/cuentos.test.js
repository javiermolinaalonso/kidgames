/**
 * Tests for Cuentos con pictogramas game
 */

describe('Cuentos con pictogramas', () => {
  it('carga sus rondas desde un JSON (dataSource)', () => {
    expect(typeof CuentosGame.dataSource).toBe('string');
    expect(CuentosGame.roundCount).toBeGreaterThanOrEqual(5);
  });

  it('tiene ID único', () => {
    expect(CuentosGame.id).toBe('cuentos');
  });

  it('tiene título y subtítulo', () => {
    expect(CuentosGame.title).toBe('Cuentos con pictogramas');
    expect(CuentosGame.subtitle).toBeDefined();
  });

  it('usa el motor quiz', () => {
    expect(CuentosGame.mode).toBe('quiz');
  });

  it('tiene cursos de infantil', () => {
    expect(CuentosGame.courses).toContain('inf3');
    expect(CuentosGame.courses).toContain('inf4');
    expect(CuentosGame.courses).toContain('inf5');
  });

  it('tiene área de Comunicación', () => {
    expect(CuentosGame.area).toBe('inf_co');
  });

  it('tiene curriculum LOMLOE completo', () => {
    expect(CuentosGame.curriculum).toBeDefined();
    expect(CuentosGame.curriculum.etapa).toBe('Educación Infantil');
    expect(CuentosGame.curriculum.competencias.length).toBeGreaterThan(0);
    expect(CuentosGame.curriculum.criterios.length).toBeGreaterThan(0);
    expect(CuentosGame.curriculum.saberes.length).toBeGreaterThan(0);
    expect(CuentosGame.curriculum.source).toContain('educagob');
  });

});
