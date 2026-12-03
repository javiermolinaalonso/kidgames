/**
 * Tests for Tablas de multiplicar game
 */

describe('Tablas de multiplicar', () => {
  it('tiene ID único', () => {
    expect(TablasGame.id).toBe('tablas');
  });

  it('tiene título y subtítulo', () => {
    expect(TablasGame.title).toBe('Tablas de multiplicar');
    expect(TablasGame.subtitle).toBeDefined();
  });

  it('tiene al menos 5 rondas', () => {
    expect(TablasGame.rounds.length).toBeGreaterThanOrEqual(5);
  });

  it('cada ronda tiene explicación', () => {
    TablasGame.rounds.forEach((round, i) => {
      expect(round.explanation).toBeDefined();
      expect(round.explanation.length).toBeGreaterThan(5);
    });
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

  it('cada ronda tiene exactamente una respuesta correcta', () => {
    TablasGame.rounds.forEach((round, i) => {
      const correctCount = round.options.filter(o => o.correct).length;
      expect(correctCount).toBe(1);
    });
  });
});
