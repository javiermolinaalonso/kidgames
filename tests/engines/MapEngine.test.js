/**
 * Tests del motor MapEngine. Se ejecutan con npm test.
 * Usa startEngine() de QuizEngine.test.js (disponible en todos los tests).
 */
describe('MapEngine', () => {
  // mapa mínimo: dos provincias de un grupo, una de otro y un río
  const SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 100" class="map-svg">
    <g class="map-regions">
      <g id="prov-a1" class="map-feature" data-kind="provincia" data-group="ccaa-a"><path class="map-shape" d="M0 0l50 0 0 50z"/></g>
      <g id="prov-a2" class="map-feature" data-kind="provincia" data-group="ccaa-a"><path class="map-shape" d="M50 0l50 0 0 50z"/></g>
      <g id="prov-b1" class="map-feature" data-kind="provincia" data-group="ccaa-b"><path class="map-shape" d="M100 0l50 0 0 50z"/></g>
    </g>
 <g class="map-rivers"><g id="rio-y" class="map-feature" data-kind="rio"><path class="map-hit" d="M0 90l200 0"/></g><g id="rio-x" class="map-feature" data-kind="rio"><path class="map-hit" d="M0 80l200 0"/><path class="map-stroke" d="M0 80l200 0"/></g></g>
  </svg>`;
  const regions = [
    { id: 'ccaa-a', name: 'A', label: 'la comunidad A', type: 'comunidad' },
    { id: 'ccaa-b', name: 'B', label: 'la comunidad B', type: 'comunidad' },
    { id: 'prov-a1', name: 'A1', label: 'la provincia de A1', type: 'provincia', parent: 'ccaa-a' },
    { id: 'prov-a2', name: 'A2', label: 'la provincia de A2', type: 'provincia', parent: 'ccaa-a' },
    { id: 'prov-b1', name: 'B1', label: 'la provincia de B1', type: 'provincia', parent: 'ccaa-b' },
    { id: 'rio-x', name: 'X', label: 'el río X', type: 'rio' },
    { id: 'rio-y', name: 'Y', label: 'los montes Y', type: 'rio', plural: true }
  ];
  const data = { regions, credit: 'Mapa de prueba', config: { map: { attempts: 2 } } };
  const round = (over = {}) => ({
    target: 'prov-a2', match: 'id', live: ['provincia'], focus: '', view: { tones: 'item', borders: 'all', lines: false },
    prompt: '¿Dónde está A2?', say: '¿Dónde está A2?', explanation: 'A2 es una provincia de A.', ...over
  });
  const start = rounds => startEngine(MapEngine, 'map', rounds, { mapSvg: SVG, data });
  const tap = id => document.getElementById(id).dispatchEvent(new MouseEvent('click', { bubbles: true }));

  it('está registrado para el modo "map"', () => {
    expect(ENGINES.map).toBe(MapEngine);
  });

  it('pinta el mapa, el crédito y solo deja tocar los tipos de la ronda', () => {
    start([round()]);
    expect(!!$('.map-board svg.map-view')).toBe(true);
    expect($('.map-credit').textContent).toBe('Mapa de prueba');
    expect($$('.map-feature.is-live').map(f => f.id).join()).toBe('prov-a1,prov-a2,prov-b1');
    expect($('#rio-x').classList.contains('is-live')).toBe(false);
    expect($('svg').dataset.showLines).toBe('false');
    expect($('#prov-a1').getAttribute('aria-label')).toBe('A1');
  });

  it('acertar a la primera ilumina la región, bloquea el mapa y cuenta el acierto', () => {
    const engine = start([round(), round()]);
    tap('prov-a2');
    expect(engine.firstTryCorrect).toBe(1);
    expect($('#prov-a2').classList.contains('is-correct')).toBe(true);
    expect(!!$('.feedback--ok')).toBe(true);
    expect($$('.map-feature.is-live').length).toBe(0);
  });

  it('un fallo dice qué se ha tocado y deja reintentar; el segundo ilumina la correcta', () => {
    const engine = start([round()]);
    tap('prov-b1');
    expect($('.feedback--hint').textContent).toContain('Eso es la provincia de B1');
    expect($('#prov-b1').classList.contains('is-wrong')).toBe(true);
    expect($('#prov-b1').classList.contains('is-live')).toBe(false);
    tap('prov-b1');   // ya fallada: no cuenta otra vez
    expect(engine.attemptsThisRound).toBe(1);
    tap('prov-a1');
    expect(engine.firstTryCorrect).toBe(0);
    expect($('#prov-a2').classList.contains('is-correct')).toBe(true);
    expect(!!$('.feedback--reveal')).toBe(true);
  });

  it('con match "group" vale cualquier provincia de la comunidad y el fallo marca la comunidad entera', () => {
    const engine = start([round({ target: 'ccaa-b', match: 'group' }), round({ target: 'ccaa-a', match: 'group' })]);
    tap('prov-a1');
    expect($('.feedback--hint').textContent).toContain('Eso es la comunidad A');
    expect($('#prov-a2').classList.contains('is-wrong')).toBe(true);
    tap('prov-b1');
    expect(engine.attemptsThisRound).toBe(1);
    $('#next-round').click();
    tap('prov-a2');
    expect($('#prov-a1').classList.contains('is-correct')).toBe(true);
    expect($('#prov-a2').classList.contains('is-correct')).toBe(true);
    expect(engine.firstTryCorrect).toBe(1);
  });

  it('con focus solo se tocan las regiones de ese grupo; el resto queda apagado', () => {
    start([round({ focus: 'ccaa-a' })]);
    expect($$('.map-feature.is-live').map(f => f.id).join()).toBe('prov-a1,prov-a2');
    expect($('#prov-b1').classList.contains('is-off')).toBe(true);
  });

  it('en rondas de ríos se ven las líneas y se tocan los trazos', () => {
    const engine = start([round({ target: 'rio-x', live: ['rio'], view: { lines: true } })]);
    expect($('svg').dataset.showLines).toBe('true');
    expect($$('.map-feature.is-live').map(f => f.id).join()).toBe('rio-y,rio-x');
    tap('rio-x');
    expect(engine.firstTryCorrect).toBe(1);
  });

  it('la pista concuerda en número con lo tocado («Eso son los montes Y»)', () => {
    start([round({ target: 'rio-x', live: ['rio'], view: { lines: true } })]);
    tap('rio-y');
    expect($('.feedback--hint').textContent).toContain('Eso son los montes Y.');
  });

  it('Enter sobre una región la elige (teclado)', () => {
    const engine = start([round()]);
    $('#prov-a2').dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    expect(engine.firstTryCorrect).toBe(1);
  });

  it('los botones de zoom cambian el viewBox sin salirse del mapa ni pasar del zoom máximo', () => {
    start([round()]);
    const vb = () => $('svg').getAttribute('viewBox').split(' ').map(Number);
    expect($('[data-zoom="out"]').disabled).toBe(true);
    $('[data-zoom="in"]').click();
    const [x, y, w, h] = vb();
    expect(w).toBeLessThan(200);
    expect(Math.abs(w / h - 2)).toBeLessThan(0.01);
    expect(x >= 0 && y >= 0 && x + w <= 200.01 && y + h <= 100.01).toBe(true);
    expect($('.map-board').classList.contains('is-zoomed')).toBe(true);
    for (let i = 0; i < 10; i++) $('[data-zoom="in"]').click();
    expect(vb()[2]).toBeGreaterThanOrEqual(200 / MapEngine.MAX_ZOOM - 0.01);
    expect($('[data-zoom="in"]').disabled).toBe(true);
    $('[data-zoom="reset"]').click();
    expect(vb().join(' ')).toBe('0 0 200 100');
    expect($('.map-board').classList.contains('is-zoomed')).toBe(false);
  });
});

describe('generateMapRounds', () => {
  const data = {
    regions: [
      ...['a1', 'a2', 'a3', 'a4', 'a5'].map(id => ({ id: `prov-${id}`, name: id, label: `la provincia de ${id}`, type: 'provincia', parent: 'ccaa-a', courses: ['p4'], explanation: 'e' })),
      ...['b1', 'b2', 'b3'].map(id => ({ id: `prov-${id}`, name: id, label: `la provincia de ${id}`, type: 'provincia', parent: 'ccaa-b', courses: ['p4'], explanation: 'e' })),
      { id: 'ccaa-a', name: 'A', label: 'A', type: 'comunidad', courses: ['p3'], explanation: 'e' },
      { id: 'ccaa-b', name: 'B', label: 'B', type: 'comunidad', courses: ['p3'], explanation: 'e' },
      { id: 'rio-x', name: 'X', label: 'el río X', type: 'rio', courses: ['p6'], explanation: 'e' }
    ],
    config: { map: {
      types: { comunidad: { kind: 'provincia', match: 'group', prompt: '¿Dónde está {label}?' }, provincia: { kind: 'provincia', match: 'id', prompt: 'Toca {label}' }, rio: { kind: 'rio', match: 'id', prompt: '¿Por dónde pasa {label}?' } },
      byCourse: { p3: { types: ['comunidad'], tones: 'group' }, p4: { types: ['provincia'], focus: 'parent', perGroup: 3 }, p6: { types: ['rio'], lines: true } }
    } }
  };

  it('rellena el enunciado y usa el tipo para saber qué se toca', () => {
    const rounds = generateMapRounds(data, 2, 'p3');
    expect(rounds.length).toBe(2);
    expect(rounds.every(r => r.match === 'group' && r.live.join() === 'provincia' && /^¿Dónde está [AB]\?$/.test(r.prompt))).toBe(true);
    expect(new Set(rounds.map(r => r.target)).size).toBe(2);
  });

  it('con focus agrupa las rondas por comunidad y no pasa de perGroup', () => {
    for (let k = 0; k < 20; k++) {
      const rounds = generateMapRounds(data, 6, 'p4');
      expect(rounds.every(r => r.focus === data.regions.find(x => x.id === r.target).parent)).toBe(true);
      const focuses = rounds.map(r => r.focus);
      expect(focuses.filter((f, i) => i && f !== focuses[i - 1]).length).toBe(1);   // un solo cambio de comunidad
      expect(focuses.filter(f => f === 'ccaa-a').length).toBe(3);
      expect(new Set(rounds.map(r => r.target)).size).toBe(6);
    }
  });

  it('los verbos de la plantilla concuerdan con plural', () => {
    expect(fillMapText('¿Dónde {está} {label}?', { name: 'Pirineos', label: 'los Pirineos', plural: true })).toBe('¿Dónde están los Pirineos?');
    expect(fillMapText('¿Dónde {está} {label}?', { name: 'Ebro', label: 'el río Ebro' })).toBe('¿Dónde está el río Ebro?');
    expect(fillMapText('Eso {es} {label}. {pasa}', { name: 'B', label: 'las Islas B', plural: true })).toBe('Eso son las Islas B. pasan');
  });

  it('solo usa las regiones del curso y avisa si no hay bastantes', () => {
    expect(generateMapRounds(data, 1, 'p6')[0].target).toBe('rio-x');
    expect(generateMapRounds(data, 1, 'p6')[0].view.lines).toBe(true);
    expect(() => generateMapRounds(data, 2, 'p6')).toThrow();
    expect(() => generateMapRounds(data, 1, 'p1')).toThrow();
  });
});
