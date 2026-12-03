/**
 * Tests for ¿Qué ha pasado? game
 */

describe('¿Qué ha pasado?', () => {
  it('carga sus rondas desde un JSON (dataSource)', () => {
    expect(typeof LecturaGame.dataSource).toBe('string');
    expect(LecturaGame.roundCount).toBeGreaterThanOrEqual(5);
  });

  it('tiene ID único', () => {
    expect(LecturaGame.id).toBe('lectura');
  });

  it('tiene título y subtítulo', () => {
    expect(LecturaGame.title).toBe('¿Qué ha pasado?');
    expect(LecturaGame.subtitle).toBeDefined();
  });

  it('usa el motor quiz', () => {
    expect(LecturaGame.mode).toBe('quiz');
  });

  it('tiene cursos de primaria', () => {
    expect(LecturaGame.courses).toContain('p2');
    expect(LecturaGame.courses).toContain('p3');
  });

  it('tiene área de Lengua', () => {
    expect(LecturaGame.area).toBe('len');
  });

  it('tiene curriculum LOMLOE completo', () => {
    expect(LecturaGame.curriculum).toBeDefined();
    expect(LecturaGame.curriculum.etapa).toBe('Educación Primaria');
    expect(LecturaGame.curriculum.competencias.length).toBeGreaterThan(0);
    expect(LecturaGame.curriculum.criterios.length).toBeGreaterThan(0);
    expect(LecturaGame.curriculum.saberes.length).toBeGreaterThan(0);
    expect(LecturaGame.curriculum.source).toContain('educagob');
  });

});
