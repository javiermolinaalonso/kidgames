/**
 * Tests del juego Grande y pequeño
 */

describe('Grande y pequeño', () => {
  it('carga sus rondas desde un JSON (dataSource) y no lleva rondas propias', () => {
    expect(OrdenarTamanosGame.dataSource).toBe('ordenar-tamanos');
    expect(OrdenarTamanosGame.rounds.length).toBe(0);
    expect(OrdenarTamanosGame.roundCount).toBeGreaterThanOrEqual(5);
  });

  it('tiene ID, título y subtítulo', () => {
    expect(OrdenarTamanosGame.id).toBe('ordenar-tamanos');
    expect(OrdenarTamanosGame.title).toBe('Grande y pequeño');
    expect(OrdenarTamanosGame.subtitle).toBeDefined();
  });

  it('usa el motor order', () => {
    expect(OrdenarTamanosGame.mode).toBe('order');
    expect(typeof ENGINES[OrdenarTamanosGame.mode]).toBe('function');
  });

  it('cubre los cursos esperados', () => {
    expect(OrdenarTamanosGame.courses).toContain('inf3');
    expect(OrdenarTamanosGame.courses).toContain('p2');
  });

  it('tiene el área inf_de', () => {
    expect(OrdenarTamanosGame.area).toBe('inf_de');
  });

  it('tiene instrucciones y ficha curricular completa', () => {
    expect(OrdenarTamanosGame.instructions.length).toBeGreaterThanOrEqual(3);
    expect(OrdenarTamanosGame.curriculum.competencias.length).toBeGreaterThan(0);
    expect(OrdenarTamanosGame.curriculum.criterios.length).toBeGreaterThan(0);
    expect(OrdenarTamanosGame.curriculum.saberes.length).toBeGreaterThan(0);
    expect(OrdenarTamanosGame.curriculum.source).toContain('educagob');
  });
});
