/**
 * Tests for Simetría y patrones game
 */

describe('Simetría y patrones', () => {
  it('tiene ID único', () => {
    expect(SimetriaGame.id).toBe('simetria');
  });

  it('tiene título y subtítulo', () => {
    expect(SimetriaGame.title).toBe('Simetría y patrones');
    expect(SimetriaGame.subtitle).toBeDefined();
  });

  it('tiene al menos 5 rondas', () => {
    expect(SimetriaGame.rounds.length).toBeGreaterThanOrEqual(5);
  });

  it('cada ronda tiene explicación', () => {
    SimetriaGame.rounds.forEach((round, i) => {
      expect(round.explanation).toBeDefined();
      expect(round.explanation.length).toBeGreaterThan(5);
    });
  });

  it('usa el motor quiz', () => {
    expect(SimetriaGame.mode).toBe('quiz');
  });

  it('tiene cursos de primaria ciclo 1 y 2', () => {
    expect(SimetriaGame.courses).toContain('p1');
    expect(SimetriaGame.courses).toContain('p2');
    expect(SimetriaGame.courses).toContain('p3');
  });

  it('tiene área de Educación Artística', () => {
    expect(SimetriaGame.area).toBe('art');
  });

  it('tiene curriculum LOMLOE completo', () => {
    expect(SimetriaGame.curriculum).toBeDefined();
    expect(SimetriaGame.curriculum.etapa).toBe('Educación Primaria');
    expect(SimetriaGame.curriculum.competencias.length).toBeGreaterThan(0);
    expect(SimetriaGame.curriculum.criterios.length).toBeGreaterThan(0);
    expect(SimetriaGame.curriculum.saberes.length).toBeGreaterThan(0);
    expect(SimetriaGame.curriculum.source).toContain('educagob');
  });

  it('cada ronda tiene exactamente una respuesta correcta', () => {
    SimetriaGame.rounds.forEach((round, i) => {
      const correctCount = round.options.filter(o => o.correct).length;
      expect(correctCount).toBe(1);
    });
  });
});
