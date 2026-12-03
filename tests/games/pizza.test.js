/**
 * Tests para el juego: Pizza de fracciones
 */

describe('Pizza de fracciones', () => {
  const game = GameRegistry.get('pizza');

  it('carga sus rondas desde un JSON (dataSource)', () => {
    expect(typeof game.dataSource).toBe('string');
    expect(game.roundCount).toBeGreaterThanOrEqual(5);
  });

  it('está registrado en GameRegistry', () => {
    expect(game).toBeDefined();
  });

  it('tiene ID único "pizza"', () => {
    expect(game.id).toBe('pizza');
  });

  it('usa el motor quiz', () => {
    expect(game.mode).toBe('quiz');
  });

  it('tiene curriculum de matemáticas', () => {
    expect(game.curriculum).toBeDefined();
    expect(game.curriculum.area).toBe('Matemáticas');
  });

  it('está asignado a primaria 3-4', () => {
    expect(game.courses).toContain('p3');
    expect(game.courses).toContain('p4');
  });
});
