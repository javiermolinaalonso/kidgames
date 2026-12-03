/**
 * Tests for El termómetro de las emociones game
 */

describe('El termómetro de las emociones', () => {
  it('carga sus rondas desde un JSON (dataSource)', () => {
    expect(typeof EmocionesGame.dataSource).toBe('string');
    expect(EmocionesGame.roundCount).toBeGreaterThanOrEqual(5);
  });

  it('tiene ID único', () => {
    expect(EmocionesGame.id).toBe('emociones');
  });

  it('tiene título y subtítulo', () => {
    expect(EmocionesGame.title).toBe('El termómetro de las emociones');
    expect(EmocionesGame.subtitle).toBeDefined();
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

});
