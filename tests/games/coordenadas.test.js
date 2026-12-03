/**
 * Tests for Coordenadas y laberintos game
 */

describe('Coordenadas y laberintos', () => {
  it('tiene ID único', () => {
    expect(CoordenadasGame.id).toBe('coordenadas');
  });

  it('tiene título y subtítulo', () => {
    expect(CoordenadasGame.title).toBe('Coordenadas y laberintos');
    expect(CoordenadasGame.subtitle).toBeDefined();
  });

  it('tiene al menos 5 rondas', () => {
    expect(CoordenadasGame.rounds.length).toBeGreaterThanOrEqual(5);
  });

  it('cada ronda tiene explicación', () => {
    CoordenadasGame.rounds.forEach((round, i) => {
      expect(round.explanation).toBeDefined();
      expect(round.explanation.length).toBeGreaterThan(5);
    });
  });

  it('usa el motor quiz', () => {
    expect(CoordenadasGame.mode).toBe('quiz');
  });

  it('tiene cursos de primaria ciclo 2 y 3', () => {
    expect(CoordenadasGame.courses).toContain('p4');
    expect(CoordenadasGame.courses).toContain('p5');
    expect(CoordenadasGame.courses).toContain('p6');
  });

  it('tiene área de Matemáticas', () => {
    expect(CoordenadasGame.area).toBe('mat');
  });

  it('tiene curriculum LOMLOE completo', () => {
    expect(CoordenadasGame.curriculum).toBeDefined();
    expect(CoordenadasGame.curriculum.etapa).toBe('Educación Primaria');
    expect(CoordenadasGame.curriculum.competencias.length).toBeGreaterThan(0);
    expect(CoordenadasGame.curriculum.criterios.length).toBeGreaterThan(0);
    expect(CoordenadasGame.curriculum.saberes.length).toBeGreaterThan(0);
    expect(CoordenadasGame.curriculum.source).toContain('educagob');
  });

  it('cada ronda tiene exactamente una respuesta correcta', () => {
    CoordenadasGame.rounds.forEach((round, i) => {
      const correctCount = round.options.filter(o => o.correct).length;
      expect(correctCount).toBe(1);
    });
  });
});
