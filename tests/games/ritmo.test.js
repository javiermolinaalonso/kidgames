/**
 * Tests for Ritmo y figuras musicales game
 */

describe('Ritmo y figuras musicales', () => {
  it('tiene ID único', () => {
    expect(RitmoGame.id).toBe('ritmo');
  });

  it('tiene título y subtítulo', () => {
    expect(RitmoGame.title).toBe('Ritmo y figuras musicales');
    expect(RitmoGame.subtitle).toBeDefined();
  });

  it('tiene al menos 5 rondas', () => {
    expect(RitmoGame.rounds.length).toBeGreaterThanOrEqual(5);
  });

  it('cada ronda tiene explicación', () => {
    RitmoGame.rounds.forEach((round, i) => {
      expect(round.explanation).toBeDefined();
      expect(round.explanation.length).toBeGreaterThan(5);
    });
  });

  it('usa el motor quiz', () => {
    expect(RitmoGame.mode).toBe('quiz');
  });

  it('tiene cursos de primaria', () => {
    expect(RitmoGame.courses).toContain('p2');
    expect(RitmoGame.courses).toContain('p3');
    expect(RitmoGame.courses).toContain('p4');
  });

  it('tiene área de Educación Artística', () => {
    expect(RitmoGame.area).toBe('art');
  });

  it('tiene curriculum LOMLOE completo', () => {
    expect(RitmoGame.curriculum).toBeDefined();
    expect(RitmoGame.curriculum.etapa).toBe('Educación Primaria');
    expect(RitmoGame.curriculum.competencias.length).toBeGreaterThan(0);
    expect(RitmoGame.curriculum.criterios.length).toBeGreaterThan(0);
    expect(RitmoGame.curriculum.saberes.length).toBeGreaterThan(0);
    expect(RitmoGame.curriculum.source).toContain('educagob');
  });

  it('cada ronda tiene exactamente una respuesta correcta', () => {
    RitmoGame.rounds.forEach((round, i) => {
      const correctCount = round.options.filter(o => o.correct).length;
      expect(correctCount).toBe(1);
    });
  });
});
