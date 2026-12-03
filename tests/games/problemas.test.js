/**
 * Tests for Problemas del día a día game
 */

describe('Problemas del día a día', () => {
  it('tiene ID único', () => {
    expect(ProblemasGame.id).toBe('problemas');
  });

  it('tiene título y subtítulo', () => {
    expect(ProblemasGame.title).toBe('Problemas del día a día');
    expect(ProblemasGame.subtitle).toBeDefined();
  });

  it('tiene al menos 5 rondas', () => {
    expect(ProblemasGame.rounds.length).toBeGreaterThanOrEqual(5);
  });

  it('cada ronda tiene explicación', () => {
    ProblemasGame.rounds.forEach((round, i) => {
      expect(round.explanation).toBeDefined();
      expect(round.explanation.length).toBeGreaterThan(5);
    });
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

  it('cada ronda tiene exactamente una respuesta correcta', () => {
    ProblemasGame.rounds.forEach((round, i) => {
      const correctCount = round.options.filter(o => o.correct).length;
      expect(correctCount).toBe(1);
    });
  });
});
