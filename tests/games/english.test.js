/**
 * Tests para el juego: Listen & Find: Colours
 */

describe('Listen & Find: Colours', () => {
  const game = GameRegistry.get('english');

  it('carga sus rondas desde un JSON (dataSource)', () => {
    expect(typeof game.dataSource).toBe('string');
    expect(game.roundCount).toBeGreaterThanOrEqual(5);
  });

  it('está registrado en GameRegistry', () => {
    expect(game).toBeDefined();
  });

  it('tiene ID único "english"', () => {
    expect(game.id).toBe('english');
  });

  it('usa el motor quiz', () => {
    expect(game.mode).toBe('quiz');
  });

  it('tiene opciones de colores definidas', () => {
    expect(game.colourOptions).toBeDefined();
    expect(game.colourOptions.length).toBeGreaterThanOrEqual(6);
  });

  it('cada opción de color tiene id, label, es y hex', () => {
    game.colourOptions.forEach(colour => {
      expect(colour.id).toBeDefined();
      expect(colour.label).toBeDefined();
      expect(colour.es).toBeDefined();
      expect(colour.hex).toMatch(/^#[0-9A-Fa-f]{6}$/);
    });
  });

  it('tiene curriculum de inglés', () => {
    expect(game.curriculum).toBeDefined();
    expect(game.curriculum.area).toContain('Inglés');
  });

  it('está asignado a primaria 1-2', () => {
    expect(game.courses).toContain('p1');
    expect(game.courses).toContain('p2');
  });
});
