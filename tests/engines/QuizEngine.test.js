/**
 * Tests de motores de juego. Se instancian de verdad sobre un DOM (jsdom).
 * Para un motor nuevo: añade aquí su describe con una ronda mínima.
 */

function startEngine(Engine, mode, rounds, extra = {}) {
  document.getElementById('game-app').innerHTML = '';
  const game = {
    id: `fake-${mode}`, title: 'Juego', subtitle: 'sub', learn: 'x', area: 'med', courses: ['p3'],
    duration: '1 min', level: 1, emoji: 'x', mode, instructions: ['uno', 'dos'],
    curriculum: { area: 'Área', etapa: 'e', ciclo: 'c', competencias: [], criterios: [], saberes: [], clave: [] },
    rounds, ...extra
  };
  const engine = new Engine(game, COURSE_BY_ID.p3);
  engine.start();
  document.getElementById('start-game').click();
  return engine;
}
const $ = selector => document.querySelector(selector);
const $$ = selector => Array.from(document.querySelectorAll(selector));
const byLabel = label => $$('[data-option]').find(b => b.getAttribute('aria-label') === label);

const quizRounds = () => [
  { prompt: 'P1', say: 'P1', options: [{ label: 'Bien', correct: true }, { label: 'Mal' }, { label: 'Peor' }], explanation: 'E1' },
  { prompt: 'P2', say: 'P2', options: [{ label: 'Si', correct: true }, { label: 'No' }], explanation: 'E2' }
];

describe('QuizEngine', () => {
  it('acertar a la primera cuenta como acierto y muestra feedback ok', () => {
    const engine = startEngine(QuizEngine, 'quiz', quizRounds());
    byLabel('Bien').click();
    expect(engine.firstTryCorrect).toBe(1);
    expect(!!$('.feedback--ok')).toBe(true);
    expect($$('[data-option]').every(b => b.disabled)).toBe(true);
  });

  it('un fallo da pista y permite reintentar sin perder la ronda', () => {
    const engine = startEngine(QuizEngine, 'quiz', quizRounds());
    byLabel('Mal').click();
    expect(!!$('.feedback--hint')).toBe(true);
    byLabel('Bien').click();
    expect(!!$('.feedback--ok')).toBe(true);
    expect(engine.firstTryCorrect).toBe(0);
  });

  it('dos fallos revelan la solución', () => {
    startEngine(QuizEngine, 'quiz', quizRounds());
    byLabel('Mal').click();
    byLabel('Peor').click();
    expect(!!$('.feedback--reveal')).toBe(true);
    expect(byLabel('Bien').classList.contains('is-correct')).toBe(true);
  });

  it('la rejilla se adapta al número de opciones (3, 4 y 5)', () => {
    const opts = n => ['A', 'E', 'I', 'O', 'U'].slice(0, n).map((label, i) => ({ label, correct: i === 0 }));
    startEngine(QuizEngine, 'quiz', [{ prompt: 'P', say: 'P', options: opts(5), explanation: 'E' }]);
    expect($('#options').classList.contains('options--five')).toBe(true);
    expect($$('[data-option]').length).toBe(5);
    startEngine(QuizEngine, 'quiz', [{ prompt: 'P', say: 'P', options: opts(4), explanation: 'E' }]);
    expect($('#options').className.trim()).toBe('options');
    startEngine(QuizEngine, 'quiz', [{ prompt: 'P', say: 'P', options: opts(3), explanation: 'E' }]);
    expect($('#options').classList.contains('options--three')).toBe(true);
  });

  it('round.code pinta el programa escapado y keepOrder mantiene el orden de las opciones', () => {
    const options = [1, 2, 3, 4].map(n => ({ label: `Línea ${n}`, correct: n === 3 }));
    startEngine(QuizEngine, 'quiz', [{ prompt: 'P', say: 'P', code: ['x ← 1', 'si x < 2 entonces', '    x ← 5', 'mostrar x'], keepOrder: true, options, explanation: 'E' }]);
    expect($$('.code-block li').length).toBe(4);
    expect($('.code-line--cond code').textContent).toBe('si x < 2 entonces');
    expect($('.code-line--cond code').innerHTML).toContain('&lt;');
    expect($$('.code-block li')[2].classList.contains('code-indent-1')).toBe(true);
    expect($$('.code-block li')[3].classList.contains('code-line--out')).toBe(true);
    expect($$('[data-option]').map(b => b.getAttribute('aria-label')).join()).toBe('Línea 1,Línea 2,Línea 3,Línea 4');
  });

  it('sin round.code el enunciado no cambia (visual del JSON, sin bloque de programa)', () => {
    startEngine(QuizEngine, 'quiz', [{ prompt: 'P', say: 'P', visual: '<span class="big-emoji">A</span>', options: [{ label: 'Bien', correct: true }, { label: 'Mal' }], explanation: 'E' }]);
    expect(!!$('.code-block')).toBe(false);
    expect($('.round-visual').innerHTML).toBe('<span class="big-emoji">A</span>');
  });

  it('avanza de ronda y muestra resultados al terminar', () => {
    startEngine(QuizEngine, 'quiz', quizRounds());
    byLabel('Bien').click();
    $('#next-round').click();
    expect($('.round-kicker').textContent).toContain('Reto 2 de 2');
    byLabel('Si').click();
    $('#next-round').click();
    expect(!!$('.results-emoji')).toBe(true);
  });
});

describe('SortEngine', () => {
  const rounds = [{ item: 'X', name: 'Plátano', bin: 'a', explanation: 'va a A' }];
  const bins = [
    { id: 'a', label: 'A', emoji: '1', color: '#111' },
    { id: 'b', label: 'B', emoji: '2', color: '#222' },
    { id: 'c', label: 'C', emoji: '3', color: '#333' }
  ];

  it('el contenedor correcto completa la ronda', () => {
    const engine = startEngine(SortEngine, 'sort', rounds, { bins });
    $('[data-bin="a"]').click();
    expect(!!$('.feedback--ok')).toBe(true);
    expect(engine.firstTryCorrect).toBe(1);
  });

  it('dos contenedores incorrectos revelan el correcto', () => {
    startEngine(SortEngine, 'sort', rounds, { bins });
    $('[data-bin="b"]').click();
    $('[data-bin="c"]').click();
    expect(!!$('.feedback--reveal')).toBe(true);
    expect($('[data-bin="a"]').classList.contains('is-correct')).toBe(true);
  });

  it('por defecto habla en castellano y sin atributo lang', () => {
    startEngine(SortEngine, 'sort', rounds, { bins });
    expect($('.speak-btn').dataset.lang).toBe('es-ES');
    expect($('.speak-btn').dataset.speak).toBe('¿Dónde va Plátano?');
    expect($('.waste-card').hasAttribute('lang')).toBe(false);
  });

  it('config.sort.lang cambia la voz y marca el idioma; round.say sustituye la frase', () => {
    const data = { config: { sort: { prompt: 'Where?', say: '{name}. Where?', lang: 'en-GB' } } };
    startEngine(SortEngine, 'sort', [{ name: 'apple', bin: 'a', explanation: 'e' }, { name: 'run', sentence: 'I run.', say: 'Is run a verb?', bin: 'b', explanation: 'e' }], { bins, data });
    expect($('.speak-btn').dataset.lang).toBe('en-GB');
    expect($('.speak-btn').dataset.speak).toBe('apple. Where?');
    expect($('.waste-card').getAttribute('lang')).toBe('en');
    expect($('[data-bin="a"]').getAttribute('lang')).toBe('en');
    expect(!!$('.waste-emoji')).toBe(false);
    $('[data-bin="a"]').click();
    $('#next-round').click();
    expect($('.speak-btn').dataset.speak).toBe('Is run a verb?');
    expect($('.sort-sentence mark').textContent).toBe('run');
  });
});

describe('CoinsEngine', () => {
  const rounds = [{ item: 'pan', article: 'El', emoji: 'p', price: 3, say: 'cuesta 3', explanation: '2+1' }];

  it('pagar el importe exacto completa la ronda', () => {
    startEngine(CoinsEngine, 'coins', rounds);
    $('[data-coin="2"]').click();
    $('[data-coin="1"]').click();
    $('#pay').click();
    expect(!!$('.feedback--ok')).toBe(true);
  });

  it('pagar de menos da una pista con la diferencia', () => {
    startEngine(CoinsEngine, 'coins', rounds);
    $('[data-coin="1"]').click();
    $('#pay').click();
    expect($('.feedback--hint').textContent).toContain('faltan 2');
  });
});

describe('MatchEngine', () => {
  const rounds = [{
    prompt: 'Une', say: 'Une', explanation: 'Todo en su sitio',
    items: [{ id: 'i1', html: 'Uno', aria: 'Uno', target: 't1' }, { id: 'i2', html: 'Dos', aria: 'Dos', target: 't2' }],
    targets: [{ id: 't1', html: 'T1', aria: 'T1' }, { id: 't2', html: 'T2', aria: 'T2' }, { id: 't3', html: 'T3', aria: 'T3' }]
  }];
  const place = (item, target) => {
    $(`[data-item="${item}"]`).click();
    $(`[data-target="${target}"]`).click();
  };

  it('colocar todos bien a la primera completa la ronda', () => {
    const engine = startEngine(MatchEngine, 'match', rounds);
    place('i1', 't1');
    place('i2', 't2');
    expect(!!$('.feedback--ok')).toBe(true);
    expect(engine.firstTryCorrect).toBe(1);
  });

  it('un fallo da pista y la ronda ya no cuenta como acierto', () => {
    const engine = startEngine(MatchEngine, 'match', rounds);
    place('i1', 't3');
    expect(!!$('.feedback--hint')).toBe(true);
    place('i1', 't1');
    place('i2', 't2');
    expect(!!$('.feedback--ok')).toBe(true);
    expect(engine.firstTryCorrect).toBe(0);
  });

  it('tras dos fallos con el mismo elemento se coloca solo', () => {
    startEngine(MatchEngine, 'match', rounds);
    place('i1', 't3');
    place('i1', 't2');
    expect(!!$('[data-target="t1"] .match-slot [data-item="i1"]')).toBe(true);
  });
});

describe('Registro de motores', () => {
  it('cada modo usado por un juego tiene motor registrado', () => {
    GameRegistry.all().forEach(game => expect(typeof ENGINES[game.mode]).toBe('function'));
  });

  it('con textos de búsqueda (seo): h1 con habilidad y curso, entradilla en el inicio y el nombre del juego intacto', () => {
    document.getElementById('game-app').innerHTML = '';
    const seo = { title: 'Juego de prueba para {curso} | ColeJuegos', h1: 'Habilidad para {curso}', lead: 'Practica cosas. {curso} · {duracion} · sin registro.' };
    const game = {
      id: 'fake-seo', title: 'Juego', subtitle: 'sub', learn: 'x', area: 'med', courses: ['p3'], duration: '1 min', level: 1,
      emoji: 'x', mode: 'quiz', instructions: ['uno'], curriculum: { area: 'Área' }, rounds: quizRounds(), seo
    };
    new QuizEngine(game, COURSE_BY_ID.p3).start();
    expect(document.querySelectorAll('h1').length).toBe(1);
    expect($('h1').textContent).toBe('Habilidad para 3º de Primaria');
    expect($('.game-course').textContent).toBe('Juego · 1 min');
    expect($('.intro-card h2').textContent).toBe('Juego');
    expect($('.intro-lead').textContent).toBe('Practica cosas. 3º de Primaria · 1 min · sin registro.');
    expect(document.title).toBe('Juego de prueba para 3º de Primaria | ColeJuegos');
  });

  it('sin textos de búsqueda, la cabecera sigue igual', () => {
    startEngine(QuizEngine, 'quiz', quizRounds());
    expect($('h1').textContent).toBe('Juego');
    expect($('.game-course').textContent).toBe('3º de Primaria · 1 min');
    expect(!!$('.intro-lead')).toBe(false);
  });
});
