/**
 * Tests del juego Ordena los números
 */

describe('Ordena los números', () => {
  it('carga sus rondas desde un JSON (dataSource) y no lleva rondas propias', () => {
    expect(OrdenarNumerosGame.dataSource).toBe('ordenar-numeros');
    expect(OrdenarNumerosGame.rounds.length).toBe(0);
    expect(OrdenarNumerosGame.roundCount).toBeGreaterThanOrEqual(5);
  });

  it('tiene ID, título y subtítulo', () => {
    expect(OrdenarNumerosGame.id).toBe('ordenar-numeros');
    expect(OrdenarNumerosGame.title).toBe('Ordena los números');
    expect(OrdenarNumerosGame.subtitle).toBeDefined();
  });

  it('usa el motor order', () => {
    expect(OrdenarNumerosGame.mode).toBe('order');
    expect(typeof ENGINES[OrdenarNumerosGame.mode]).toBe('function');
  });

  it('cubre los cursos esperados', () => {
    expect(OrdenarNumerosGame.courses).toContain('inf3');
    expect(OrdenarNumerosGame.courses).toContain('p1');
    expect(OrdenarNumerosGame.courses).toContain('p6');
  });

  it('tiene el área mat', () => {
    expect(OrdenarNumerosGame.area).toBe('mat');
  });

  it('tiene instrucciones y ficha curricular completa', () => {
    expect(OrdenarNumerosGame.instructions.length).toBeGreaterThanOrEqual(3);
    expect(OrdenarNumerosGame.curriculum.competencias.length).toBeGreaterThan(0);
    expect(OrdenarNumerosGame.curriculum.criterios.length).toBeGreaterThan(0);
    expect(OrdenarNumerosGame.curriculum.saberes.length).toBeGreaterThan(0);
    expect(OrdenarNumerosGame.curriculum.source).toContain('educagob');
  });
});
