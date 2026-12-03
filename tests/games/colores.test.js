/**
 * Tests para el juego: El taller de colores
 */

describe('El taller de colores', () => {
  const game = GameRegistry.get('colores');

  it('carga sus rondas desde un JSON (dataSource)', () => {
    expect(typeof game.dataSource).toBe('string');
    expect(game.roundCount).toBeGreaterThanOrEqual(5);
  });

  it('está registrado en GameRegistry', () => {
    expect(game).toBeDefined();
  });

  it('tiene ID único "colores"', () => {
    expect(game.id).toBe('colores');
  });

  it('usa el motor quiz', () => {
    expect(game.mode).toBe('quiz');
  });

  it('tiene curriculum de artística', () => {
    expect(game.curriculum).toBeDefined();
    expect(game.curriculum.area).toContain('Artística');
  });

  it('está asignado a primaria 1-2', () => {
    expect(game.courses).toContain('p1');
    expect(game.courses).toContain('p2');
  });
});
