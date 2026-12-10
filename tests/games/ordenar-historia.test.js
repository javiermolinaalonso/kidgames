/**
 * Tests del juego Ordena la historia
 */

describe('Ordena la historia', () => {
  it('carga sus rondas desde un JSON (dataSource) y no lleva rondas propias', () => {
    expect(OrdenarHistoriaGame.dataSource).toBe('ordenar-historia');
    expect(OrdenarHistoriaGame.rounds.length).toBe(0);
    expect(OrdenarHistoriaGame.roundCount).toBeGreaterThanOrEqual(5);
  });

  it('tiene ID, título y subtítulo', () => {
    expect(OrdenarHistoriaGame.id).toBe('ordenar-historia');
    expect(OrdenarHistoriaGame.title).toBe('Ordena la historia');
    expect(OrdenarHistoriaGame.subtitle).toBeDefined();
  });

  it('usa el motor order', () => {
    expect(OrdenarHistoriaGame.mode).toBe('order');
    expect(typeof ENGINES[OrdenarHistoriaGame.mode]).toBe('function');
  });

  it('cubre los cursos esperados', () => {
    expect(OrdenarHistoriaGame.courses.join()).toBe('inf5,p1,p2');
  });

  it('tiene el área inf_co', () => {
    expect(OrdenarHistoriaGame.area).toBe('inf_co');
  });

  it('tiene instrucciones y ficha curricular completa', () => {
    expect(OrdenarHistoriaGame.instructions.length).toBeGreaterThanOrEqual(3);
    expect(OrdenarHistoriaGame.curriculum.competencias.length).toBeGreaterThan(0);
    expect(OrdenarHistoriaGame.curriculum.criterios.length).toBeGreaterThan(0);
    expect(OrdenarHistoriaGame.curriculum.saberes.length).toBeGreaterThan(0);
    expect(OrdenarHistoriaGame.curriculum.source).toContain('educagob');
  });

  it('tiene al menos 50 historias, con viñetas suficientes para cada curso', () => {
    const data = readGameData('ordenar-historia');
    expect(data.config.order.kind).toBe('sequence');
    expect(data.sequences.length).toBeGreaterThanOrEqual(50);
    OrdenarHistoriaGame.courses.forEach(course => {
      const count = data.config.order.byCourse[course].count;
      const usable = data.sequences.filter(s => (!s.courses || s.courses.includes(course)) && s.steps.length >= count);
      expect(usable.length).toBeGreaterThanOrEqual(OrdenarHistoriaGame.roundCount * 2);
    });
  });

  it('la ficha cita el currículo de Infantil y de Primaria', () => {
    const text = JSON.stringify(OrdenarHistoriaGame.curriculum);
    expect(text.includes('Infantil')).toBe(true);
    expect(text.includes('conectores temporales')).toBe(true);
  });
});
