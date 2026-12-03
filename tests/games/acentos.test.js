/**
 * Tests para el juego: Cazador de acentos
 */

describe('Cazador de acentos', () => {
  const game = GameRegistry.get('acentos');

  it('carga sus rondas desde un JSON (dataSource)', () => {
    expect(typeof game.dataSource).toBe('string');
    expect(game.roundCount).toBeGreaterThanOrEqual(5);
  });

  it('está registrado en GameRegistry', () => {
    expect(game).toBeDefined();
  });

  it('tiene ID único "acentos"', () => {
    expect(game.id).toBe('acentos');
  });

  it('usa el motor quiz', () => {
    expect(game.mode).toBe('quiz');
  });

  it('tiene curriculum de lengua', () => {
    expect(game.curriculum).toBeDefined();
    expect(game.curriculum.area).toContain('Lengua');
  });

  it('está asignado a primaria 5-6', () => {
    expect(game.courses).toContain('p5');
    expect(game.courses).toContain('p6');
  });
});
