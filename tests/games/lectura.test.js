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

  it('cada curso cita su ciclo: 2º primer ciclo, 3º segundo ciclo con inferencias', () => {
    const p2 = Curriculum.curriculumFor(LecturaGame, COURSE_BY_ID.p2);
    const p3 = Curriculum.curriculumFor(LecturaGame, COURSE_BY_ID.p3);
    expect(p2.ciclo).toContain('Primer ciclo');
    expect(p2.source).toContain('primer-ciclo');
    expect(p2.criterios.join(' ').includes('inferencias')).toBe(false);
    expect(p3.ciclo).toContain('Segundo ciclo');
    expect(p3.source).toContain('segundo-ciclo');
    expect(p3.criterios.join(' ')).toContain('inferencias');
    [p2, p3].forEach(c => Curriculum.alignments(c).forEach(a => {
      expect(a.alignmentType).toBe('practices');
      expect(a.targetUrl).toBe(c.source);
    }));
  });

  it('textos de búsqueda por curso, y el juego se sigue llamando «¿Qué ha pasado?»', () => {
    ['p2', 'p3'].forEach(id => {
      const c = Curriculum.pageCopy(LecturaGame, COURSE_BY_ID[id]);
      const name = COURSE_BY_ID[id].name;
      expect(c.title).toBe(`Juego de comprensión lectora para ${name} | ColeJuegos`);
      expect(c.h1).toContain('Comprensión lectora');
      expect(c.h1).toContain(name);
      expect(c.lead).toContain('Lee un texto breve y responde preguntas');
      expect(c.lead).toContain('sin registro');
      expect(c.enCasa.length).toBeGreaterThan(0);
    });
    expect(LecturaGame.title).toBe('¿Qué ha pasado?');
  });
});
