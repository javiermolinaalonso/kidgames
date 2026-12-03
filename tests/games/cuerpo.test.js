/**
 * Tests for El cuerpo humano game
 */

describe('El cuerpo humano', () => {
  it('carga sus rondas desde un JSON (dataSource)', () => {
    expect(typeof CuerpoGame.dataSource).toBe('string');
    expect(CuerpoGame.roundCount).toBeGreaterThanOrEqual(5);
  });

  it('tiene ID único', () => {
    expect(CuerpoGame.id).toBe('cuerpo');
  });

  it('tiene título y subtítulo', () => {
    expect(CuerpoGame.title).toBe('El cuerpo humano');
    expect(CuerpoGame.subtitle).toBeDefined();
  });

  it('usa el motor quiz', () => {
    expect(CuerpoGame.mode).toBe('quiz');
  });

  it('tiene cursos de primaria ciclo 2', () => {
    expect(CuerpoGame.courses).toContain('p3');
    expect(CuerpoGame.courses).toContain('p4');
  });

  it('tiene área de Conocimiento del Medio', () => {
    expect(CuerpoGame.area).toBe('med');
  });

  it('tiene curriculum LOMLOE completo', () => {
    expect(CuerpoGame.curriculum).toBeDefined();
    expect(CuerpoGame.curriculum.etapa).toBe('Educación Primaria');
    expect(CuerpoGame.curriculum.competencias.length).toBeGreaterThan(0);
    expect(CuerpoGame.curriculum.criterios.length).toBeGreaterThan(0);
    expect(CuerpoGame.curriculum.saberes.length).toBeGreaterThan(0);
    expect(CuerpoGame.curriculum.source).toContain('educagob');
  });

});
