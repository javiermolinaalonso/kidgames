/**
 * Tests del juego ¿Qué hace este programa?
 * Incluye un intérprete mínimo del pseudocódigo para comprobar cada respuesta del JSON.
 */

/** Intérprete mínimo del pseudocódigo de «¿Qué hace este programa?». Devuelve { out, history, conds } */
function pseudoRun(lines) {
  const prog = lines.map(line => {
    const spaces = line.match(/^ */)[0].length;
    if (spaces % 4) throw new Error(`sangría no múltiplo de 4: «${line}»`);
    return { indent: spaces / 4, text: line.trim() };
  });
  const vars = {}, out = [], history = {}, conds = [];
  let steps = 0;
  const expr = source => {
    const js = source.replace(/×/g, '*').replace(/[\p{L}_][\p{L}\d_]*/gu, name => {
      if (!(name in vars)) throw new Error(`variable sin valor: ${name}`);
      return `(${vars[name]})`;
    });
    if (!/^[\d\s+\-*()]+$/.test(js)) throw new Error(`expresión no válida: «${source}»`);
    return Function(`return ${js}`)();
  };
  const cond = source => {
    const m = source.match(/^(.+?)\s*(≥|≤|≠|=|<|>)\s*(.+)$/);
    if (!m) throw new Error(`condición no válida: «${source}»`);
    const a = expr(m[1]), b = expr(m[3]);
    const value = { '≥': a >= b, '≤': a <= b, '≠': a !== b, '=': a === b, '<': a < b, '>': a > b }[m[2]];
    conds.push({ text: source, a, b, op: m[2], value });
    return value;
  };
  const blockEnd = (from, indent) => { let i = from; while (i < prog.length && prog[i].indent > indent) i++; return i; };
  const exec = (from, to) => {
    let i = from;
    while (i < to) {
      if (++steps > 2000) throw new Error('demasiados pasos');
      const { indent, text } = prog[i];
      const end = blockEnd(i + 1, indent);
      let m;
      if ((m = text.match(/^repetir (.+) veces$/))) {
        const n = expr(m[1]);
        for (let k = 0; k < n; k++) exec(i + 1, end);
        i = end;
      } else if ((m = text.match(/^si (.+) entonces$/))) {
        const hasElse = end < to && prog[end].indent === indent && prog[end].text === 'si no';
        const elseEnd = hasElse ? blockEnd(end + 1, indent) : end;
        if (cond(m[1])) exec(i + 1, end); else if (hasElse) exec(end + 1, elseEnd);
        i = elseEnd;
      } else if (text === 'si no') {
        throw new Error('«si no» sin «si»');
      } else if ((m = text.match(/^mostrar (.+)$/))) {
        out.push(expr(m[1])); i++;
      } else if ((m = text.match(/^([\p{L}_][\p{L}\d_]*) ← (.+)$/u))) {
        vars[m[1]] = expr(m[2]);
        (history[m[1]] = history[m[1]] || []).push(vars[m[1]]);
        i++;
      } else throw new Error(`instrucción desconocida: «${text}»`);
      if (end > i) throw new Error(`sangría inesperada tras «${text}»`);
    }
  };
  exec(0, prog.length);
  return { out: out.join(', '), history, conds, vars };
}

describe('¿Qué hace este programa?', () => {
  const data = readGameData('que-hace-el-programa');
  const rounds = data.rounds;
  const forCourse = c => rounds.filter(r => r.courses.includes(c));

  it('metadatos: motor quiz, área Programación, 5º y 6º, sin rondas propias', () => {
    const g = QueHaceElProgramaGame;
    expect(g.mode).toBe('quiz');
    expect(g.area).toBe('prog');
    expect(g.courses.join()).toBe('p5,p6');
    expect(g.level).toBe(2);
    expect(g.duration).toBe('4 min');
    expect(g.dataSource).toBe('que-hace-el-programa');
    expect(g.rounds.length).toBe(0);
    expect(data.config.roundCount).toBe(g.roundCount);
  });

  it('ficha curricular del tercer ciclo: pensamiento computacional', () => {
    const c = QueHaceElProgramaGame.curriculum;
    expect(c.competencias.some(k => k.code === 'CE4')).toBe(true);
    expect(c.criterios.some(t => t.startsWith('4.1.'))).toBe(true);
    expect(c.saberes.some(t => t.includes('Pensamiento computacional') && t.includes('condicionales'))).toBe(true);
    expect(c.source).toContain('educagob');
    expect(c.source).toContain('tercer-ciclo');
  });

  it('reparto: ≥ 60 programas, ≥ 25 por curso, ≥ 10 de depuración en 6º', () => {
    expect(rounds.length >= 60).toBe(true);
    expect(forCourse('p5').length >= 25).toBe(true);
    expect(forCourse('p6').length >= 25).toBe(true);
    expect(forCourse('p6').filter(r => r.kind === 'debug').length >= 10).toBe(true);
    expect(forCourse('p5').every(r => r.kind === 'trace')).toBe(true);
  });

  it('programas de 3 a 6 líneas; 5º sin «si no» ni bucles anidados', () => {
    rounds.forEach(r => {
      expect(r.code.length >= 3 && r.code.length <= 6).toBe(true);
      expect(['trace', 'debug'].includes(r.kind)).toBe(true);
    });
    forCourse('p5').forEach(r => {
      expect(r.code.some(l => l.trim() === 'si no')).toBe(false);
      expect(r.code.some(l => /^ {4,}repetir /.test(l))).toBe(false);
    });
  });

  it('cada programa de traza muestra la respuesta marcada y ningún distractor', () => {
    rounds.filter(r => r.kind === 'trace').forEach(r => {
      const result = pseudoRun(r.code).out;
      const correct = r.options.filter(o => o.correct);
      expect(correct.length).toBe(1);
      expect(correct[0].label).toBe(result);
      r.options.filter(o => !o.correct).forEach(o => expect(o.label === result).toBe(false));
      expect(r.explanation).toContain(result);
    });
  });

  it('depuración: el programa no cumple su objetivo y corrigiendo solo la línea marcada sí', () => {
    rounds.filter(r => r.kind === 'debug').forEach(r => {
      const line = Number(r.options.find(o => o.correct).label.replace('Línea ', ''));
      expect(r.keepOrder).toBe(true);
      expect(r.options.every(o => /^Línea [1-6]$/.test(o.label) && Number(o.label.slice(6)) <= r.code.length)).toBe(true);
      expect(pseudoRun(r.code).out === r.expect).toBe(false);
      const fixed = r.code.map((l, i) => (i === line - 1 ? r.fix : l));
      expect(pseudoRun(fixed).out).toBe(r.expect);
      expect(r.prompt).toContain(r.expect.split(', ').pop());
    });
  });

  it('números pequeños: ningún valor pasa de 50 ni es negativo', () => {
    rounds.forEach(r => {
      Object.values(pseudoRun(r.code).history).forEach(values => values.forEach(v => expect(v >= 0 && v <= 50).toBe(true)));
    });
  });

  it('el intérprete respeta bucles, bucles anidados, condiciones y «si no»', () => {
    expect(pseudoRun(['puntos ← 2', 'repetir 3 veces', '    puntos ← puntos + 4', 'mostrar puntos']).out).toBe('14');
    expect(pseudoRun(['n ← 3', 'si n > 5 entonces', '    n ← 1', 'si no', '    n ← 2', 'mostrar n']).out).toBe('2');
    expect(pseudoRun(['k ← 0', 'repetir 2 veces', '    repetir 3 veces', '        k ← k + 1', '    mostrar k']).out).toBe('3, 6');
  });

  it('el enunciado pinta el programa numerado, con sangría y tipo de bloque', () => {
    document.getElementById('game-app').innerHTML = '';
    const round = rounds.find(r => r.code.some(l => l.trim() === 'si no'));
    const engine = new QuizEngine({ ...QueHaceElProgramaGame, rounds: [round] }, COURSE_BY_ID.p6);
    engine.start();
    document.getElementById('start-game').click();
    const lines = Array.from(document.querySelectorAll('.code-block .code-line'));
    expect(lines.length).toBe(round.code.length);
    expect(lines.some(li => li.classList.contains('code-line--cond'))).toBe(true);
    expect(lines.some(li => li.classList.contains('code-indent-1'))).toBe(true);
    expect(document.querySelectorAll('[data-option]').length).toBe(round.options.length);
  });
});
