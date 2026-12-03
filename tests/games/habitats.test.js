/**
 * Tests para el juego: ¿Dónde vivo?
 * Usa dataSource habitats-animales para datos dinamicos.
 */

describe('¿Dónde vivo?', () => {
  const game = GameRegistry.get('habitats');

  it('esta registrado en GameRegistry', () => {
    expect(game).toBeDefined();
  });

  it('tiene ID unico "habitats"', () => {
    expect(game.id).toBe('habitats');
  });

  it('usa el motor quiz', () => {
    expect(game.mode).toBe('quiz');
  });

  it('tiene dataSource para carga de datos JSON', () => {
    expect(game.dataSource).toBe('habitats-animales');
  });

  it('tiene curriculum LOMLOE', () => {
    expect(game.curriculum).toBeDefined();
    expect(game.curriculum.etapa).toBeDefined();
  });

  it('esta asignado a cursos de primaria', () => {
    expect(game.courses).toContain('p3');
    expect(game.courses).toContain('p4');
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
