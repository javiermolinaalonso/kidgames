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

  it('tiene curriculum de inglés', () => {
    expect(game.curriculum).toBeDefined();
    expect(game.curriculum.area).toContain('Inglés');
  });

  it('está asignado a primaria 1-2', () => {
    expect(game.courses).toContain('p1');
    expect(game.courses).toContain('p2');
  });
});
