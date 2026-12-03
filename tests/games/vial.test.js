/**
 * Tests for Seguridad vial game
 */

describe('Seguridad vial', () => {
  it('carga sus rondas desde un JSON (dataSource)', () => {
    expect(typeof VialGame.dataSource).toBe('string');
    expect(VialGame.roundCount).toBeGreaterThanOrEqual(5);
  });

  it('tiene ID único', () => {
    expect(VialGame.id).toBe('vial');
  });

  it('tiene título y subtítulo', () => {
    expect(VialGame.title).toBe('Seguridad vial');
    expect(VialGame.subtitle).toBeDefined();
  });

  it('usa el motor quiz', () => {
    expect(VialGame.mode).toBe('quiz');
  });

  it('tiene cursos de primaria', () => {
    expect(VialGame.courses).toContain('p2');
    expect(VialGame.courses).toContain('p3');
    expect(VialGame.courses).toContain('p4');
  });

  it('tiene área de Valores', () => {
    expect(VialGame.area).toBe('val');
  });

  it('tiene curriculum LOMLOE completo', () => {
    expect(VialGame.curriculum).toBeDefined();
    expect(VialGame.curriculum.etapa).toBe('Educación Primaria');
    expect(VialGame.curriculum.competencias.length).toBeGreaterThan(0);
    expect(VialGame.curriculum.criterios.length).toBeGreaterThan(0);
    expect(VialGame.curriculum.saberes.length).toBeGreaterThan(0);
    expect(VialGame.curriculum.source).toContain('educagob');
  });

});
