/**
 * Tests del juego ¿Qué hora es?
 */

describe('¿Qué hora es?', () => {
  const data = readGameData('reloj');
  const cfg = data.config.clock;

  it('carga sus rondas desde un JSON (dataSource) y no lleva rondas propias', () => {
    expect(RelojGame.dataSource).toBe('reloj');
    expect(RelojGame.rounds.length).toBe(0);
    expect(RelojGame.roundCount).toBeGreaterThanOrEqual(5);
  });

  it('tiene ID, título, motor quiz, cursos 1º-3º y área de Matemáticas', () => {
    expect(RelojGame.id).toBe('reloj');
    expect(RelojGame.title).toBe('¿Qué hora es?');
    expect(RelojGame.mode).toBe('quiz');
    expect(RelojGame.courses.join()).toBe('p1,p2,p3');
    expect(RelojGame.area).toBe('mat');
  });

  it('tiene ficha curricular con enlace oficial', () => {
    expect(RelojGame.curriculum.competencias.length).toBeGreaterThan(0);
    expect(RelojGame.curriculum.criterios.length).toBeGreaterThan(0);
    expect(RelojGame.curriculum.saberes.length).toBeGreaterThan(0);
    expect(RelojGame.curriculum.source).toContain('educagob');
  });

  it('el texto de la hora es correcto en los casos típicos', () => {
    expect(clockText(cfg, 3, 0)).toBe('Las 3 en punto');
    expect(clockText(cfg, 1, 0)).toBe('La una en punto');
    expect(clockText(cfg, 12, 30)).toBe('Las 12 y media');
    expect(clockText(cfg, 7, 15)).toBe('Las 7 y cuarto');
    expect(clockText(cfg, 7, 45)).toBe('Las 8 menos cuarto');
    expect(clockText(cfg, 12, 45)).toBe('La una menos cuarto');
    expect(clockText(cfg, 4, 5)).toBe('Las 4 y cinco');
    expect(clockText(cfg, 4, 20)).toBe('Las 4 y veinte');
    expect(clockText(cfg, 4, 35)).toBe('Las 5 menos veinticinco');
    expect(clockText(cfg, 4, 50)).toBe('Las 5 menos diez');
  });

  it('el reloj dibuja las agujas en el ángulo correcto', () => {
    const doc = new DOMParser().parseFromString(clockHTML(3, 0), 'text/html');
    const lines = Array.from(doc.querySelectorAll('line')).slice(-2);
    const [hour, minute] = lines.map(l => [Number(l.getAttribute('x2')), Number(l.getAttribute('y2'))]);
    expect(Math.round(hour[0] - 50) > 15 && Math.abs(hour[1] - 50) < 1).toBe(true); // a las 3 señala a la derecha
    expect(Math.abs(minute[0] - 50) < 1 && minute[1] < 30).toBe(true); // minutos en 0 señala arriba
  });

  it('el token {clock:h:m} se resuelve en un SVG que no revela la hora', () => {
    const html = resolveTokens('{clock:4:20}');
    expect(html).toContain('class="clock-svg"');
    expect(html.includes('4:20')).toBe(false);
    expect(html.includes('{clock')).toBe(false);
  });

  it('cada curso genera rondas con una sola correcta, opciones distintas y los minutos permitidos', () => {
    RelojGame.courses.forEach(course => {
      const level = cfg.byCourse[course];
      for (let i = 0; i < 80; i++) {
        const [round] = generateClockRounds(data, 1, course);
        expect(round.options.length).toBe(level.options);
        expect(round.options.filter(o => o.correct).length).toBe(1);
        expect(new Set(round.options.map(o => o.label)).size).toBe(level.options);
        expect(round.visual).toContain('clock-svg');
        const correct = round.options.find(o => o.correct).label;
        expect(round.explanation.toLowerCase()).toContain(correct.toLowerCase());
        if (course === 'p1') expect(/en punto|y media/.test(correct)).toBe(true);
        if (course === 'p2') expect(/en punto|y media|y cuarto|menos cuarto/.test(correct)).toBe(true);
      }
    });
  });

  it('en una partida no se repite la misma hora', () => {
    for (let i = 0; i < 20; i++) {
      const rounds = generateClockRounds(data, 6, 'p1');
      const times = rounds.map(r => r.options.find(o => o.correct).label);
      expect(new Set(times).size).toBe(6);
    }
  });
});
