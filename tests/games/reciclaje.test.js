/**
 * Tests para el juego: Patrulla del reciclaje
 */

describe('Patrulla del reciclaje', () => {
  const game = GameRegistry.get('reciclaje');

  it('carga sus rondas desde un JSON (dataSource)', () => {
    expect(typeof game.dataSource).toBe('string');
    expect(game.roundCount).toBeGreaterThanOrEqual(5);
  });

  it('está registrado en GameRegistry', () => {
    expect(game).toBeDefined();
  });

  it('tiene ID único "reciclaje"', () => {
    expect(game.id).toBe('reciclaje');
  });

  it('usa el motor sort', () => {
    expect(game.mode).toBe('sort');
  });

  it('tiene contenedores definidos', () => {
    expect(game.bins).toBeDefined();
    expect(game.bins.length).toBeGreaterThanOrEqual(3);
  });

  it('cada contenedor tiene id, label y color', () => {
    game.bins.forEach(bin => {
      expect(bin.id).toBeDefined();
      expect(bin.label).toBeDefined();
      expect(bin.color).toBeDefined();
    });
  });

  it('tiene curriculum LOMLOE completo', () => {
    expect(game.curriculum).toBeDefined();
    expect(game.curriculum.source).toContain('educagob');
  });

  it('está asignado a cursos de infantil 4-5', () => {
    expect(game.courses).toContain('inf4');
    expect(game.courses).toContain('inf5');
  });
});
