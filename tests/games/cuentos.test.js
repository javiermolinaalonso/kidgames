/**
 * Tests for Cuentos con pictogramas game
 */

describe('Cuentos con pictogramas', () => {
  it('tiene ID único', () => {
    expect(CuentosGame.id).toBe('cuentos');
  });

  it('tiene título y subtítulo', () => {
    expect(CuentosGame.title).toBe('Cuentos con pictogramas');
    expect(CuentosGame.subtitle).toBeDefined();
  });

  it('tiene al menos 5 rondas', () => {
    expect(CuentosGame.rounds.length).toBeGreaterThanOrEqual(5);
  });

  it('cada ronda tiene explicación', () => {
    CuentosGame.rounds.forEach((round, i) => {
      expect(round.explanation).toBeDefined();
      expect(round.explanation.length).toBeGreaterThan(10);
    });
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

  it('cada ronda tiene exactamente una respuesta correcta', () => {
    CuentosGame.rounds.forEach((round, i) => {
      const correctCount = round.options.filter(o => o.correct).length;
      expect(correctCount).toBe(1);
    });
  });
});
