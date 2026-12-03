/**
 * Tests for Cazador de erratas game
 */

describe('Cazador de erratas', () => {
  it('tiene ID único', () => {
    expect(OrtografiaGame.id).toBe('ortografia');
  });

  it('tiene título y subtítulo', () => {
    expect(OrtografiaGame.title).toBe('Cazador de erratas');
    expect(OrtografiaGame.subtitle).toBeDefined();
  });

  it('tiene al menos 5 rondas', () => {
    expect(OrtografiaGame.rounds.length).toBeGreaterThanOrEqual(5);
  });

  it('cada ronda tiene explicación', () => {
    OrtografiaGame.rounds.forEach((round, i) => {
      expect(round.explanation).toBeDefined();
      expect(round.explanation.length).toBeGreaterThan(5);
    });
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

  it('cada ronda tiene al menos una respuesta correcta', () => {
    OrtografiaGame.rounds.forEach((round, i) => {
      const correctCount = round.options.filter(o => o.correct).length;
      expect(correctCount).toBeGreaterThanOrEqual(1);
    });
  });
});
