/**
 * Tests para el juego: Clasifica las palabras
 */

describe('Clasifica las palabras', () => {
  const game = GameRegistry.get('clases-de-palabras');
  const data = readGameData('clases-de-palabras');
  const binsFor = c => data.bins.filter(b => isAvailableFor(b, c)).map(b => b.id);
  const roundsFor = c => data.rounds.filter(r => isAvailableFor(r, c));

  it('está registrado, usa el motor sort y carga sus rondas desde JSON', () => {
    expect(game).toBeDefined();
    expect(game.id).toBe('clases-de-palabras');
    expect(game.mode).toBe('sort');
    expect(game.dataSource).toBe('clases-de-palabras');
    expect(game.roundCount).toBeGreaterThanOrEqual(5);
  });

  it('es de Lengua para 3º a 6º', () => {
    expect(game.area).toBe('len');
    expect(game.courses.join()).toBe('p3,p4,p5,p6');
  });

  it('tiene curriculum LOMLOE con CE9 y criterio 9.1', () => {
    expect(game.curriculum.source).toContain('educagob');
    expect(game.curriculum.competencias[0].code).toBe('CE9');
    expect(game.curriculum.criterios.every(c => c.startsWith('9.1'))).toBe(true);
  });

  it('los cajones crecen con el curso', () => {
    expect(binsFor('p3').join()).toBe('sustantivo,verbo');
    expect(binsFor('p4').join()).toBe('sustantivo,verbo,adjetivo');
    expect(binsFor('p5').join()).toBe('sustantivo,verbo,adjetivo,determinante');
    expect(binsFor('p6').length).toBe(6);
  });

  it('cada palabra solo aparece en cursos que tienen su cajón', () => {
    for (const c of game.courses) {
      const bins = binsFor(c);
      expect(roundsFor(c).every(r => bins.includes(r.bin))).toBe(true);
    }
  });

  it('en 3º todas las palabras llevan dibujo', () => {
    expect(roundsFor('p3').every(r => /^\{img:/.test(r.item || ''))).toBe(true);
  });

  it('cada palabra va en una frase que la contiene', () => {
    expect(data.rounds.length).toBeGreaterThanOrEqual(80);
    expect(data.rounds.every(r => r.sentence && SortEngine.markWord(r.sentence, r.name).includes('<mark'))).toBe(true);
  });

  it('cada curso tiene palabras de todos sus cajones', () => {
    for (const c of game.courses) {
      const used = new Set(roundsFor(c).map(r => r.bin));
      expect(binsFor(c).every(b => used.has(b))).toBe(true);
    }
  });
});

describe('SortEngine con frase y cajones por curso', () => {
  it('resalta la palabra completa sin tocar otras que la contienen', () => {
    expect(SortEngine.markWord('El perro mueve la cola.', 'el')).toBe('<mark class="sort-word">El</mark> perro mueve la cola.');
    expect(SortEngine.markWord('Él juega con el balón.', 'el')).toBe('Él juega con <mark class="sort-word">el</mark> balón.');
    expect(SortEngine.markWord('Hola <b>', 'adiós')).toBe('Hola &lt;b&gt;');
  });

  it('muestra la frase, permite rondas sin dibujo y ajusta la rejilla', () => {
    document.getElementById('game-app').innerHTML = '';
    const bins = ['a', 'b'].map((id, i) => ({ id, label: id.toUpperCase(), emoji: String(i), color: '#111' }));
    const game = {
      id: 'fake-sort2', title: 'Juego', subtitle: 's', learn: 'x', area: 'len', courses: ['p3'], duration: '1 min', level: 1,
      emoji: 'x', mode: 'sort', instructions: ['uno'], bins,
      curriculum: { area: 'Á', etapa: 'e', ciclo: 'c', competencias: [], criterios: [], saberes: [], clave: [] },
      rounds: [{ name: 'corre', sentence: 'Ana corre.', bin: 'b', explanation: 'verbo' }]
    };
    new SortEngine(game, COURSE_BY_ID.p3).start();
    document.getElementById('start-game').click();
    expect(document.querySelector('.sort-word').textContent).toBe('corre');
    expect(document.querySelector('.waste-emoji')).toBe(null);
    expect(document.getElementById('bins').classList.contains('bins-grid--two')).toBe(true);
    document.querySelector('[data-bin="b"]').click();
    expect(!!document.querySelector('.feedback--ok')).toBe(true);
  });
});
