/**
 * Tests for Línea del tiempo game
 */

describe('Línea del tiempo', () => {
  it('carga sus rondas desde un JSON (dataSource)', () => {
    expect(typeof HistoriaGame.dataSource).toBe('string');
    expect(HistoriaGame.roundCount).toBeGreaterThanOrEqual(5);
  });

  it('tiene ID único', () => {
    expect(HistoriaGame.id).toBe('historia');
  });

  it('tiene título y subtítulo', () => {
    expect(HistoriaGame.title).toBe('Línea del tiempo');
    expect(HistoriaGame.subtitle).toBeDefined();
  });

  it('usa el motor quiz', () => {
    expect(HistoriaGame.mode).toBe('quiz');
  });

  it('tiene cursos de primaria ciclo 3', () => {
    expect(HistoriaGame.courses).toContain('p5');
    expect(HistoriaGame.courses).toContain('p6');
  });

  it('tiene área de Conocimiento del Medio', () => {
    expect(HistoriaGame.area).toBe('med');
  });

  it('tiene curriculum LOMLOE completo', () => {
    expect(HistoriaGame.curriculum).toBeDefined();
    expect(HistoriaGame.curriculum.etapa).toBe('Educación Primaria');
    expect(HistoriaGame.curriculum.competencias.length).toBeGreaterThan(0);
    expect(HistoriaGame.curriculum.criterios.length).toBeGreaterThan(0);
    expect(HistoriaGame.curriculum.saberes.length).toBeGreaterThan(0);
    expect(HistoriaGame.curriculum.source).toContain('educagob');
  });

});
