/**
 * Tests para el juego: ¿Quién hace muuu?
 * Usa dataSource sonidos-animales para datos dinamicos.
 */

describe('¿Quién hace muuu?', () => {
  const game = GameRegistry.get('animales');

  it('esta registrado en GameRegistry', () => {
    expect(game).toBeDefined();
  });

  it('tiene ID unico "animales"', () => {
    expect(game.id).toBe('animales');
  });

  it('usa el motor quiz', () => {
    expect(game.mode).toBe('quiz');
  });

  it('tiene dataSource para carga de datos JSON', () => {
    expect(game.dataSource).toBe('sonidos-animales');
  });

  it('tiene curriculum LOMLOE', () => {
    expect(game.curriculum).toBeDefined();
    expect(game.curriculum.etapa).toBeDefined();
  });

  it('esta asignado a cursos de infantil', () => {
    expect(game.courses).toContain('inf3');
    expect(game.courses).toContain('inf4');
    expect(game.courses).toContain('inf5');
  });

  it('tiene instrucciones claras', () => {
    expect(game.instructions).toBeDefined();
    expect(game.instructions.length).toBeGreaterThanOrEqual(2);
  });

  it('tiene metadatos basicos', () => {
    expect(game.title).toBeDefined();
    expect(game.subtitle).toBeDefined();
    expect(game.emoji).toBeDefined();
  });
});
