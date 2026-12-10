/**
 * Tests del juego Ordena las letras
 */

describe('Ordena las letras', () => {
  it('carga sus rondas desde un JSON (dataSource) y no lleva rondas propias', () => {
    expect(OrdenarLetrasGame.dataSource).toBe('ordenar-letras');
    expect(OrdenarLetrasGame.rounds.length).toBe(0);
    expect(OrdenarLetrasGame.roundCount).toBeGreaterThanOrEqual(5);
  });

  it('tiene ID, título y subtítulo', () => {
    expect(OrdenarLetrasGame.id).toBe('ordenar-letras');
    expect(OrdenarLetrasGame.title).toBe('Ordena las letras');
    expect(OrdenarLetrasGame.subtitle).toBeDefined();
  });

  it('usa el motor order', () => {
    expect(OrdenarLetrasGame.mode).toBe('order');
    expect(typeof ENGINES[OrdenarLetrasGame.mode]).toBe('function');
  });

  it('cubre los cursos esperados y el área len', () => {
    expect(OrdenarLetrasGame.courses.join()).toBe('inf5,p1,p2');
    expect(OrdenarLetrasGame.area).toBe('len');
  });

  it('tiene instrucciones y ficha curricular completa de Infantil y Primaria', () => {
    expect(OrdenarLetrasGame.instructions.length).toBeGreaterThanOrEqual(3);
    const c = OrdenarLetrasGame.curriculum;
    expect(c.competencias.length).toBeGreaterThan(0);
    expect(c.criterios.length).toBeGreaterThan(0);
    expect(c.saberes.length).toBeGreaterThan(0);
    expect(c.source).toContain('educagob');
    const text = JSON.stringify(c);
    expect(text.includes('Infantil')).toBe(true);
    expect(text.includes('conciencia fonológica')).toBe(true);
    expect(text.includes('código escrito')).toBe(true);
  });

  it('tiene al menos 50 palabras con imagen, sin tildes ni ñ, y suficientes para cada curso', () => {
    const data = readGameData('ordenar-letras');
    expect(data.config.order.kind).toBe('letters');
    expect(data.words.length).toBeGreaterThanOrEqual(50);
    data.words.forEach(w => {
      expect(/^[a-z]+$/.test(w.word)).toBe(true);
      expect(/^\{img:[a-z_]+\/[a-z0-9_]+\}$/.test(w.img)).toBe(true);
    });
    OrdenarLetrasGame.courses.forEach(course => {
      const level = data.config.order.byCourse[course];
      const usable = data.words.filter(w => w.courses.includes(course));
      expect(usable.length).toBeGreaterThanOrEqual(OrdenarLetrasGame.roundCount * 2);
      usable.forEach(w => expect(w.word.length >= level.min && w.word.length <= level.max).toBe(true));
    });
  });

  it('la dificultad sube por curso: 3-4 letras en 5 años, sílabas trabadas y palabras largas en 2º', () => {
    const data = readGameData('ordenar-letras');
    const of = course => data.words.filter(w => w.courses.includes(course)).map(w => w.word);
    expect(of('inf5').some(w => w.length === 3)).toBe(true);
    expect(of('p2').some(w => /(pl|bl|fl|gl|cl|pr|br|fr|gr|cr|tr|dr)/.test(w))).toBe(true);
    expect(of('p2').some(w => w.length >= 7)).toBe(true);
    expect(of('p1').some(w => w.length === 3)).toBe(false);
  });
});
