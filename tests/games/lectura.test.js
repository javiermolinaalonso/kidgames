/**
 * Tests for ¿Qué ha pasado? game
 */

describe('¿Qué ha pasado?', () => {
  it('tiene ID único', () => {
    expect(LecturaGame.id).toBe('lectura');
  });

  it('tiene título y subtítulo', () => {
    expect(LecturaGame.title).toBe('¿Qué ha pasado?');
    expect(LecturaGame.subtitle).toBeDefined();
  });

  it('tiene al menos 5 rondas', () => {
    expect(LecturaGame.rounds.length).toBeGreaterThanOrEqual(5);
  });

  it('cada ronda tiene explicación', () => {
    LecturaGame.rounds.forEach((round, i) => {
      expect(round.explanation).toBeDefined();
      expect(round.explanation.length).toBeGreaterThan(5);
    });
  });

  it('usa el motor quiz', () => {
    expect(LecturaGame.mode).toBe('quiz');
  });

  it('tiene cursos de primaria', () => {
    expect(LecturaGame.courses).toContain('p2');
    expect(LecturaGame.courses).toContain('p3');
  });

  it('tiene área de Lengua', () => {
    expect(LecturaGame.area).toBe('len');
  });

  it('tiene curriculum LOMLOE completo', () => {
    expect(LecturaGame.curriculum).toBeDefined();
    expect(LecturaGame.curriculum.etapa).toBe('Educación Primaria');
    expect(LecturaGame.curriculum.competencias.length).toBeGreaterThan(0);
    expect(LecturaGame.curriculum.criterios.length).toBeGreaterThan(0);
    expect(LecturaGame.curriculum.saberes.length).toBeGreaterThan(0);
    expect(LecturaGame.curriculum.source).toContain('educagob');
  });

  it('cada ronda tiene exactamente una respuesta correcta', () => {
    LecturaGame.rounds.forEach((round, i) => {
      const correctCount = round.options.filter(o => o.correct).length;
      expect(correctCount).toBe(1);
    });
  });
});
