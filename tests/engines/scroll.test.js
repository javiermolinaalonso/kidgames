/**
 * Al cambiar de pantalla (ronda siguiente, resultados, «Jugar otra vez») la vista vuelve
 * al inicio del juego (#game-app); dentro de una ronda (respuestas, pistas, feedback) no se mueve.
 * jsdom no desplaza: se simula una página de 3000 px con #game-app arriba del todo.
 */
function withFakeScroll(fn, { reduce = false } = {}) {
  const saved = { scrollTo: window.scrollTo, matchMedia: window.matchMedia };
  const view = { y: 0, calls: [] };
  Object.defineProperty(window, 'scrollY', { configurable: true, get: () => view.y });
  Object.defineProperty(window, 'pageYOffset', { configurable: true, get: () => view.y });
  window.scrollTo = opts => { view.calls.push(opts); view.y = opts.top; };
  window.matchMedia = query => ({ matches: reduce && query.includes('reduce') });
  const root = document.getElementById('game-app');
  root.getBoundingClientRect = () => ({ top: 0 - view.y, bottom: 3000 - view.y, left: 0, right: 390, width: 390, height: 3000 });
  view.down = () => { view.y = 1500; view.calls = []; };
  try {
    fn(view);
  } finally {
    window.scrollTo = saved.scrollTo;
    window.matchMedia = saved.matchMedia;
    delete window.scrollY;
    delete window.pageYOffset;
    delete root.getBoundingClientRect;
  }
}

describe('Volver arriba al cambiar de pantalla', () => {
  const rounds = () => [
    { prompt: 'P1', say: 'P1', options: [{ label: 'Bien', correct: true }, { label: 'Mal' }, { label: 'Peor' }], explanation: 'E1' },
    { prompt: 'P2', say: 'P2', options: [{ label: 'Si', correct: true }, { label: 'No' }], explanation: 'E2' }
  ];
  const option = label => Array.from(document.querySelectorAll('[data-option]')).find(b => b.getAttribute('aria-label') === label);

  it('«¡Empezar!», ronda siguiente, resultados y «Jugar otra vez» vuelven al inicio del juego', () => {
    withFakeScroll(view => {
      document.getElementById('game-app').innerHTML = '';
      const engine = new QuizEngine({
        id: 'fake-scroll', title: 'Juego', subtitle: 'sub', learn: 'x', area: 'med', courses: ['p3'],
        duration: '1 min', level: 1, emoji: 'x', mode: 'quiz', instructions: ['uno'],
        curriculum: { area: 'Área', etapa: 'e', ciclo: 'c', competencias: [], criterios: [], saberes: [], clave: [] },
        rounds: rounds()
      }, COURSE_BY_ID.p3);
      engine.start();
      view.down();
      document.getElementById('start-game').click();
      expect(view.y).toBe(0);

      view.down();
      option('Bien').click();
      expect(view.calls.length).toBe(0);
      document.getElementById('next-round').click();
      expect(view.y).toBe(0);
      expect(document.getElementById('game-prompt').textContent).toBe('P2');

      view.down();
      option('Si').click();
      document.getElementById('next-round').click();
      expect(!!document.querySelector('.results-card')).toBe(true);
      expect(view.y).toBe(0);

      view.down();
      document.getElementById('play-again').click();
      expect(view.y).toBe(0);
      expect(view.calls[0].behavior).toBe('smooth');
    });
  });

  it('pistas y feedback dentro de la ronda no mueven la vista', () => {
    withFakeScroll(view => {
      startEngine(QuizEngine, 'quiz', rounds());
      view.down();
      option('Mal').click();
      expect(!!document.querySelector('.feedback--hint')).toBe(true);
      option('Peor').click();
      expect(!!document.querySelector('.feedback--reveal')).toBe(true);
      expect(view.calls.length).toBe(0);
      expect(view.y).toBe(1500);
    });
  });

  it('nunca baja la vista si el inicio del juego ya está a la vista', () => {
    withFakeScroll(view => {
      startEngine(QuizEngine, 'quiz', rounds());
      view.y = 0;
      option('Bien').click();
      document.getElementById('next-round').click();
      expect(view.calls.length).toBe(0);
    });
  });

  it('con prefers-reduced-motion el salto es instantáneo', () => {
    withFakeScroll(view => {
      startEngine(QuizEngine, 'quiz', rounds());
      view.down();
      option('Bien').click();
      document.getElementById('next-round').click();
      expect(view.calls[0].behavior).toBe('auto');
    }, { reduce: true });
  });

  it('el motor de movimiento (pinta sin mountRound) sigue la misma regla', () => {
    withFakeScroll(view => {
      const engine = startEngine(MoveEngine, 'move', [
        { emoji: 'x', title: 'Salta', detail: 'd', seconds: 5 },
        { emoji: 'x', title: 'Gira', detail: 'd', seconds: 5 }
      ]);
      view.down();
      document.getElementById('move-done').click();
      expect(view.calls.length).toBe(0);
      document.getElementById('next-round').click();
      expect(view.y).toBe(0);
      view.down();
      engine.roundIndex = 1;
      engine.nextRound();
      expect(!!document.querySelector('.results-card')).toBe(true);
      expect(view.y).toBe(0);
    });
  });
});
