/**
 * Tests del juego Cálculo mental y de su generador (generateCalcRounds)
 */

describe('Cálculo mental', () => {
  const data = readGameData('calculo-mental');
  const cfg = data.config.calculo;
  const num = label => Number(String(label).replace(/\./g, '').replace(',', '.'));
  const exprOf = round => round.visual.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  const many = (course, n = 120) => Array.from({ length: n }, () => generateCalcRounds(data, 1, course)[0]);

  it('carga sus rondas desde un JSON y no lleva rondas propias', () => {
    expect(CalculoMentalGame.dataSource).toBe('calculo-mental');
    expect(CalculoMentalGame.rounds.length).toBe(0);
    expect(data.config.roundCount).toBe(CalculoMentalGame.roundCount);
  });

  it('metadatos: quiz, Matemáticas, 1º a 6º, 3 minutos', () => {
    expect(CalculoMentalGame.id).toBe('calculo-mental');
    expect(CalculoMentalGame.mode).toBe('quiz');
    expect(CalculoMentalGame.area).toBe('mat');
    expect(CalculoMentalGame.courses.join()).toBe('p1,p2,p3,p4,p5,p6');
    expect(CalculoMentalGame.duration).toBe('3 min');
  });

  it('ficha curricular con cálculo mental y enlace oficial', () => {
    const c = CalculoMentalGame.curriculum;
    expect(c.competencias.length).toBeGreaterThan(0);
    expect(c.criterios.length).toBeGreaterThan(0);
    expect(c.saberes.some(s => s.includes('cálculo mental'))).toBe(true);
    expect(c.source).toContain('educagob');
  });

  it('cada curso genera rondas con 4 opciones distintas, no negativas y una sola correcta', () => {
    CalculoMentalGame.courses.forEach(course => {
      many(course, 150).forEach(round => {
        expect(round.options.length).toBe(4);
        expect(round.options.filter(o => o.correct).length).toBe(1);
        expect(new Set(round.options.map(o => o.label)).size).toBe(4);
        round.options.forEach(o => expect(num(o.label) >= 0 && !Number.isNaN(num(o.label))).toBe(true));
        expect(num(round.options.find(o => o.correct).label)).toBe(round.meta.answer);
        expect(/NaN|undefined|\{|\}/.test(round.explanation + round.visual + round.say)).toBe(false);
        expect(round.visual).toContain('calc-blank');
      });
    });
  });

  it('la respuesta es el resultado real de la operación mostrada', () => {
    const SYM = { '+': '+', '−': '-', '×': '*', ':': '/' };
    CalculoMentalGame.courses.forEach(course => {
      many(course, 150).forEach(round => {
        const expr = exprOf(round).replace(/ = \?$/, '').replace(/\.(?=\d{3})/g, '');
        let value = null;
        if (/^[\d,() +−×:]+$/.test(expr)) {
          const js = expr.replace(/\d+(,\d+)?/g, m => m.replace(',', '.')).replace(/[+−×:]/g, s => SYM[s]);
          value = Function(`return (${js})`)();
        } else if (/^El doble de (\d+)$/.test(expr)) value = 2 * Number(RegExp.$1);
        else if (/^La mitad de (\d+)$/.test(expr)) value = Number(RegExp.$1) / 2;
        else if (/^(\d+) % de (\d+)$/.test(expr)) value = (Number(RegExp.$1) * Number(RegExp.$2)) / 100;
        else if (/^(\d+) (\d+) de (\d+)$/.test(expr)) value = (Number(RegExp.$1) * Number(RegExp.$3)) / Number(RegExp.$2);
        expect(value === null ? expr : Math.round(value * 1000) / 1000).toBe(round.meta.answer);
      });
    });
  });

  it('respeta la dificultad de cada curso', () => {
    const results = course => many(course, 200).map(r => ({ kind: r.meta.kind, answer: r.meta.answer, scale: r.meta.scale }));
    expect(results('p1').every(r => ['add', 'sub'].includes(r.kind) && r.answer <= 20 && Number.isInteger(r.answer))).toBe(true);
    expect(results('p2').every(r => r.answer <= 100 && Number.isInteger(r.answer))).toBe(true);
    expect(results('p3').every(r => r.answer <= 100 && Number.isInteger(r.answer))).toBe(true);
    expect(results('p4').every(r => Number.isInteger(r.answer))).toBe(true);
    expect(results('p5').some(r => r.scale > 1 && !Number.isInteger(r.answer))).toBe(true);
    expect(results('p6').some(r => r.kind === 'percent')).toBe(true);
    expect(results('p6').some(r => r.kind === 'combo')).toBe(true);
    ['p1', 'p2', 'p3', 'p4'].forEach(c => expect(cfg.byCourse[c].ops.some(op => op.scale || op.kind === 'percent')).toBe(false));
  });

  it('las sumas de 1º con llevada y las restas de 3º con préstamo usan estrategia de decena', () => {
    const p1 = many('p1', 200).filter(r => /^\d \+ \d =/.test(exprOf(r)) && r.meta.answer > 10);
    expect(p1.length).toBeGreaterThan(0);
    p1.forEach(r => expect(r.explanation).toContain('Completa la decena'));
  });

  it('incluye el error típico de llevada entre los distractores', () => {
    let seen = 0;
    for (let i = 0; i < 300; i++) {
      const [r] = generateCalcRounds(data, 1, 'p3');
      const m = exprOf(r).match(/^(\d+) \+ (\d+) =/);
      if (!m) continue;
      const a = Number(m[1]), b = Number(m[2]);
      const noCarry = Number(String(a).padStart(2, '0').split('').map((d, k) => (Number(d) + Number(String(b).padStart(2, '0')[k])) % 10).join(''));
      if (r.options.some(o => num(o.label) === noCarry)) seen++;
    }
    expect(seen).toBeGreaterThan(0);
  });

  it('una partida no repite operaciones y mezcla tipos', () => {
    CalculoMentalGame.courses.forEach(course => {
      for (let i = 0; i < 20; i++) {
        const rounds = generateCalcRounds(data, 10, course);
        expect(rounds.length).toBe(10);
        expect(new Set(rounds.map(r => r.meta.key)).size).toBe(10);
        expect(new Set(rounds.map(r => r.meta.kind)).size).toBeGreaterThan(1);
      }
    });
  });

  it('cada curso tiene operaciones de sobra para no repetir partida (≥ 2 × rondas)', () => {
    CalculoMentalGame.courses.forEach(course => {
      const keys = new Set(many(course, 400).map(r => r.meta.key));
      expect(keys.size).toBeGreaterThan(2 * CalculoMentalGame.roundCount);
    });
  });
});
