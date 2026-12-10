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

  describe('letras repetidas, imagen y bandeja ya desordenada', () => {
    const word = () => [{
      prompt: 'Escribe', say: 'Escribe casa', explanation: 'Casa: c-a-s-a.',
      visual: '<span class="big-emoji">IMG</span>', keepOrder: true,
      items: ['s', 'a', 'c', 'a'].map(l => ({ id: l, html: l, aria: l })),
      order: ['c', 'a', 's', 'a']
    }];
    const trayIds = () => Array.from(document.querySelectorAll('.order-tray .order-item')).map(el => el.dataset.item).join('');

    it('pinta el visual y respeta el orden de la bandeja con keepOrder', () => {
      startEngine(OrderEngine, 'order', word());
      expect(document.querySelector('.round-visual').textContent).toBe('IMG');
      expect(trayIds()).toBe('saca');
    });

    it('cualquier copia de una letra repetida vale', () => {
      const engine = startEngine(OrderEngine, 'order', word());
      const tapFree = id => document.querySelectorAll(`.order-tray [data-item="${id}"]`)[1 % document.querySelectorAll(`.order-tray [data-item="${id}"]`).length].click();
      tapFree('c'); tapFree('a'); tapFree('s'); tapFree('a');
      expect(!!document.querySelector('.feedback--ok')).toBe(true);
      expect(engine.firstTryCorrect).toBe(1);
    });

    it('tras dos fallos coloca una letra libre, no la ya colocada', () => {
      startEngine(OrderEngine, 'order', [{
        prompt: 'Escribe', say: 'Escribe mama', explanation: 'm-a-m-a', keepOrder: true,
        items: ['a', 'm', 'a', 'm'].map(l => ({ id: l, html: l, aria: l })),
        order: ['m', 'a', 'm', 'a']
      }]);
      const tapFree = id => document.querySelector(`.order-tray [data-item="${id}"]`).click();
      tapFree('m'); tapFree('a'); tapFree('a'); tapFree('a');
      expect(!!document.querySelector('[data-slot="2"] [data-item="m"]')).toBe(true);
      expect(document.querySelectorAll('.order-slot.has-item').length).toBe(3);
      expect(document.querySelectorAll('.order-tray .order-item').length).toBe(1);
    });

    it('sin keepOrder ni visual el motor sigue como antes', () => {
      startEngine(OrderEngine, 'order', rounds());
      expect(!!document.querySelector('.round-visual')).toBe(false);
    });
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

  it('letras: palabra desordenada (nunca en orden), sin repetir en la partida, imagen resuelta y mayúsculas en 5 años', () => {
    const data = read('ordenar-letras');
    const game = GameRegistry.get('ordenar-letras');
    game.courses.forEach(course => {
      const level = data.config.order.byCourse[course];
      const pool = data.words.filter(w => w.courses.includes(course)).map(w => w.word);
      for (let i = 0; i < 20; i++) {
        const rounds = generateOrderRounds(data, 6, course);
        const words = rounds.map(r => r.order.join('').toLowerCase());
        expect(new Set(words).size).toBe(6);
        rounds.forEach(round => {
          const word = round.order.join('');
          expect(pool.includes(word.toLowerCase())).toBe(true);
          expect(word === (level.upper ? word.toUpperCase() : word.toLowerCase())).toBe(true);
          expect(round.keepOrder).toBe(true);
          expect(round.items.map(x => x.id).join('') !== word).toBe(true);
          expect(round.items.map(x => x.id).slice().sort().join('')).toBe(round.order.slice().sort().join(''));
          expect(round.visual.includes('emoji-img') && !round.visual.includes('{')).toBe(true);
          expect(round.prompt.toLowerCase().includes(word.toLowerCase())).toBe(false);
          expect(round.say.endsWith(word.toLowerCase())).toBe(true);
          expect(round.explanation.includes(round.order.join('-'))).toBe(true);
          expect(round.explanation.includes('{')).toBe(false);
        });
      }
    });
  });
});
