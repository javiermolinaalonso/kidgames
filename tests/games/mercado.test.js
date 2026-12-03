/**
 * Tests para el juego: La compra de Lucas
 */

describe('La compra de Lucas', () => {
  const game = GameRegistry.get('mercado');

  it('carga sus rondas desde un JSON (dataSource)', () => {
    expect(typeof game.dataSource).toBe('string');
    expect(game.roundCount).toBeGreaterThanOrEqual(5);
  });

  it('está registrado en GameRegistry', () => {
    expect(game).toBeDefined();
  });

  it('tiene ID único "mercado"', () => {
    expect(game.id).toBe('mercado');
  });

  it('usa el motor coins', () => {
    expect(game.mode).toBe('coins');
  });

  it('tiene curriculum de matemáticas', () => {
    expect(game.curriculum).toBeDefined();
    expect(game.curriculum.area).toBe('Matemáticas');
  });

  it('está asignado a primaria 1-2', () => {
    expect(game.courses).toContain('p1');
    expect(game.courses).toContain('p2');
  });
});
