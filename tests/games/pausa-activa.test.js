/**
 * Tests para el juego: Pausa activa
 */

describe('Pausa activa: ¡Muévete!', () => {
  const game = GameRegistry.get('pausa-activa');

  it('carga sus rondas desde un JSON (dataSource)', () => {
    expect(typeof game.dataSource).toBe('string');
    expect(game.roundCount).toBeGreaterThanOrEqual(5);
  });

  it('está registrado en GameRegistry', () => {
    expect(game).toBeDefined();
  });

  it('tiene ID único "pausa-activa"', () => {
    expect(game.id).toBe('pausa-activa');
  });

  it('usa el motor move', () => {
    expect(game.mode).toBe('move');
  });

  it('tiene curriculum de educación física', () => {
    expect(game.curriculum).toBeDefined();
    expect(game.curriculum.area).toContain('Física');
  });

  it('está asignado a todos los cursos de primaria', () => {
    expect(game.courses).toContain('p1');
    expect(game.courses).toContain('p2');
    expect(game.courses).toContain('p3');
    expect(game.courses).toContain('p4');
    expect(game.courses).toContain('p5');
    expect(game.courses).toContain('p6');
  });

  it('las instrucciones mencionan seguridad', () => {
    const hasSecurityInstruction = game.instructions.some(
      inst => inst.toLowerCase().includes('seguro') || inst.toLowerCase().includes('espacio')
    );
    expect(hasSecurityInstruction).toBeTruthy();
  });
});
