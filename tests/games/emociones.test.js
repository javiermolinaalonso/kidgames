/**
 * Tests for El termómetro de las emociones game
 */

describe('El termómetro de las emociones', () => {
  it('tiene ID único', () => {
    expect(EmocionesGame.id).toBe('emociones');
  });

  it('tiene título y subtítulo', () => {
    expect(EmocionesGame.title).toBe('El termómetro de las emociones');
    expect(EmocionesGame.subtitle).toBeDefined();
  });

  it('tiene al menos 5 rondas', () => {
    expect(EmocionesGame.rounds.length).toBeGreaterThanOrEqual(5);
  });

  it('cada ronda tiene explicación', () => {
    EmocionesGame.rounds.forEach((round, i) => {
      expect(round.explanation).toBeDefined();
      expect(round.explanation.length).toBeGreaterThan(10);
    });
  });

  it('usa el motor quiz', () => {
    expect(EmocionesGame.mode).toBe('quiz');
  });

  it('tiene cursos de infantil', () => {
    expect(EmocionesGame.courses).toContain('inf3');
    expect(EmocionesGame.courses).toContain('inf4');
    expect(EmocionesGame.courses).toContain('inf5');
  });

  it('tiene área de Crecimiento en armonía', () => {
    expect(EmocionesGame.area).toBe('inf_ca');
  });

  it('tiene curriculum LOMLOE completo', () => {
    expect(EmocionesGame.curriculum).toBeDefined();
    expect(EmocionesGame.curriculum.etapa).toBe('Educación Infantil');
    expect(EmocionesGame.curriculum.competencias.length).toBeGreaterThan(0);
    expect(EmocionesGame.curriculum.criterios.length).toBeGreaterThan(0);
    expect(EmocionesGame.curriculum.saberes.length).toBeGreaterThan(0);
    expect(EmocionesGame.curriculum.source).toContain('educagob');
  });

  it('cada ronda tiene exactamente una respuesta correcta', () => {
    EmocionesGame.rounds.forEach((round, i) => {
      const correctCount = round.options.filter(o => o.correct).length;
      expect(correctCount).toBe(1);
    });
  });
});
