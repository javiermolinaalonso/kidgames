/**
 * Tests del juego Como en el diccionario
 */

describe('Como en el diccionario', () => {
  it('carga sus rondas desde un JSON (dataSource) y no lleva rondas propias', () => {
    expect(OrdenarAlfabetoGame.dataSource).toBe('ordenar-alfabeto');
    expect(OrdenarAlfabetoGame.rounds.length).toBe(0);
    expect(OrdenarAlfabetoGame.roundCount).toBeGreaterThanOrEqual(5);
  });

  it('tiene ID, título y subtítulo', () => {
    expect(OrdenarAlfabetoGame.id).toBe('ordenar-alfabeto');
    expect(OrdenarAlfabetoGame.title).toBe('Como en el diccionario');
    expect(OrdenarAlfabetoGame.subtitle).toBeDefined();
  });

  it('usa el motor order', () => {
    expect(OrdenarAlfabetoGame.mode).toBe('order');
    expect(typeof ENGINES[OrdenarAlfabetoGame.mode]).toBe('function');
  });

  it('cubre los cursos esperados', () => {
    expect(OrdenarAlfabetoGame.courses).toContain('inf5');
    expect(OrdenarAlfabetoGame.courses).toContain('p3');
    expect(OrdenarAlfabetoGame.courses).toContain('p6');
  });

  it('tiene el área len', () => {
    expect(OrdenarAlfabetoGame.area).toBe('len');
  });

  it('tiene instrucciones y ficha curricular completa', () => {
    expect(OrdenarAlfabetoGame.instructions.length).toBeGreaterThanOrEqual(3);
    expect(OrdenarAlfabetoGame.curriculum.competencias.length).toBeGreaterThan(0);
    expect(OrdenarAlfabetoGame.curriculum.criterios.length).toBeGreaterThan(0);
    expect(OrdenarAlfabetoGame.curriculum.saberes.length).toBeGreaterThan(0);
    expect(OrdenarAlfabetoGame.curriculum.source).toContain('educagob');
  });
});
