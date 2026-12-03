/**
 * Tests del juego El semáforo de los alimentos
 */

describe('El semáforo de los alimentos', () => {
  it('carga sus rondas desde un JSON (dataSource) y no lleva rondas propias', () => {
    expect(ComidaSanaGame.dataSource).toBe('comida-sana');
    expect(ComidaSanaGame.rounds.length).toBe(0);
    expect(ComidaSanaGame.roundCount).toBeGreaterThanOrEqual(5);
  });

  it('tiene ID, título y subtítulo', () => {
    expect(ComidaSanaGame.id).toBe('comida-sana');
    expect(ComidaSanaGame.title).toBe('El semáforo de los alimentos');
    expect(ComidaSanaGame.subtitle).toBeDefined();
  });

  it('usa el motor sort', () => {
    expect(ComidaSanaGame.mode).toBe('sort');
    expect(typeof ENGINES.sort).toBe('function');
  });

  it('cubre de Infantil 5 años a 4º de Primaria', () => {
    ['inf5', 'p1', 'p2', 'p3', 'p4'].forEach(c => expect(ComidaSanaGame.courses).toContain(c));
  });

  it('tiene área de Conocimiento del Medio', () => {
    expect(ComidaSanaGame.area).toBe('med');
  });

  it('tiene ficha curricular con enlace oficial', () => {
    expect(ComidaSanaGame.curriculum.competencias.length).toBeGreaterThan(0);
    expect(ComidaSanaGame.curriculum.criterios.length).toBeGreaterThan(0);
    expect(ComidaSanaGame.curriculum.saberes.length).toBeGreaterThan(0);
    expect(ComidaSanaGame.curriculum.source).toContain('educagob');
  });

  it('los datos definen tres cestas y cada ronda apunta a una existente', () => {
    const data = readGameData('comida-sana');
    const bins = data.bins.map(b => b.id);
    expect(bins.join()).toBe('diario,aveces,ocasional');
    data.rounds.forEach(r => expect(bins).toContain(r.bin));
  });

  it('el motor usa los textos de config.sort en vez de los de reciclaje', () => {
    const data = readGameData('comida-sana');
    const game = { ...ComidaSanaGame, data, bins: resolveTokens(data.bins), rounds: resolveTokens(data.rounds.slice(0, 2)) };
    document.getElementById('game-app').innerHTML = '';
    const engine = new SortEngine(game, COURSE_BY_ID.p3);
    engine.start();
    document.getElementById('start-game').click();
    expect(document.querySelector('#game-prompt').textContent).toBe(data.config.sort.prompt);
    expect(document.querySelector('[data-bin="diario"]').getAttribute('aria-label')).toBe('Cesta: Todos los días');
    expect(document.body.textContent.includes('residuo')).toBe(false);
  });
});
