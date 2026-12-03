/**
 * Tests para el juego: ¿Con qué empieza?
 */

describe('¿Con qué empieza?', () => {
  const game = GameRegistry.get('sonidos');

  it('carga sus rondas desde un JSON (dataSource)', () => {
    expect(typeof game.dataSource).toBe('string');
    expect(game.roundCount).toBeGreaterThanOrEqual(5);
  });

  it('está registrado en GameRegistry', () => {
    expect(game).toBeDefined();
  });

  it('tiene ID único "sonidos"', () => {
    expect(game.id).toBe('sonidos');
  });

  it('usa el motor quiz', () => {
    expect(game.mode).toBe('quiz');
  });

  it('tiene curriculum de comunicación', () => {
    expect(game.curriculum).toBeDefined();
    expect(game.curriculum.area).toContain('Comunicación');
  });

  it('está asignado a infantil 5 años', () => {
    expect(game.courses).toContain('inf5');
  });
});
