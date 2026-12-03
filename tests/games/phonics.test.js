/**
 * Tests for Phonics game
 */

describe('Phonics: primer sonido', () => {
  it('tiene ID único', () => {
    expect(PhonicsGame.id).toBe('phonics');
  });

  it('tiene título y subtítulo', () => {
    expect(PhonicsGame.title).toBe('Phonics: primer sonido');
    expect(PhonicsGame.subtitle).toBeDefined();
  });

  it('tiene al menos 5 rondas', () => {
    expect(PhonicsGame.rounds.length).toBeGreaterThanOrEqual(5);
  });

  it('cada ronda tiene explicación', () => {
    PhonicsGame.rounds.forEach((round, i) => {
      expect(round.explanation).toBeDefined();
      expect(round.explanation.length).toBeGreaterThan(5);
    });
  });

  it('usa el motor quiz', () => {
    expect(PhonicsGame.mode).toBe('quiz');
  });

  it('tiene cursos de primaria ciclo 1', () => {
    expect(PhonicsGame.courses).toContain('p1');
    expect(PhonicsGame.courses).toContain('p2');
  });

  it('tiene área de Inglés', () => {
    expect(PhonicsGame.area).toBe('eng');
  });

  it('tiene curriculum LOMLOE completo', () => {
    expect(PhonicsGame.curriculum).toBeDefined();
    expect(PhonicsGame.curriculum.etapa).toBe('Educación Primaria');
    expect(PhonicsGame.curriculum.competencias.length).toBeGreaterThan(0);
    expect(PhonicsGame.curriculum.criterios.length).toBeGreaterThan(0);
    expect(PhonicsGame.curriculum.saberes.length).toBeGreaterThan(0);
    expect(PhonicsGame.curriculum.source).toContain('educagob');
  });

  it('cada ronda tiene exactamente una respuesta correcta', () => {
    PhonicsGame.rounds.forEach((round, i) => {
      const correctCount = round.options.filter(o => o.correct).length;
      expect(correctCount).toBe(1);
    });
  });
});
