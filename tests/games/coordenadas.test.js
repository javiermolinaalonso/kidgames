/**
 * Tests for Coordenadas y laberintos game
 */

describe('Coordenadas y laberintos', () => {
  it('carga sus rondas desde un JSON (dataSource)', () => {
    expect(typeof CoordenadasGame.dataSource).toBe('string');
    expect(CoordenadasGame.roundCount).toBeGreaterThanOrEqual(5);
  });

  it('tiene ID único', () => {
    expect(CoordenadasGame.id).toBe('coordenadas');
  });

  it('tiene título y subtítulo', () => {
    expect(CoordenadasGame.title).toBe('Coordenadas y laberintos');
    expect(CoordenadasGame.subtitle).toBeDefined();
  });

  it('usa el motor quiz', () => {
    expect(CoordenadasGame.mode).toBe('quiz');
  });

  it('tiene cursos de primaria ciclo 2 y 3', () => {
    expect(CoordenadasGame.courses).toContain('p4');
    expect(CoordenadasGame.courses).toContain('p5');
    expect(CoordenadasGame.courses).toContain('p6');
  });

  it('tiene área de Matemáticas', () => {
    expect(CoordenadasGame.area).toBe('mat');
  });

  it('tiene curriculum LOMLOE completo', () => {
    expect(CoordenadasGame.curriculum).toBeDefined();
    expect(CoordenadasGame.curriculum.etapa).toBe('Educación Primaria');
    expect(CoordenadasGame.curriculum.competencias.length).toBeGreaterThan(0);
    expect(CoordenadasGame.curriculum.criterios.length).toBeGreaterThan(0);
    expect(CoordenadasGame.curriculum.saberes.length).toBeGreaterThan(0);
    expect(CoordenadasGame.curriculum.source).toContain('educagob');
  });

});
