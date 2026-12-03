/**
 * Tests para el juego: Ponte en su lugar
 */

describe('Ponte en su lugar', () => {
  const game = GameRegistry.get('valores');

  it('carga sus rondas desde un JSON (dataSource)', () => {
    expect(typeof game.dataSource).toBe('string');
    expect(game.roundCount).toBeGreaterThanOrEqual(5);
  });

  it('está registrado en GameRegistry', () => {
    expect(game).toBeDefined();
  });

  it('tiene ID único "valores"', () => {
    expect(game.id).toBe('valores');
  });

  it('usa el motor quiz', () => {
    expect(game.mode).toBe('quiz');
  });

  it('tiene curriculum de valores cívicos', () => {
    expect(game.curriculum).toBeDefined();
    expect(game.curriculum.area).toContain('Valores');
  });

  it('está asignado a primaria 5-6', () => {
    expect(game.courses).toContain('p5');
    expect(game.courses).toContain('p6');
  });
});
