/**
 * Tests del juego Las vocales
 */

describe('Las vocales', () => {
  const data = readGameData('vocales');
  const letterOf = o => o.html.replace(/<[^>]+>/g, '');
  const forCourse = c => data.rounds.filter(r => r.courses.includes(c));

  it('carga sus rondas desde un JSON (dataSource)', () => {
    expect(VocalesGame.dataSource).toBe('vocales');
    expect(VocalesGame.roundCount).toBeGreaterThanOrEqual(5);
    expect(VocalesGame.rounds.length).toBe(0);
  });

  it('metadatos: id, motor quiz, área y cursos de Infantil', () => {
    expect(VocalesGame.id).toBe('vocales');
    expect(VocalesGame.mode).toBe('quiz');
    expect(VocalesGame.area).toBe('inf_co');
    expect(VocalesGame.courses.join(',')).toBe('inf3,inf4,inf5');
  });

  it('tiene curriculum LOMLOE de Infantil', () => {
    const c = VocalesGame.curriculum;
    expect(c.etapa).toBe('Educación Infantil');
    expect(c.competencias[0].code).toBe('CE4');
    expect(c.criterios[0]).toContain('4.1.');
    expect(c.saberes.some(s => s.startsWith('D. Aproximación al lenguaje escrito'))).toBe(true);
    expect(c.source).toContain('educagob');
  });

  it('al menos 50 rondas, todas con voz y una sola vocal correcta', () => {
    expect(data.rounds.length).toBeGreaterThanOrEqual(50);
    data.rounds.forEach(r => {
      expect(!!r.say).toBe(true);
      expect(r.options.filter(o => o.correct).length).toBe(1);
      r.options.forEach(o => expect('AEIOUaeiou'.includes(letterOf(o)) && letterOf(o).length === 1).toBe(true));
    });
  });

  it('inf3: vocal en mayúscula entre 3 opciones', () => {
    forCourse('inf3').forEach(r => {
      expect(r.options.length).toBe(3);
      r.options.forEach(o => expect(letterOf(o)).toBe(letterOf(o).toUpperCase()));
    });
  });

  it('inf4: vocal inicial del dibujo entre las 5 vocales, coherente con la palabra', () => {
    forCourse('inf4').forEach(r => {
      expect(r.options.length).toBe(5);
      const word = r.say.split('.')[0].toUpperCase();
      expect(word[0]).toBe(letterOf(r.options.find(o => o.correct)));
      expect(r.prompt.toUpperCase().includes(word)).toBe(false);
    });
  });

  it('inf5: la vocal que falta completa la palabra', () => {
    const gaps = forCourse('inf5').filter(r => r.prompt.includes('falta'));
    expect(gaps.length).toBeGreaterThanOrEqual(12);
    gaps.forEach(r => {
      const gap = r.prompt.match(/«(.+)»/)[1];
      const word = r.say.split('.')[0].toLowerCase();
      expect(gap.replace('_', letterOf(r.options.find(o => o.correct)))).toBe(word);
    });
    expect(forCourse('inf5').some(r => r.prompt.includes('minúscula'))).toBe(true);
  });
});
