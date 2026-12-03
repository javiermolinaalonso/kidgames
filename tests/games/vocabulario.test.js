/**
 * Tests for My House game
 */

describe('My House', () => {
  it('carga sus rondas desde un JSON (dataSource)', () => {
    expect(typeof VocabularioGame.dataSource).toBe('string');
    expect(VocabularioGame.roundCount).toBeGreaterThanOrEqual(5);
  });

  it('tiene ID único', () => {
    expect(VocabularioGame.id).toBe('vocabulario');
  });

  it('tiene título y subtítulo', () => {
    expect(VocabularioGame.title).toBe('My House');
    expect(VocabularioGame.subtitle).toBeDefined();
  });

  it('usa el motor quiz', () => {
    expect(VocabularioGame.mode).toBe('quiz');
  });

  it('tiene cursos de primaria ciclo 1 y 2', () => {
    expect(VocabularioGame.courses).toContain('p1');
    expect(VocabularioGame.courses).toContain('p2');
    expect(VocabularioGame.courses).toContain('p3');
  });

  it('tiene área de Inglés', () => {
    expect(VocabularioGame.area).toBe('eng');
  });

  it('tiene curriculum LOMLOE completo', () => {
    expect(VocabularioGame.curriculum).toBeDefined();
    expect(VocabularioGame.curriculum.etapa).toBe('Educación Primaria');
    expect(VocabularioGame.curriculum.competencias.length).toBeGreaterThan(0);
    expect(VocabularioGame.curriculum.criterios.length).toBeGreaterThan(0);
    expect(VocabularioGame.curriculum.saberes.length).toBeGreaterThan(0);
    expect(VocabularioGame.curriculum.source).toContain('educagob');
  });

});
