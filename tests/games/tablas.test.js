/**
 * Tests for Tablas de multiplicar game
 */

describe('Tablas de multiplicar', () => {
  it('carga sus rondas desde un JSON (dataSource)', () => {
    expect(typeof TablasGame.dataSource).toBe('string');
    expect(TablasGame.roundCount).toBeGreaterThanOrEqual(5);
  });

  it('tiene ID único', () => {
    expect(TablasGame.id).toBe('tablas');
  });

  it('tiene título y subtítulo', () => {
    expect(TablasGame.title).toBe('Tablas de multiplicar');
    expect(TablasGame.subtitle).toBeDefined();
  });

  it('usa el motor quiz', () => {
    expect(TablasGame.mode).toBe('quiz');
  });

  it('tiene cursos de primaria', () => {
    expect(TablasGame.courses).toContain('p2');
    expect(TablasGame.courses).toContain('p3');
    expect(TablasGame.courses).toContain('p4');
  });

  it('tiene área de Matemáticas', () => {
    expect(TablasGame.area).toBe('mat');
  });

  it('tiene curriculum LOMLOE completo', () => {
    expect(TablasGame.curriculum).toBeDefined();
    expect(TablasGame.curriculum.etapa).toBe('Educación Primaria');
    expect(TablasGame.curriculum.saberes.length).toBeGreaterThan(0);
    expect(TablasGame.curriculum.source).toContain('segundo-ciclo');
  });

  it('en 2º es práctica complementaria, sin alineación con el primer ciclo', () => {
    const c = Curriculum.curriculumFor(TablasGame, COURSE_BY_ID.p2);
    expect(c.complementary).toBe(true);
    expect(c.nota).toContain('Práctica complementaria');
    expect(Curriculum.alignments(c).length).toBe(0);
    expect(c.source.includes('primer-ciclo')).toBe(false);
  });

  it('en 3º y 4º cita el segundo ciclo y no la construcción de las tablas', () => {
    ['p3', 'p4'].forEach(id => {
      const c = Curriculum.curriculumFor(TablasGame, COURSE_BY_ID[id]);
      expect(c.complementary).toBe(false);
      expect(c.ciclo).toContain('Segundo ciclo');
      expect(c.source).toContain('segundo-ciclo');
      expect(c.saberes.join(' ').includes('Construcción')).toBe(false);
    });
  });

  it('textos de búsqueda por curso: título, h1 y entradilla con el curso, sin cambiar el nombre', () => {
    const seen = new Set();
    ['p2', 'p3', 'p4'].forEach(id => {
      const c = Curriculum.pageCopy(TablasGame, COURSE_BY_ID[id]);
      const name = COURSE_BY_ID[id].name;
      expect(c.title).toBe(`Tablas de multiplicar para ${name}: juego online | ColeJuegos`);
      expect(c.h1).toBe(`Tablas de multiplicar para ${name}`);
      expect(c.lead).toContain(name);
      expect(c.lead).toContain('sin registro');
      expect(/\{\w+\}/.test(c.title + c.h1 + c.lead + c.description + c.enCasa.join(''))).toBe(false);
      expect(seen.has(c.description)).toBe(false);
      seen.add(c.description);
    });
    expect(TablasGame.title).toBe('Tablas de multiplicar');
    expect(Curriculum.pageCopy(TablasGame, COURSE_BY_ID.p1)).toBe(null);
  });
});
