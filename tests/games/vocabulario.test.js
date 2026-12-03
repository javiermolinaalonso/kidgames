/**
 * Tests for My House game
 */

describe('My House', () => {
  it('tiene ID único', () => {
    expect(VocabularioGame.id).toBe('vocabulario');
  });

  it('tiene título y subtítulo', () => {
    expect(VocabularioGame.title).toBe('My House');
    expect(VocabularioGame.subtitle).toBeDefined();
  });

  it('tiene al menos 5 rondas', () => {
    expect(VocabularioGame.rounds.length).toBeGreaterThanOrEqual(5);
  });

  it('cada ronda tiene explicación', () => {
    VocabularioGame.rounds.forEach((round, i) => {
      expect(round.explanation).toBeDefined();
      expect(round.explanation.length).toBeGreaterThan(5);
    });
  });

  it('usa el motor quiz', () => {
    expect(VocabularioGame.mode).toBe('quiz');
  });

  it('tiene cursos de primaria ciclo 1 y 2', () => {
    expect(VocabularioGame.courses).toContain('p1');
    expect(VocabularioGame.courses).toContain('p2');
    expect(VocabularioGame.courses).toContain('p3');
  });

  it('tiene área de Inglés', () => {
    expect(VocabularioGame.area).toBe('eng');
  });

  it('tiene curriculum LOMLOE completo', () => {
    expect(VocabularioGame.curriculum).toBeDefined();
    expect(VocabularioGame.curriculum.etapa).toBe('Educación Primaria');
    expect(VocabularioGame.curriculum.competencias.length).toBeGreaterThan(0);
    expect(VocabularioGame.curriculum.criterios.length).toBeGreaterThan(0);
    expect(VocabularioGame.curriculum.saberes.length).toBeGreaterThan(0);
    expect(VocabularioGame.curriculum.source).toContain('educagob');
  });

  it('cada ronda tiene exactamente una respuesta correcta', () => {
    VocabularioGame.rounds.forEach((round, i) => {
      const correctCount = round.options.filter(o => o.correct).length;
      expect(correctCount).toBe(1);
    });
  });
});
