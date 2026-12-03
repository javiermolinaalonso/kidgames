/**
 * Tests para el juego: Formas y colores
 */

describe('Formas y colores', () => {
  const game = GameRegistry.get('formas');

  it('carga sus rondas desde un JSON (dataSource)', () => {
    expect(typeof game.dataSource).toBe('string');
    expect(game.roundCount).toBeGreaterThanOrEqual(5);
  });

  it('está registrado en GameRegistry', () => {
    expect(game).toBeDefined();
  });

  it('tiene ID único "formas"', () => {
    expect(game.id).toBe('formas');
  });

  it('tiene título definido', () => {
    expect(game.title).toBe('Formas y colores');
  });

  it('usa el motor quiz', () => {
    expect(game.mode).toBe('quiz');
  });

  it('tiene curriculum LOMLOE completo', () => {
    expect(game.curriculum).toBeDefined();
    expect(game.curriculum.etapa).toBeDefined();
    expect(game.curriculum.competencias).toBeDefined();
    expect(game.curriculum.criterios).toBeDefined();
    expect(game.curriculum.saberes).toBeDefined();
    expect(game.curriculum.source).toContain('educagob');
  });

  it('está asignado a cursos válidos', () => {
    expect(game.courses).toContain('inf3');
    expect(game.courses).toContain('inf4');
    expect(game.courses).toContain('inf5');
  });

  it('tiene instrucciones para el usuario', () => {
    expect(game.instructions).toBeDefined();
    expect(game.instructions.length).toBeGreaterThanOrEqual(2);
  });
});
