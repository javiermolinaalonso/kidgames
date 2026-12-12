/**
 * Tests for Cazador de erratas game
 */

describe('Cazador de erratas', () => {
  it('carga sus rondas desde un JSON (dataSource)', () => {
    expect(typeof OrtografiaGame.dataSource).toBe('string');
    expect(OrtografiaGame.roundCount).toBeGreaterThanOrEqual(5);
  });

  it('tiene ID único', () => {
    expect(OrtografiaGame.id).toBe('ortografia');
  });

  it('tiene título y subtítulo', () => {
    expect(OrtografiaGame.title).toBe('Cazador de erratas');
    expect(OrtografiaGame.subtitle).toBeDefined();
  });

  it('usa el motor quiz', () => {
    expect(OrtografiaGame.mode).toBe('quiz');
  });

  it('tiene cursos de primaria ciclo 2 y 3', () => {
    expect(OrtografiaGame.courses).toContain('p4');
    expect(OrtografiaGame.courses).toContain('p5');
    expect(OrtografiaGame.courses).toContain('p6');
  });

  it('tiene área de Lengua', () => {
    expect(OrtografiaGame.area).toBe('len');
  });

  it('tiene curriculum LOMLOE completo', () => {
    expect(OrtografiaGame.curriculum).toBeDefined();
    expect(OrtografiaGame.curriculum.etapa).toBe('Educación Primaria');
    expect(OrtografiaGame.curriculum.competencias.length).toBeGreaterThan(0);
    expect(OrtografiaGame.curriculum.criterios.length).toBeGreaterThan(0);
    expect(OrtografiaGame.curriculum.saberes.length).toBeGreaterThan(0);
    expect(OrtografiaGame.curriculum.source).toContain('educagob');
  });

  it('textos de búsqueda solo en 4º: ortografía b/v, g/j y h, sin llamarlo dictado', () => {
    const c = Curriculum.pageCopy(OrtografiaGame, COURSE_BY_ID.p4);
    expect(c.title).toBe('Juego de ortografía para 4º de Primaria | ColeJuegos');
    const all = c.title + c.h1 + c.lead + c.description + c.enCasa.join('');
    expect(/dictado/i.test(all)).toBe(false);
    expect(/\{\w+\}/.test(all)).toBe(false);
    expect(c.ejemplos.map(e => e.title)).toEqual(['B o V', 'G o J', 'H']);
    expect(Curriculum.pageCopy(OrtografiaGame, COURSE_BY_ID.p5)).toBe(null);
    expect(Curriculum.pageCopy(OrtografiaGame, COURSE_BY_ID.p6)).toBe(null);
    expect(OrtografiaGame.title).toBe('Cazador de erratas');
  });

});
