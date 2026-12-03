/**
 * Tests for El cuerpo humano game
 */

describe('El cuerpo humano', () => {
  it('tiene ID único', () => {
    expect(CuerpoGame.id).toBe('cuerpo');
  });

  it('tiene título y subtítulo', () => {
    expect(CuerpoGame.title).toBe('El cuerpo humano');
    expect(CuerpoGame.subtitle).toBeDefined();
  });

  it('tiene al menos 5 rondas', () => {
    expect(CuerpoGame.rounds.length).toBeGreaterThanOrEqual(5);
  });

  it('cada ronda tiene explicación', () => {
    CuerpoGame.rounds.forEach((round, i) => {
      expect(round.explanation).toBeDefined();
      expect(round.explanation.length).toBeGreaterThan(5);
    });
  });

  it('usa el motor quiz', () => {
    expect(CuerpoGame.mode).toBe('quiz');
  });

  it('tiene cursos de primaria ciclo 2', () => {
    expect(CuerpoGame.courses).toContain('p3');
    expect(CuerpoGame.courses).toContain('p4');
  });

  it('tiene área de Conocimiento del Medio', () => {
    expect(CuerpoGame.area).toBe('med');
  });

  it('tiene curriculum LOMLOE completo', () => {
    expect(CuerpoGame.curriculum).toBeDefined();
    expect(CuerpoGame.curriculum.etapa).toBe('Educación Primaria');
    expect(CuerpoGame.curriculum.competencias.length).toBeGreaterThan(0);
    expect(CuerpoGame.curriculum.criterios.length).toBeGreaterThan(0);
    expect(CuerpoGame.curriculum.saberes.length).toBeGreaterThan(0);
    expect(CuerpoGame.curriculum.source).toContain('educagob');
  });

  it('cada ronda tiene exactamente una respuesta correcta', () => {
    CuerpoGame.rounds.forEach((round, i) => {
      const correctCount = round.options.filter(o => o.correct).length;
      expect(correctCount).toBe(1);
    });
  });
});
