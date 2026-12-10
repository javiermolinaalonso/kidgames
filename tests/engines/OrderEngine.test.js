/**
 * Tests del motor OrderEngine y de los generadores de rondas de ordenar.
 * Usa startEngine() de QuizEngine.test.js.
 */
describe('OrderEngine', () => {
  const rounds = () => [{
    prompt: 'Ordena', say: 'Ordena', explanation: 'a, b, c', ends: ['Menor', 'Mayor'],
    items: [{ id: 'a', html: 'A', aria: 'A' }, { id: 'b', html: 'B', aria: 'B' }, { id: 'c', html: 'C', aria: 'C' }],
    order: ['a', 'b', 'c']
  }];
  const tap = id => document.querySelector(`[data-item="${id}"]`).click();

  it('está registrado para el modo "order"', () => {
    expect(ENGINES.order).toBe(OrderEngine);
  });

  it('ordenar bien a la primera completa la ronda y cuenta como acierto', () => {
    const engine = startEngine(OrderEngine, 'order', rounds());
    tap('a'); tap('b'); tap('c');
    expect(!!document.querySelector('.feedback--ok')).toBe(true);
    expect(engine.firstTryCorrect).toBe(1);
    expect(document.querySelectorAll('.order-slot.has-item').length).toBe(3);
  });

  it('un fallo da pista y la ronda ya no cuenta como acierto', () => {
    const engine = startEngine(OrderEngine, 'order', rounds());
    tap('c');
    expect(!!document.querySelector('.feedback--hint')).toBe(true);
    expect(document.querySelector('[data-item="c"]').disabled).toBe(false);
    tap('a'); tap('b'); tap('c');
    expect(!!document.querySelector('.feedback--ok')).toBe(true);
    expect(engine.firstTryCorrect).toBe(0);
  });

  it('tras dos fallos en el mismo hueco se coloca solo el correcto', () => {
    startEngine(OrderEngine, 'order', rounds());
    tap('c'); tap('b');
    expect(!!document.querySelector('[data-slot="0"] [data-item="a"]')).toBe(true);
  });
});

describe('Generadores de ordenar', () => {
  const read = id => readGameData(id);
  const games = ['ordenar-numeros', 'ordenar-tamanos', 'ordenar-alfabeto', 'ordenar-historia'];

  games.forEach(id => {
    it(`${id}: genera rondas válidas y ordenables en todos sus cursos`, () => {
      const game = GameRegistry.get(id);
      const data = read(id);
      game.courses.forEach(course => {
        for (let i = 0; i < 30; i++) {
          const [round] = generateOrderRounds(data, 1, course);
          const count = data.config.order.byCourse[course].count;
          expect(round.items.length).toBe(count);
          expect(round.order.length).toBe(count);
          expect(new Set(round.order).size).toBe(count);
          round.order.forEach(item => expect(round.items.some(x => x.id === item)).toBe(true));
          expect(round.prompt.includes('{')).toBe(false);
        }
      });
    });
  });

  it('números: respetan el rango de cada curso y el orden', () => {
    const data = read('ordenar-numeros');
    ['inf3', 'p2', 'p4', 'p6'].forEach(course => {
      const level = data.config.order.byCourse[course];
      for (let i = 0; i < 30; i++) {
        const round = generateOrderRounds(data, 1, course)[0];
        const values = round.order.map(Number);
        values.forEach(v => { expect(v >= level.min && v <= level.max).toBe(true); });
        const asc = round.prompt.includes('menor a mayor');
        const sorted = values.slice().sort((a, b) => (asc ? a - b : b - a));
        expect(values.join()).toBe(sorted.join());
      }
    });
  });

  it('palabras: orden alfabético correcto y dificultad por letras compartidas', () => {
    const data = read('ordenar-alfabeto');
    const key = w => w.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
    for (let i = 0; i < 40; i++) {
      const easy = generateOrderRounds(data, 1, 'p1')[0];
      const firsts = easy.items.map(x => key(x.label)[0]);
      expect(new Set(firsts).size).toBe(firsts.length);
      const hard = generateOrderRounds(data, 1, 'p6')[0];
      const ordered = hard.order.slice();
      const asc = hard.prompt.includes('alfabético');
      const sorted = ordered.slice().sort((a, b) => (asc ? 1 : -1) * (a < b ? -1 : 1));
      expect(ordered.join()).toBe(sorted.join());
      const prefix = key(hard.items[0].label).slice(0, 3);
      expect(hard.items.every(x => key(x.label).startsWith(prefix))).toBe(true);
    }
  });

  it('historias: primer y último paso fijos, orden creciente, sin repetir historia y conectores en 2º', () => {
    const data = read('ordenar-historia');
    ['inf5', 'p1', 'p2'].forEach(course => {
      for (let i = 0; i < 20; i++) {
        const rounds = generateOrderRounds(data, 6, course);
        const titles = rounds.map(r => r.prompt);
        expect(new Set(titles).size).toBe(6);
        rounds.forEach(round => {
          const story = data.sequences.find(s => round.prompt.endsWith(s.title));
          expect(!!story).toBe(true);
          const idx = round.order.map(Number);
          expect(idx[0]).toBe(0);
          expect(idx[idx.length - 1]).toBe(story.steps.length - 1);
          idx.slice(1).forEach((v, k) => expect(v > idx[k]).toBe(true));
          expect(round.items.every(x => x.html.includes('emoji-img') && !x.html.includes('{img:'))).toBe(true);
          expect(round.explanation.includes('{')).toBe(false);
          if (course === 'p2') {
            expect(round.explanation.startsWith('Primero ')).toBe(true);
            expect(round.explanation.includes(' y por último ')).toBe(true);
          }
        });
      }
    });
  });
});
