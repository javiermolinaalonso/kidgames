/**
 * Tests para el juego: Detective de sílabas
 */

describe('Detective de sílabas', () => {
  const game = GameRegistry.get('silabas');

  it('carga sus rondas desde un JSON (dataSource)', () => {
    expect(typeof game.dataSource).toBe('string');
    expect(game.roundCount).toBeGreaterThanOrEqual(5);
  });

  it('está registrado en GameRegistry', () => {
    expect(game).toBeDefined();
  });

  it('tiene ID único "silabas"', () => {
    expect(game.id).toBe('silabas');
  });

  it('usa el motor quiz', () => {
    expect(game.mode).toBe('quiz');
  });

  it('tiene curriculum de lengua', () => {
    expect(game.curriculum).toBeDefined();
    expect(game.curriculum.area).toContain('Lengua');
  });

  it('está asignado a primaria 1-2', () => {
    expect(game.courses).toContain('p1');
    expect(game.courses).toContain('p2');
  });
});
