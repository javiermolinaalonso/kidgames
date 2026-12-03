/**
 * Tests for Línea del tiempo game
 */

describe('Línea del tiempo', () => {
  it('tiene ID único', () => {
    expect(HistoriaGame.id).toBe('historia');
  });

  it('tiene título y subtítulo', () => {
    expect(HistoriaGame.title).toBe('Línea del tiempo');
    expect(HistoriaGame.subtitle).toBeDefined();
  });

  it('tiene al menos 5 rondas', () => {
    expect(HistoriaGame.rounds.length).toBeGreaterThanOrEqual(5);
  });

  it('cada ronda tiene explicación', () => {
    HistoriaGame.rounds.forEach((round, i) => {
      expect(round.explanation).toBeDefined();
      expect(round.explanation.length).toBeGreaterThan(5);
    });
  });

  it('usa el motor quiz', () => {
    expect(HistoriaGame.mode).toBe('quiz');
  });

  it('tiene cursos de primaria ciclo 3', () => {
    expect(HistoriaGame.courses).toContain('p5');
    expect(HistoriaGame.courses).toContain('p6');
  });

  it('tiene área de Conocimiento del Medio', () => {
    expect(HistoriaGame.area).toBe('med');
  });

  it('tiene curriculum LOMLOE completo', () => {
    expect(HistoriaGame.curriculum).toBeDefined();
    expect(HistoriaGame.curriculum.etapa).toBe('Educación Primaria');
    expect(HistoriaGame.curriculum.competencias.length).toBeGreaterThan(0);
    expect(HistoriaGame.curriculum.criterios.length).toBeGreaterThan(0);
    expect(HistoriaGame.curriculum.saberes.length).toBeGreaterThan(0);
    expect(HistoriaGame.curriculum.source).toContain('educagob');
  });

  it('cada ronda tiene exactamente una respuesta correcta', () => {
    HistoriaGame.rounds.forEach((round, i) => {
      const correctCount = round.options.filter(o => o.correct).length;
      expect(correctCount).toBe(1);
    });
  });
});
