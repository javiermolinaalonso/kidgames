#!/usr/bin/env node
// Uso: node tests/validate-data.js [gameId ...]   (sin argumentos: todos los juegos)
const fs = require('fs'), vm = require('vm'), path = require('path');
const ROOT = path.join(__dirname, '..');
const MIN_POOL = 50;
const ACCENT = ['Aguda', 'Llana', 'Esdrújula'];
const SHAPES = ['circle', 'square', 'triangle', 'star'];

const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const courseCtx = {}; vm.createContext(courseCtx);
vm.runInContext(read('js/data/courses.js') + ';this.C = typeof COURSES !== "undefined" ? COURSES : null', courseCtx);
const COURSE_IDS = courseCtx.C.map(c => c.id);

const games = {};
for (const f of fs.readdirSync(path.join(ROOT, 'js/games')).filter(f => f.endsWith('.game.js'))) {
  vm.runInNewContext(read('js/games/' + f), { GameRegistry: { add: g => { games[g.id] = g; } } });
}
const dataIds = fs.readdirSync(path.join(ROOT, 'data/games')).map(f => f.replace('.json', ''));
const wanted = process.argv.slice(2);
const targets = (wanted.length ? wanted : Object.values(games).map(g => g.dataSource || g.id)).filter(id => dataIds.includes(id) || wanted.length);

let totalErrors = 0;
for (const dataId of targets) {
  const errors = [], info = [];
  const err = m => errors.push(m);
  const game = Object.values(games).find(g => (g.dataSource || g.id) === dataId);
  const file = `data/games/${dataId}.json`;
  let d;
  try { d = JSON.parse(read(file)); } catch (e) { console.log(`✗ ${dataId}: JSON inválido (${e.message})`); totalErrors++; continue; }
  if (!game) { console.log(`✗ ${dataId}: ningún juego usa este dataSource`); totalErrors++; continue; }
  if (d.id !== dataId) err(`id "${d.id}" != "${dataId}"`);
  const raw = JSON.stringify(d);
  if (/\p{Extended_Pictographic}/u.test(raw)) err('contiene emojis Unicode: usa tokens {img:cat/id}');
  for (const m of raw.matchAll(/\{img:([^}:]+)\}/g)) if (!fs.existsSync(path.join(ROOT, 'data/resources', m[1] + '.png'))) err(`imagen inexistente: ${m[1]}`);
  for (const m of raw.matchAll(/\{shape:([^:}]+):/g)) if (!SHAPES.includes(m[1])) err(`forma inválida: ${m[1]}`);
  // Estándar (docs/ESTANDAR.md): los datos no llevan estilos, scripts ni etiquetas de imagen en bruto
  if (/\sstyle=|<script|<img|\son[a-z]+=/i.test(raw)) err('estándar: HTML no permitido en datos (style=, <script>, <img>, on...=)');
  if (game.dataSource && game.rounds && game.rounds.length) err('estándar: el .game.js no debe contener rondas (viven en el JSON)');
  const roundCount = (d.config && d.config.roundCount) || 6;
  if (game.mode === 'match' && d.config && d.config.match && d.config.match.kind === 'pairs') {
    const m = d.config.match;
    const modes = Object.keys(m.modes || {});
    if (!modes.length) err('config.match.modes vacío');
    const ids = new Set();
    (d.pairs || []).forEach((p, i) => {
      if (!p.id || !p.item || !p.target) err(`pairs #${i} sin id/item/target`);
      if (ids.has(p.id)) err(`pairs: id duplicado ${p.id}`); ids.add(p.id);
      if (!modes.includes(p.mode)) err(`pairs ${p.id}: modo desconocido ${p.mode}`);
      (p.courses || []).forEach(c => { if (!game.courses.includes(c)) err(`pairs ${p.id}: curso ${c} no pertenece al juego`); });
    });
    if ((d.pairs || []).length < MIN_POOL) err(`solo ${(d.pairs || []).length} pares (mínimo ${MIN_POOL})`);
    for (const c of game.courses) {
      const lvl = (m.byCourse && m.byCourse[c]) || m.default;
      if (!lvl) { err(`sin nivel para ${c}`); continue; }
      if (lvl.targets < lvl.items) err(`${c}: targets < items`);
      for (const mode of lvl.modes || []) {
        if (!modes.includes(mode)) { err(`${c}: modo desconocido ${mode}`); continue; }
        const av = (d.pairs || []).filter(p => p.mode === mode && (!p.courses || p.courses.includes(c)));
        const distinct = new Set(av.map(p => p.target)).size;
        if (distinct < lvl.targets) err(`${c}/${mode}: solo ${distinct} destinos distintos (necesita ${lvl.targets})`);
        if (av.length < lvl.items * 2) err(`${c}/${mode}: pocos pares (${av.length}, mínimo ${lvl.items * 2})`);
        info.push(`${c}/${mode}:${av.length}`);
      }
    }
    if (errors.length) { totalErrors += errors.length; console.log(`✗ ${dataId} [${info.join(' ')}]`); errors.slice(0, 12).forEach(e => console.log('    - ' + e)); }
    else console.log(`✓ ${dataId} [pares:${d.pairs.length} ${info.join(' ')}]`);
    continue;
  }
  if (game.mode === 'match' && d.config && d.config.match && d.config.match.kind === 'emotions') {
    const m = d.config.match;
    const emotions = d.emotions || [];
    const emotionIds = new Set(emotions.map(e => e.id));
    if (!m.prompt) err('config.match sin prompt');
    emotions.forEach((e, i) => {
      if (!e.id || !e.label || !e.img) err(`emotions #${i} sin id/label/img`);
      (e.courses || []).forEach(c => { if (!game.courses.includes(c)) err(`emoción ${e.id}: curso ${c} no pertenece al juego`); });
    });
    const ids = new Set();
    (d.entities || []).forEach((s, i) => {
      if (!s.id || !s.label || !s.img || !s.emotion) err(`entities #${i} sin id/label/img/emotion`);
      if (ids.has(s.id)) err(`entities: id duplicado ${s.id}`); ids.add(s.id);
      if (!emotionIds.has(s.emotion)) err(`entities ${s.id}: emoción desconocida ${s.emotion}`);
      (s.also || []).forEach(a => { if (!emotionIds.has(a) || a === s.emotion) err(`entities ${s.id}: also inválido ${a}`); });
      (s.courses || []).forEach(c => { if (!game.courses.includes(c)) err(`entities ${s.id}: curso ${c} no pertenece al juego`); });
    });
    if ((d.entities || []).length < MIN_POOL) err(`solo ${(d.entities || []).length} situaciones (mínimo ${MIN_POOL})`);
    const mr = m.roundCount || roundCount;
    for (const c of game.courses) {
      const lvl = (m.byCourse && m.byCourse[c]) || m.default;
      if (!lvl) { err(`sin nivel para ${c}`); continue; }
      const em = emotions.filter(e => !e.courses || e.courses.includes(c));
      const av = (d.entities || []).filter(s => (!s.courses || s.courses.includes(c)) && em.some(e => e.id === s.emotion));
      const withItems = new Set(av.map(s => s.emotion)).size;
      if (lvl.targets < lvl.items) err(`${c}: targets < items`);
      if (lvl.targets > em.length) err(`${c}: ${lvl.targets} destinos pero solo ${em.length} emociones`);
      if (lvl.items > withItems) err(`${c}: ${lvl.items} elementos pero solo ${withItems} emociones con situaciones`);
      if (av.length < mr * 2) err(`${c}: pocas situaciones (${av.length}, mínimo ${mr * 2})`);
      info.push(`${c}:${av.length}(${lvl.items}→${lvl.targets})`);
    }
    if (errors.length) { totalErrors += errors.length; console.log(`✗ ${dataId} [${info.join(' ')}]`); errors.slice(0, 12).forEach(e => console.log('    - ' + e)); }
    else console.log(`✓ ${dataId} [situaciones:${d.entities.length} ${info.join(' ')}]`);
    continue;
  }
  if (game.mode === 'quiz' && d.config && d.config.clock) {
    const o = d.config.clock, w = o.words || {};
    for (const k of ['hour', 'hourOne', 'oclock', 'half', 'quarter', 'quarterTo', 'plus', 'minus']) if (!w[k]) err(`config.clock.words.${k} falta`);
    for (const n of ['5', '10', '20', '25']) if (!(w.numbers || {})[n]) err(`config.clock.words.numbers.${n} falta`);
    if (!o.prompt || !o.explain) err('config.clock necesita prompt y explain');
    for (const c of game.courses) {
      const lvl = (o.byCourse && o.byCourse[c]) || o.default;
      if (!lvl) { err(`sin nivel para ${c}`); continue; }
      if (![3, 4].includes(lvl.options)) err(`${c}: options debe ser 3 o 4`);
      if (!Array.isArray(lvl.minutes) || !lvl.minutes.length || lvl.minutes.some(m => !Number.isInteger(m) || m < 0 || m > 55 || m % 5)) err(`${c}: minutes debe ser múltiplos de 5 entre 0 y 55`);
      else if (lvl.minutes.length * 12 < roundCount * 2) err(`${c}: pocas horas posibles (${lvl.minutes.length * 12})`);
      info.push(`${c}:${(lvl.minutes || []).length * 12}horas`);
    }
    if (errors.length) { totalErrors += errors.length; console.log(`✗ ${dataId} [${info.join(' ')}]`); errors.slice(0, 12).forEach(e => console.log('    - ' + e)); }
    else console.log(`✓ ${dataId} [${info.join(' ')}]`);
    continue;
  }
  if (game.mode === 'quiz' && d.config && d.config.oddOneOut) {
    const o = d.config.oddOneOut;
    const cats = d.categories || [];
    const labels = new Set(), ids = new Set();
    let members = 0;
    cats.forEach(c => {
      if (!c.id || !c.label || !c.group) err(`categoría sin id/label/group: ${c.id}`);
      if (ids.has(c.id)) err(`categoría duplicada ${c.id}`); ids.add(c.id);
      (c.courses || []).forEach(x => { if (!game.courses.includes(x)) err(`${c.id}: curso ${x} no pertenece al juego`); });
      if (!Array.isArray(c.members) || c.members.length < 4) err(`${c.id}: mínimo 4 miembros`);
      (c.members || []).forEach(m => {
        members++;
        if (!m.label || !m.img) err(`${c.id}: miembro sin label/img`);
        if (labels.has(m.label)) err(`miembro repetido en el juego: ${m.label}`); labels.add(m.label);
      });
    });
    if (members < MIN_POOL) err(`solo ${members} miembros (mínimo ${MIN_POOL})`);
    if (!Array.isArray(o.prompts) || !o.prompts.length || !o.explain) err('config.oddOneOut necesita prompts[] y explain');
    for (const c of game.courses) {
      const lvl = (o.byCourse && o.byCourse[c]) || o.default;
      if (!lvl) { err(`sin nivel para ${c}`); continue; }
      if (![3, 4].includes(lvl.options)) err(`${c}: options debe ser 3 o 4`);
      if (!['far', 'near', 'mixed'].includes(lvl.distance)) err(`${c}: distance inválido`);
      const av = cats.filter(x => (!x.courses || x.courses.includes(c)) && x.members.length >= lvl.options - 1);
      const groups = {};
      av.forEach(x => { groups[x.group] = (groups[x.group] || 0) + 1; });
      if (av.length < 4) err(`${c}: pocas categorías (${av.length})`);
      if (lvl.distance !== 'far' && !Object.values(groups).some(n => n >= 2)) err(`${c}: distance ${lvl.distance} necesita una familia con ≥ 2 categorías`);
      if (lvl.distance !== 'near' && Object.keys(groups).length < 2) err(`${c}: distance ${lvl.distance} necesita ≥ 2 familias`);
      info.push(`${c}:${av.length}cat`);
    }
    if (errors.length) { totalErrors += errors.length; console.log(`✗ ${dataId} [${info.join(' ')}]`); errors.slice(0, 12).forEach(e => console.log('    - ' + e)); }
    else console.log(`✓ ${dataId} [miembros:${members} ${info.join(' ')}]`);
    continue;
  }
  if (game.mode === 'quiz' && d.config && d.config.sequence) {
    const o = d.config.sequence;
    const KINDS = ['add', 'sub', 'parity', 'multiples', 'mul', 'div', 'growing', 'alt', 'squares', 'cubes', 'triangular', 'fibonacci', 'primes'];
    if (!o.prompts || !o.prompts.next || !o.prompts.middle) err('config.sequence.prompts necesita next y middle');
    if (!o.words || !o.words.blank || !o.words.plus || !o.words.minus) err('config.sequence.words necesita blank, plus y minus');
    for (const k of KINDS) if (!(o.explain || {})[k]) err(`config.sequence.explain.${k} falta`);
    for (const c of game.courses) {
      const lvl = (o.byCourse && o.byCourse[c]) || o.default;
      if (!lvl) { err(`sin nivel para ${c}`); continue; }
      if (!lvl.max || !Array.isArray(lvl.patterns) || lvl.patterns.length < 4) { err(`${c}: necesita max y al menos 4 patrones`); continue; }
      for (const p of lvl.patterns) {
        if (!KINDS.includes(p.kind)) err(`${c}: tipo de serie desconocido ${p.kind}`);
        if ((p.kind === 'primes' || p.kind === 'cubes') && c !== 'p6') err(`${c}: ${p.kind} solo en p6`);
        if (!p.length || p.length < 4 || p.length > 8) err(`${c}/${p.kind}: length debe estar entre 4 y 8`);
      }
      info.push(`${c}:${lvl.patterns.length}pat`);
    }
    if (errors.length) { totalErrors += errors.length; console.log(`✗ ${dataId} [${info.join(' ')}]`); errors.slice(0, 12).forEach(e => console.log('    - ' + e)); }
    else console.log(`✓ ${dataId} [${info.join(' ')}]`);
    continue;
  }
  if (game.mode === 'quiz' && d.config && d.config.calculo) {
    const o = d.config.calculo, w = o.words || {};
    const NEED = { add: ['a', 'b'], sub: ['a', 'b'], double: ['n'], half: ['n'], mul: ['a', 'b'], div: ['divisor', 'quotient'], mul10: ['n', 'by'], div10: ['q', 'by'], fraction: ['fractions', 'n'], percent: ['percents', 'n'], combo: ['forms', 'a', 'b', 'c'] };
    const EXPLAIN = ['add', 'addBridge', 'sub', 'subBridge', 'double', 'half', 'mul', 'mulTens', 'div', 'mul10', 'div10', 'decimal', 'fractionUnit', 'fraction', 'percent', 'combo', 'comboParen'];
    if (!o.prompt || !o.say || !o.say.includes('{expr}')) err('config.calculo necesita prompt y say con {expr}');
    for (const k of ['double', 'half', 'fraction', 'percent']) if (!(o.show || {})[k] || !w[k]) err(`config.calculo.show/words.${k} falta`);
    for (const k of ['plus', 'minus', 'times', 'divide', '(', ')']) if (!w[k]) err(`config.calculo.words.${k} falta`);
    for (const k of EXPLAIN) if (!(o.explain || {})[k]) err(`config.calculo.explain.${k} falta`);
    for (const c of game.courses) {
      const lvl = (o.byCourse && o.byCourse[c]) || o.default;
      if (!lvl) { err(`sin nivel para ${c}`); continue; }
      if (!Array.isArray(lvl.ops) || lvl.ops.length < 4) { err(`${c}: necesita al menos 4 tipos de operación`); continue; }
      for (const p of lvl.ops) {
        if (!NEED[p.kind]) { err(`${c}: tipo de operación desconocido ${p.kind}`); continue; }
        for (const k of NEED[p.kind]) if (!p[k]) err(`${c}/${p.kind}: falta ${k}`);
        if (p.scale && ![10, 100].includes(p.scale)) err(`${c}/${p.kind}: scale debe ser 10 o 100`);
        if (p.scale && !w.units?.[p.scale]) err(`config.calculo.words.units.${p.scale} falta`);
        (p.fractions || []).forEach(([n, dd]) => { if (!w.fractions?.[`${n}/${dd}`]) err(`config.calculo.words.fractions.${n}/${dd} falta`); });
        (p.percents || []).forEach(x => { if (!w.percentParts?.[x]) err(`config.calculo.words.percentParts.${x} falta`); });
        (p.by || []).forEach(x => { if (!w.zeros?.[String(x).length - 1]) err(`config.calculo.words.zeros para ${x} falta`); });
      }
      info.push(`${c}:${lvl.ops.length}ops`);
    }
    if (errors.length) { totalErrors += errors.length; console.log(`✗ ${dataId} [${info.join(' ')}]`); errors.slice(0, 12).forEach(e => console.log('    - ' + e)); }
    else console.log(`✓ ${dataId} [${info.join(' ')}]`);
    continue;
  }
  if (game.mode === 'program') {
    // reglas del motor (js/data/rounds.js): validación de tableros y máximo alcanzable
    const ctx = { Math, console }; vm.createContext(ctx);
    vm.runInContext(read('js/data/rounds.js') + ';this.R = { programValidateBoard, programMaxCoins, PROGRAM_SETS };', ctx);
    const R = ctx.R;
    const o = d.config && d.config.program;
    const t = (o && o.texts) || {};
    if (!o) err('falta config.program');
    for (const k of ['prompt', 'sayAbsolute', 'sayRelative', 'explain', 'facing', 'cell', 'boardLabel', 'add', 'tile', 'program', 'pad', 'counter', 'collected', 'undo', 'clear', 'run', 'skip', 'retry', 'idle', 'empty', 'full', 'running', 'result', 'resultAll', 'detail']) if (!t[k]) err(`config.program.texts.${k} falta`);
    for (const k of ['edge', 'wall', 'repeat', 'limit']) if (!(t.stops || {})[k]) err(`config.program.texts.stops.${k} falta`);
    for (const k of ['up', 'right', 'down', 'left']) if (!(t.dirs || {})[k]) err(`config.program.texts.dirs.${k} falta`);
    for (const k of [...R.PROGRAM_SETS.absolute, ...R.PROGRAM_SETS.relative]) if (!(t.instructions || {})[k]) err(`config.program.texts.instructions.${k} falta`);
    for (const k of ['robot', 'item', 'wall']) if (!/^\{img:[a-z_]+\/[a-z0-9_]+\}$/.test(((o && o.theme) || {})[k] || '')) err(`config.program.theme.${k} debe ser un token {img:cat/id}`);
    const boards = d.boards || [];
    boards.forEach((b, i) => (b.courses || []).forEach(c => { if (!game.courses.includes(c)) err(`boards #${i}: curso ${c} no pertenece al juego`); }));
    for (const c of game.courses) {
      const lvl = o && ((o.byCourse && o.byCourse[c]) || o.default);
      if (!lvl) { err(`sin nivel para ${c}`); continue; }
      if (!R.PROGRAM_SETS[lvl.controls]) err(`${c}: controls debe ser absolute o relative`);
      if (!(lvl.size >= 3 && lvl.size <= 8) || !(lvl.maxMoves >= 1)) err(`${c}: size o maxMoves inválidos`);
      for (const k of ['coins', 'walls']) if (!Array.isArray(lvl[k]) || lvl[k].length !== 2 || lvl[k][0] > lvl[k][1]) err(`${c}: ${k} debe ser [mínimo, máximo]`);
      if (!(lvl.fixed >= 0 && lvl.fixed <= roundCount)) err(`${c}: fixed entre 0 y roundCount`);
      // repetición (bucles) y meta: opcionales, desactivadas por defecto
      const rep = lvl.repeat || o.repeat;
      const repeat = rep && rep.enabled ? rep.max : 1;
      if (rep && rep.enabled && !(Number.isInteger(rep.max) && rep.max >= 2 && rep.max <= 4)) err(`${c}: repeat.max debe ser un entero entre 2 y 4`);
      if (repeat > 1) {
        for (const k of ['tileRepeat', 'timesTitle', 'timesOption', 'removeStep', 'closeTimes']) if (!t[k]) err(`config.program.texts.${k} falta (repetición)`);
        if (lvl.runs && !(lvl.runs.length === 2 && lvl.runs[0] >= 1 && lvl.runs[0] <= lvl.runs[1] && lvl.runs[1] <= repeat)) err(`${c}: runs debe ser [mínimo, máximo] dentro de 1…repeat.max`);
      }
      if (lvl.goal) {
        if (!t.noGoal) err('config.program.texts.noGoal falta (meta)');
        if (!/^\{img:[a-z_]+\/[a-z0-9_]+\}$/.test(((o && o.theme) || {}).goal || '')) err('config.program.theme.goal debe ser un token {img:cat/id}');
      }
      const own = boards.filter(b => !b.courses || b.courses.includes(c));
      if (own.length < 10) err(`${c}: solo ${own.length} tableros fijos (mínimo 10)`);
      let partial = 0;
      own.forEach((b, i) => {
        R.programValidateBoard(b, lvl.controls, repeat).forEach(e => err(`${c} tablero #${i}: ${e}`));
        if (!!lvl.goal !== !!b.goal) err(`${c} tablero #${i}: ${lvl.goal ? 'falta la meta (goal)' : 'tiene meta y el nivel no'}`);
        // con bucles, sin ellos (×1) no se debe poder llegar al máximo dentro del límite
        if (repeat > 1 && b.coins && R.programMaxCoins(b, lvl.controls, 1).max >= R.programMaxCoins(b, lvl.controls, repeat).max) err(`${c} tablero #${i}: se llega al máximo sin bucles`);
        if (b.size !== lvl.size || b.maxMoves !== lvl.maxMoves) err(`${c} tablero #${i}: tamaño o límite distintos de los del curso`);
        if (b.coins && (b.coins.length < lvl.coins[0] || b.coins.length > lvl.coins[1])) err(`${c} tablero #${i}: ${b.coins.length} monedas fuera de [${lvl.coins}]`);
        if (b.walls && (b.walls.length < lvl.walls[0] || b.walls.length > lvl.walls[1])) err(`${c} tablero #${i}: ${b.walls.length} ladrillos fuera de [${lvl.walls}]`);
        if (b.coins && R.programMaxCoins(b, lvl.controls, repeat).max < b.coins.length) partial++;
      });
      if (lvl.partial && !partial) err(`${c}: ningún tablero fijo obliga a elegir camino (partial > 0)`);
      if (!lvl.partial && partial) err(`${c}: hay tableros fijos sin todas las monedas alcanzables y partial es 0`);
      info.push(`${c}:${own.length}tab·${partial}parc`);
    }
    if (errors.length) { totalErrors += errors.length; console.log(`✗ ${dataId} [${info.join(' ')}]`); errors.slice(0, 20).forEach(e => console.log('    - ' + e)); }
    else console.log(`✓ ${dataId} [${info.join(' ')}]`);
    continue;
  }
  if (game.mode === 'sudoku') {
    const o = d.config && d.config.sudoku;
    const t = (o && o.texts) || {};
    if (!o) err('falta config.sudoku');
    for (const k of ['wrong', 'hint', 'idle', 'given']) if (!t[k]) err(`config.sudoku.texts.${k} falta`);
    for (const kind of ['numbers', 'symbols']) for (const k of ['prompt', 'say', 'explain']) if (!(t[kind] || {})[k]) err(`config.sudoku.texts.${kind}.${k} falta`);
    for (const kind of ['numbers', 'symbols']) for (const g of ['row', 'col', 'box']) if (!((t[kind] || {}).conflict || {})[g]) err(`config.sudoku.texts.${kind}.conflict.${g} falta`);
    for (const c of game.courses) {
      const lvl = o && ((o.byCourse && o.byCourse[c]) || o.default);
      if (!lvl) { err(`sin nivel para ${c}`); continue; }
      const [br, bc] = lvl.box || [];
      if (![4, 6, 9].includes(lvl.size)) err(`${c}: size debe ser 4, 6 o 9`);
      if (br * bc !== lvl.size) err(`${c}: box ${br}×${bc} no forma bloques de ${lvl.size} casillas`);
      if (!Array.isArray(lvl.empty) || lvl.empty[0] < 1 || lvl.empty[0] > lvl.empty[1] || lvl.empty[1] >= lvl.size * lvl.size) err(`${c}: empty debe ser [mín, máx] con menos vacías que casillas`);
      if (lvl.logic && !['naked', 'singles'].includes(lvl.logic)) err(`${c}: logic debe ser naked o singles`);
      if (lvl.showAvailable !== undefined && typeof lvl.showAvailable !== 'boolean') err(`${c}: showAvailable debe ser true o false`);
      if (lvl.symbols && (lvl.symbols.length !== lvl.size || lvl.symbols.some(s => !s.img || !s.label))) err(`${c}: symbols necesita ${lvl.size} dibujos con img y label`);
      info.push(`${c}:${lvl.size}x${lvl.size}·${lvl.empty.join('-')}vacías`);
    }
    if (errors.length) { totalErrors += errors.length; console.log(`✗ ${dataId} [${info.join(' ')}]`); errors.slice(0, 12).forEach(e => console.log('    - ' + e)); }
    else console.log(`✓ ${dataId} [${info.join(' ')}]`);
    continue;
  }
  if (game.mode === 'wordsearch') {
    const o = d.config && d.config.wordsearch;
    const DIRS = ['E', 'S', 'SE', 'NE', 'W', 'N', 'NW', 'SW'];
    const key = w => String(w).toUpperCase().replace(/Ñ/g, '\u0001').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/\u0001/g, 'Ñ');
    const themes = d.themes || [];
    if (!o) err('falta config.wordsearch');
    else {
      for (const k of ['prompt', 'say', 'found', 'wrong', 'hint', 'explain']) if (!o[k]) err(`config.wordsearch.${k} falta`);
      if (o.found && !o.found.includes('{word}')) err('config.wordsearch.found necesita {word}');
      if (o.explain && (!o.explain.includes('{list}') || !o.explain.includes('{theme}'))) err('config.wordsearch.explain necesita {list} y {theme}');
    }
    const ids = new Set();
    let total = 0;
    themes.forEach(t => {
      if (!t.id || !t.title || !t.explain || !Array.isArray(t.words)) err(`tema sin id/title/explain/words: ${t.id}`);
      if (ids.has(t.id)) err(`tema duplicado ${t.id}`); ids.add(t.id);
      (t.courses || []).forEach(c => { if (!game.courses.includes(c)) err(`${t.id}: curso ${c} no pertenece al juego`); });
      const keys = new Set();
      (t.words || []).forEach(w => {
        total++;
        const k = key(w.word);
        if (!/^[A-ZÑ]+$/.test(k)) err(`${t.id}: palabra con caracteres no válidos: ${w.word}`);
        if (keys.has(k)) err(`${t.id}: palabra repetida ${w.word}`); keys.add(k);
        (w.courses || []).forEach(c => { if (t.courses && !t.courses.includes(c)) err(`${t.id}/${w.word}: curso ${c} no está en el tema`); });
      });
    });
    if (total < MIN_POOL) err(`solo ${total} palabras (mínimo ${MIN_POOL})`);
    for (const c of game.courses) {
      const lvl = o && ((o.byCourse && o.byCourse[c]) || o.default);
      if (!lvl) { err(`sin nivel para ${c}`); continue; }
      if (!(lvl.size >= 5 && lvl.size <= 14)) err(`${c}: size debe estar entre 5 y 14`);
      if (!(lvl.words >= 2)) err(`${c}: words inválido`);
      if (!Array.isArray(lvl.directions) || !lvl.directions.length || lvl.directions.some(x => !DIRS.includes(x))) err(`${c}: directions inválidas`);
      const usable = themes.filter(t => !t.courses || t.courses.includes(c)).filter(t => {
        const words = t.words.filter(w => !w.courses || w.courses.includes(c));
        words.forEach(w => {
          const k = key(w.word);
          if (k.length > lvl.size) err(`${c}/${t.id}: ${w.word} no cabe en una cuadrícula de ${lvl.size}`);
          if (/Ñ/.test(k) && !lvl.enye) err(`${c}/${t.id}: ${w.word} lleva ñ y el curso no la usa`);
        });
        return words.length >= lvl.words * 2;
      });
      if (usable.length < roundCount * 2) err(`${c}: solo ${usable.length} temas con palabras suficientes (mínimo ${roundCount * 2})`);
      info.push(`${c}:${usable.length}temas`);
    }
    if (errors.length) { totalErrors += errors.length; console.log(`✗ ${dataId} [${info.join(' ')}]`); errors.slice(0, 12).forEach(e => console.log('    - ' + e)); }
    else console.log(`✓ ${dataId} [palabras:${total} ${info.join(' ')}]`);
    continue;
  }
  if (game.mode === 'coloring') {
    const o = d.config && d.config.coloring;
    const SHAPES = ['sector', 'wave', 'petal'];
    const mandalas = d.mandalas || [];
    if (!o) err('falta config.coloring');
    else {
      for (const k of ['prompt', 'say', 'paint', 'progress', 'undo', 'change', 'confirm', 'confirmYes', 'confirmNo', 'again', 'save', 'done', 'detail']) if (!(o.texts || {})[k]) err(`config.coloring.texts.${k} falta`);
      if (!(o.gallery >= 2)) err('config.coloring.gallery inválido');
      const pids = new Set();
      (o.palette || []).forEach(p => {
        if (!p.id || !/^#[0-9A-Fa-f]{6}$/.test(p.color || '') || !p.label) err(`color de la paleta inválido: ${JSON.stringify(p)}`);
        if (pids.has(p.id)) err(`color repetido ${p.id}`); pids.add(p.id);
      });
    }
    const ids = new Set();
    mandalas.forEach(m => {
      if (!m.id || !m.name || !Array.isArray(m.rings) || !m.rings.length) err(`mandala sin id/name/rings: ${m.id}`);
      if (ids.has(m.id)) err(`mandala duplicado ${m.id}`); ids.add(m.id);
      if (!(m.center > 0.05 && m.center < 0.6)) err(`${m.id}: center fuera de rango`);
      const ol = m.outline;
      if (ol) {
        const inRange = (v, lo, hi) => typeof v === 'number' && v >= lo && v <= hi;
        if (ol.type === 'polygon') { if (!(Number.isInteger(ol.sides) && inRange(ol.sides, 3, 12))) err(`${m.id}: outline.sides fuera de 3-12`); }
        else if (ol.type === 'star') { if (!(Number.isInteger(ol.points) && inRange(ol.points, 3, 12) && inRange(ol.inner, 0.3, 0.95))) err(`${m.id}: outline de estrella inválido`); }
        else if (ol.type === 'scallop') { if (!(Number.isInteger(ol.bumps) && inRange(ol.bumps, 3, 16) && inRange(ol.depth, 0.05, 0.5))) err(`${m.id}: outline festoneado inválido`); }
        else err(`${m.id}: outline.type inválido`);
        if (ol.turn !== undefined && !inRange(ol.turn, 0, 1)) err(`${m.id}: outline.turn fuera de 0-1`);
      }
      let r = m.center;
      (m.rings || []).forEach((ring, i) => {
        if (!SHAPES.includes(ring.shape)) err(`${m.id}: anillo ${i + 1} con shape inválido`);
        if (!(ring.petals >= 3 && ring.petals <= 24)) err(`${m.id}: anillo ${i + 1} con petals fuera de 3-24`);
        if (!(ring.radius > r && ring.radius <= 1)) err(`${m.id}: los radios deben crecer hasta 1`);
        r = ring.radius;
      });
      if (r !== 1) err(`${m.id}: el último anillo debe tener radius 1`);
      (m.courses || []).forEach(c => { if (!game.courses.includes(c)) err(`${m.id}: curso ${c} no pertenece al juego`); });
    });
    for (const c of game.courses) {
      const lvl = o && ((o.byCourse && o.byCourse[c]) || o.default);
      if (!lvl) { err(`sin nivel para ${c}`); continue; }
      if (!(lvl.minSections >= 2 && lvl.maxSections >= lvl.minSections)) err(`${c}: minSections/maxSections inválidos`);
      if (!(lvl.minSectionSize > 0)) err(`${c}: minSectionSize inválido`);
      if (!(lvl.colors >= 2 && lvl.colors <= ((o && o.palette) || []).length)) err(`${c}: colors debe caber en la paleta`);
      const n = mandalas.filter(m => !m.courses || m.courses.includes(c)).length;
      if (n < 12) err(`${c}: solo ${n} mandalas (mínimo 12)`);
      info.push(`${c}:${n}`);
    }
    if (errors.length) { totalErrors += errors.length; console.log(`✗ ${dataId} [${info.join(' ')}]`); errors.slice(0, 20).forEach(e => console.log('    - ' + e)); }
    else console.log(`✓ ${dataId} [mandalas:${mandalas.length} ${info.join(' ')}]`);
    continue;
  }
  if (game.mode === 'memory') {
    // Memory de imágenes: las dos cartas de cada pareja son la misma imagen, sin texto
    const o = d.config && d.config.memory;
    const decks = d.decks || [];
    const crypto = require('crypto');
    const imgHash = {};
    const hashOf = img => {
      if (!(img in imgHash)) {
        const f = path.join(ROOT, 'data/resources', `${img}.png`);
        imgHash[img] = fs.existsSync(f) ? crypto.createHash('sha1').update(fs.readFileSync(f)).digest('hex') : null;
      }
      return imgHash[img];
    };
    if (!o) err('falta config.memory');
    else for (const k of ['say', 'explain', 'pairs', 'tries', 'found', 'preview', 'detail']) if (!(o.texts || {})[k]) err(`config.memory.texts.${k} falta`);
    const ids = new Set();
    let total = 0;
    decks.forEach(dk => {
      if (!dk.id || !dk.title || !dk.prompt || !dk.explain || !Array.isArray(dk.pairs)) err(`baraja sin id/title/prompt/explain/pairs: ${dk.id}`);
      if (ids.has(dk.id)) err(`baraja duplicada ${dk.id}`); ids.add(dk.id);
      if ('kind' in dk) err(`${dk.id}: kind ya no existe (todas las parejas son de imágenes iguales)`);
      (dk.courses || []).forEach(c => { if (!game.courses.includes(c)) err(`${dk.id}: curso ${c} no está en el juego`); });
      const pids = new Set(), seen = new Map();
      dk.pairs.forEach(p => {
        total++;
        if (pids.has(p.id)) err(`${dk.id}: pareja repetida ${p.id}`); pids.add(p.id);
        const m = /^\{img:([a-z_]+\/[a-z0-9_]+)\}$/.exec(p.a || '');
        if (!m) err(`${dk.id}/${p.id}: a debe ser solo una imagen {img:categoría/id}, sin texto`);
        if ('b' in p || 'group' in p || 'explain' in p) err(`${dk.id}/${p.id}: sobran b/group/explain (memory solo de imágenes)`);
        if (!p.say) err(`${dk.id}/${p.id}: falta say (nombre de la imagen para el lector de pantalla)`);
        (p.courses || []).forEach(c => { if (dk.courses && !dk.courses.includes(c)) err(`${dk.id}/${p.id}: curso ${c} no está en la baraja`); });
        if (!m) return;
        const h = hashOf(m[1]);
        if (!h) { err(`${dk.id}/${p.id}: no existe data/resources/${m[1]}.png`); return; }
        // dos parejas con el mismo dibujo serían ambiguas (p. ej. dos emojis que comparten imagen)
        if (seen.has(h)) err(`${dk.id}: ${p.id} y ${seen.get(h)} tienen la misma imagen`);
        seen.set(h, p.id);
      });
    });
    if (total < MIN_POOL) err(`solo ${total} parejas (mínimo ${MIN_POOL})`);
    for (const c of game.courses) {
      const lvl = o && ((o.byCourse && o.byCourse[c]) || o.default);
      if (!lvl) { err(`sin nivel para ${c}`); continue; }
      if ('kind' in lvl) err(`${c}: kind ya no existe`);
      if (!(lvl.pairs >= 2 && lvl.pairs <= 12)) err(`${c}: pairs entre 2 y 12`);
      if (!(lvl.columns >= 2 && lvl.columns <= 6)) err(`${c}: columns entre 2 y 6`);
      if (!(lvl.preview >= 0)) err(`${c}: preview inválido`);
      if (!Array.isArray(lvl.stars) || lvl.stars.length !== 2 || !(lvl.stars[0] >= 1 && lvl.stars[1] > lvl.stars[0])) err(`${c}: stars debe ser [umbral 3★, umbral 2★] con el segundo mayor`);
      const mine = decks.filter(dk => !dk.courses || dk.courses.includes(c));
      const size = dk => dk.pairs.filter(p => !p.courses || p.courses.includes(c)).length;
      const usable = mine.filter(dk => size(dk) >= lvl.pairs);
      // variedad: al menos 3 barajas jugables en cada curso
      if (usable.length < 3) err(`${c}: solo ${usable.length} barajas con ${lvl.pairs} parejas (mínimo 3)`);
      info.push(`${c}:${usable.length}b·${lvl.pairs}p`);
    }
    if (errors.length) { totalErrors += errors.length; console.log(`✗ ${dataId} [${info.join(' ')}]`); errors.slice(0, 20).forEach(e => console.log('    - ' + e)); }
    else console.log(`✓ ${dataId} [parejas:${total} ${info.join(' ')}]`);
    continue;
  }
  if (game.mode === 'slide2048') {
    const o = d.config && d.config.slide2048;
    // máximo alcanzable en teoría: con n² casillas, la ficha mayor no pasa de 2^(n²+1)
    if (!o) err('falta config.slide2048');
    else for (const k of ['prompt', 'say', 'explain', 'board', 'points', 'best', 'moves', 'goal', 'record', 'pad', 'sums', 'restart', 'confirm', 'confirmYes', 'confirmNo', 'won', 'keepPlaying', 'finish', 'full', 'summary', 'detail']) if (!(o.texts || {})[k]) err(`config.slide2048.texts.${k} falta`);
    const pow2 = v => Number.isInteger(v) && v >= 4 && (v & (v - 1)) === 0;
    for (const c of game.courses) {
      const lvl = o && ((o.byCourse && o.byCourse[c]) || o.default);
      if (!lvl) { err(`sin nivel para ${c}`); continue; }
      if (![3, 4, 5].includes(lvl.size)) err(`${c}: size debe ser 3, 4 o 5`);
      if (!pow2(lvl.target)) err(`${c}: target debe ser potencia de 2`);
      else if (lvl.target > 2 ** (lvl.size * lvl.size + 1)) err(`${c}: target ${lvl.target} imposible en ${lvl.size}×${lvl.size}`);
      if (!(lvl.fourChance >= 0 && lvl.fourChance <= 1)) err(`${c}: fourChance entre 0 y 1`);
      if (typeof lvl.showSums !== 'boolean' || typeof lvl.speakSums !== 'boolean') err(`${c}: showSums y speakSums deben ser true o false`);
      if (!Array.isArray(lvl.stars) || lvl.stars.length !== 2 || !pow2(lvl.stars[0]) || !pow2(lvl.stars[1]) || lvl.stars[1] >= lvl.stars[0]) err(`${c}: stars debe ser [ficha para 3★, ficha para 2★], potencias de 2 decrecientes`);
      info.push(`${c}:${lvl.size}x${lvl.size}→${lvl.target}`);
    }
    if (errors.length) { totalErrors += errors.length; console.log(`✗ ${dataId} [${info.join(' ')}]`); errors.slice(0, 20).forEach(e => console.log('    - ' + e)); }
    else console.log(`✓ ${dataId} [${info.join(' ')}]`);
    continue;
  }
  if (game.mode === 'crossword') {
    const o = d.config && d.config.crossword;
    const key = w => String(w).toUpperCase().replace(/Ñ/g, '\u0001').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/\u0001/g, 'Ñ');
    const themes = d.themes || [];
    const CLUES = ['image', 'image+text', 'text'];
    if (!o) err('falta config.crossword');
    else for (const k of ['prompt', 'say', 'sayImage', 'explain', 'wrong', 'hint', 'across', 'down', 'listen', 'idle']) if (!(o.texts || {})[k]) err(`config.crossword.texts.${k} falta`);
    const ids = new Set();
    let total = 0;
    themes.forEach(t => {
      if (!t.id || !t.title || !t.explain || !Array.isArray(t.words)) err(`tema sin id/title/explain/words: ${t.id}`);
      if (ids.has(t.id)) err(`tema duplicado ${t.id}`); ids.add(t.id);
      (t.courses || []).forEach(c => { if (!game.courses.includes(c)) err(`${t.id}: curso ${c} no pertenece al juego`); });
      const keys = new Set();
      (t.words || []).forEach(w => {
        total++;
        const k = key(w.word);
        if (!/^[A-ZÑ]+$/.test(k)) err(`${t.id}: palabra con caracteres no válidos: ${w.word}`);
        if (keys.has(k)) err(`${t.id}: palabra repetida ${w.word}`); keys.add(k);
        (w.courses || []).forEach(c => { if (t.courses && !t.courses.includes(c)) err(`${t.id}/${w.word}: curso ${c} no está en el tema`); });
        // la definición no puede contener la palabra ni su raíz
        if (w.clue) {
          const stem = k.length > 5 ? k.slice(0, 5) : k;
          const hit = key(w.clue).split(/[^A-ZÑ]+/).find(tok => tok.startsWith(stem));
          if (hit) err(`${t.id}/${w.word}: la pista contiene la palabra o su raíz (${hit.toLowerCase()})`);
        }
        if (w.img && !/^\{img:[a-z_]+\/[a-z0-9_]+\}$/.test(w.img)) err(`${t.id}/${w.word}: img debe ser un token {img:cat/id}`);
      });
    });
    if (total < MIN_POOL) err(`solo ${total} palabras (mínimo ${MIN_POOL})`);
    for (const c of game.courses) {
      const lvl = o && ((o.byCourse && o.byCourse[c]) || o.default);
      if (!lvl) { err(`sin nivel para ${c}`); continue; }
      if (!CLUES.includes(lvl.clue)) err(`${c}: clue debe ser image, image+text o text`);
      if (!(lvl.words >= 3) || !(lvl.minLen >= 3) || !(lvl.maxLen >= lvl.minLen)) err(`${c}: words, minLen o maxLen inválidos`);
      if (!(lvl.size >= lvl.maxLen && lvl.size <= 14)) err(`${c}: size debe estar entre maxLen y 14`);
      if (typeof lvl.enye !== 'boolean') err(`${c}: enye debe ser true o false`);
      if (!(lvl.mistakesAllowed >= 0)) err(`${c}: mistakesAllowed inválido`);
      const usable = themes.filter(t => !t.courses || t.courses.includes(c)).filter(t => {
        const words = t.words.filter(w => (!w.courses || w.courses.includes(c)));
        words.forEach(w => {
          if (lvl.clue !== 'text' && !w.img) err(`${c}/${t.id}: ${w.word} necesita img (dibujo)`);
          if (lvl.clue !== 'image' && !w.clue) err(`${c}/${t.id}: ${w.word} necesita clue (definición)`);
          if (/Ñ/.test(key(w.word)) && !lvl.enye) err(`${c}/${t.id}: ${w.word} lleva ñ y el curso no la usa`);
        });
        const fit = words.filter(w => key(w.word).length >= lvl.minLen && key(w.word).length <= lvl.maxLen);
        return fit.length >= lvl.words * 2;
      });
      if (usable.length < roundCount * 2) err(`${c}: solo ${usable.length} temas con palabras suficientes (mínimo ${roundCount * 2})`);
      info.push(`${c}:${usable.length}temas`);
    }
    if (errors.length) { totalErrors += errors.length; console.log(`✗ ${dataId} [${info.join(' ')}]`); errors.slice(0, 20).forEach(e => console.log('    - ' + e)); }
    else console.log(`✓ ${dataId} [palabras:${total} ${info.join(' ')}]`);
    continue;
  }
  if (game.mode === 'map') {
    // Mapas: regiones con id que exista en el SVG (id o data-group), tipos configurados y pool por curso
    const m = d.config && d.config.map;
    const regions = d.regions || [];
    let svg = '';
    if (!d.map || !/^data\/maps\/[a-z0-9-]+\.svg$/.test(d.map) || !fs.existsSync(path.join(ROOT, d.map))) err(`mapa inexistente: ${d.map}`);
    else svg = read(d.map);
    if (/<script|\son[a-z]+=|<foreignObject|href=/i.test(svg)) err('el SVG del mapa no puede llevar scripts, eventos ni enlaces');
    const svgIds = new Set([...svg.matchAll(/<g id="([^"]+)" class="map-feature"/g)].map(x => x[1]));
    const svgGroups = new Set([...svg.matchAll(/data-group="([^"]+)"/g)].map(x => x[1]));
    const kindsInSvg = new Set([...svg.matchAll(/class="map-feature" data-kind="([^"]+)"/g)].map(x => x[1]));
    if (!m || !m.types || !m.byCourse) err('falta config.map (types, byCourse)');
    else {
      const ids = new Set();
      regions.forEach((r, i) => {
        const tag = r.id || `#${i}`;
        if (!r.id || !r.name || !r.label || !r.type || !r.explanation) err(`${tag}: falta id/name/label/type/explanation`);
        if (ids.has(r.id)) err(`${tag}: id duplicado`); ids.add(r.id);
        const t = m.types[r.type];
        if (!t) { err(`${tag}: tipo desconocido ${r.type}`); return; }
        if (!kindsInSvg.has(t.kind)) err(`${tag}: el SVG no tiene elementos de tipo ${t.kind}`);
        if (t.match === 'group' ? !svgGroups.has(r.id) : !svgIds.has(r.id)) err(`${tag}: no está en el mapa`);
        if (r.parent && !svgGroups.has(r.parent)) err(`${tag}: grupo ${r.parent} no está en el mapa`);
        if (r.parent && svgIds.has(r.id) && !new RegExp(`<g id="${r.id}" class="map-feature" data-kind="[^"]+" data-group="${r.parent}"`).test(svg)) err(`${tag}: en el mapa no pertenece a ${r.parent}`);
        (r.courses || []).forEach(c => { if (!game.courses.includes(c)) err(`${tag}: curso ${c} no pertenece al juego`); });
        if (/^(los|las) /.test(r.label || '') !== !!r.plural) err(`${tag}: la etiqueta «${r.label}» y plural no concuerdan (se usa para «está/están», «es/son»)`);
        if (/\{(está|es|pasa)\}/.test(r.explanation || '')) err(`${tag}: la explicación no admite verbos de plantilla`);
        const words = (r.explanation || '').split(/\s+/).length;
        if (words < 10 || words > 50) err(`${tag}: la explicación debe tener 10-50 palabras (${words})`);
      });
      if (regions.length < MIN_POOL) err(`solo ${regions.length} regiones (mínimo ${MIN_POOL})`);
      for (const c of game.courses) {
        const lvl = m.byCourse[c];
        if (!lvl || !Array.isArray(lvl.types) || !lvl.types.length) { err(`sin nivel para ${c}`); continue; }
        lvl.types.forEach(t => { if (!m.types[t]) err(`${c}: tipo desconocido ${t}`); });
        const pool = regions.filter(r => lvl.types.includes(r.type) && (!r.courses || r.courses.includes(c)));
        if (lvl.focus === 'parent') {
          if (pool.some(r => !r.parent)) err(`${c}: con focus parent todas las regiones necesitan parent`);
          const sizes = {};
          pool.forEach(r => { sizes[r.parent] = (sizes[r.parent] || 0) + 1; });
          Object.entries(sizes).forEach(([p, n]) => { if (n < 2) err(`${c}: ${p} solo tiene ${n} región (con focus no hay dónde elegir)`); });
        }
        if (pool.length < roundCount * 2) err(`${c}: solo ${pool.length} regiones (mínimo ${roundCount * 2})`);
        info.push(`${c}:${pool.length}`);
      }
    }
    if (errors.length) { totalErrors += errors.length; console.log(`✗ ${dataId} [${info.join(' ')}]`); errors.slice(0, 20).forEach(e => console.log('    - ' + e)); }
    else console.log(`✓ ${dataId} [regiones:${regions.length} ${info.join(' ')}]`);
    continue;
  }
  if (game.mode === 'order') {
    const o = d.config && d.config.order;
    const kinds = { numbers: null, sizes: 'objects', words: 'words', sequence: 'sequences', letters: 'words' };
    if (!o || !(o.kind in kinds)) err('config.order.kind inválido (numbers|sizes|words|sequence|letters)');
    else {
      const need = o.kind === 'words' || o.kind === 'sequence' || o.kind === 'letters' ? MIN_POOL : 12;
      const poolName = kinds[o.kind];
      const list = poolName ? d[poolName] : null;
      if (poolName && (!Array.isArray(list) || list.length < need)) err(`${poolName}: mínimo ${need} elementos`);
      if (!o.prompts || !o.prompts.asc || !o.explain) err('config.order necesita prompts.asc y explain');
      const seen = new Set();
      (list || []).forEach((x, i) => {
        const key = x.word || x.id;
        if (!key) err(`${poolName} #${i} sin word/id`);
        if (seen.has(key)) err(`${poolName}: duplicado ${key}`); seen.add(key);
        if (x.word && /ñ/i.test(x.word)) err(`palabra con ñ no soportada en el orden alfabético: ${x.word}`);
        (x.courses || []).forEach(c => { if (!game.courses.includes(c)) err(`${key}: curso ${c} no pertenece al juego`); });
        if (o.kind === 'letters') {
          if (!/^[a-z]+$/.test(x.word || '')) err(`${key}: solo letras minúsculas sin tilde, sin ñ ni espacios`);
          if (!/^\{img:[a-z_]+\/[a-z0-9_]+\}$/.test(x.img || '')) err(`${key}: necesita img {img:...}`);
          if (!x.courses || !x.courses.length) err(`${key}: necesita courses`);
          (x.courses || []).forEach(c => {
            const lvl = (o.byCourse && o.byCourse[c]) || o.default;
            if (lvl && (x.word.length < lvl.min || x.word.length > lvl.max)) err(`${key}: ${x.word.length} letras fuera del rango de ${c} (${lvl.min}-${lvl.max})`);
          });
        }
        if (o.kind === 'sequence') {
          if (!x.title || !Array.isArray(x.steps) || x.steps.length < 3) err(`${key}: necesita title y al menos 3 steps`);
          (x.steps || []).forEach((st, j) => {
            if (!st.text || !/^\{img:[a-z_]+\/[a-z0-9_]+\}$/.test(st.img || '')) err(`${key} paso ${j + 1}: necesita text e img {img:...}`);
          });
          const imgs = (x.steps || []).map(st => st.img);
          if (new Set(imgs).size !== imgs.length) err(`${key}: imágenes repetidas en la misma historia`);
        }
      });
      for (const c of game.courses) {
        const lvl = (o.byCourse && o.byCourse[c]) || o.default;
        if (!lvl) { err(`sin nivel para ${c}`); continue; }
        if (o.kind === 'letters') {
          if (!(lvl.min >= 2 && lvl.max >= lvl.min)) err(`${c}: min/max de letras inválidos`);
          const av = list ? list.filter(x => !x.courses || x.courses.includes(c)).length : 0;
          if (av < roundCount * 2) err(`${c}: pocas palabras disponibles (${av})`);
          info.push(`${c}:${av}`);
          continue;
        }
        if (!(lvl.count >= 2)) err(`${c}: count inválido`);
        const av = list ? list.filter(x => (!x.courses || x.courses.includes(c)) && (o.kind !== 'sequence' || x.steps.length >= lvl.count)).length : null;
        if (o.kind === 'numbers' && lvl.max - lvl.min + 1 < lvl.count) err(`${c}: rango menor que count`);
        if (o.kind === 'sizes' && lvl.count > o.sizeLevels) err(`${c}: count mayor que sizeLevels`);
        if (o.kind !== 'numbers' && av < (o.kind === 'words' ? lvl.count * 4 : o.kind === 'sequence' ? roundCount * 2 : 3)) err(`${c}: pocos elementos disponibles (${av})`);
        info.push(`${c}:${lvl.count}`);
      }
    }
    if (errors.length) { totalErrors += errors.length; console.log(`✗ ${dataId} [${info.join(' ')}]`); errors.slice(0, 12).forEach(e => console.log('    - ' + e)); }
    else console.log(`✓ ${dataId} [${info.join(' ')}]`);
    continue;
  }
  const pool = d.roundTemplates ? d.entities : d.rounds;
  if (!Array.isArray(pool)) { err('falta rounds[] o entities[]'); }
  else {
    if (pool.length < MIN_POOL) err(`solo ${pool.length} elementos (mínimo ${MIN_POOL})`);
    const seen = new Set(), ids = new Set();
    pool.forEach((r, i) => {
      const tag = `#${i}`;
      if (r.courses) {
        if (!Array.isArray(r.courses) || !r.courses.length) err(`${tag} courses vacío`);
        else r.courses.forEach(c => { if (!COURSE_IDS.includes(c)) err(`${tag} curso desconocido ${c}`); else if (!game.courses.includes(c)) err(`${tag} curso ${c} no pertenece al juego (${game.courses})`); });
      }
      if (d.roundTemplates) {
        if (!r.id || !r.label) err(`${tag} entidad sin id/label`);
        if (ids.has(r.id)) err(`id duplicado ${r.id}`); ids.add(r.id);
        for (const rf of new Set(d.roundTemplates.map(t => t.requireField).filter(Boolean))) if (!r[rf]) err(`${tag} (${r.id}) sin campo ${rf}`);
        if (r.habitat && d.habitats && !d.habitats.some(h => h.id === r.habitat)) err(`${tag} habitat inválido ${r.habitat}`);
        return;
      }
      if (!r.explanation) err(`${tag} sin explanation`);
      const sig = JSON.stringify([r.prompt, r.visual, r.code, r.word, r.colour, r.item, r.title, r.price, r.options && r.options.map(o => o.label || o.html), r.sentence, r.bin, r.name]);
      if (seen.has(sig)) err(`${tag} ronda duplicada`); seen.add(sig);
      if (game.mode === 'quiz') {
        if (typeof r.syllables === 'number') { if (!r.word || r.syllables < 1 || r.syllables > 4) err(`${tag} sílabas fuera de 1-4`); }
        else if (r.type) { if (!r.word || !ACCENT.includes(r.type)) err(`${tag} acentos inválido`); }
        else if (r.colour) {
          if (!(d.colourOptions || []).some(c => c.id === r.colour)) err(`${tag} colour desconocido ${r.colour}`);
          if (!r.say) err(`${tag} sin say`);
        } else {
          if (!r.prompt || !r.say) err(`${tag} sin prompt/say`);
          if (r.code !== undefined && (!Array.isArray(r.code) || r.code.length < 2 || r.code.some(l => typeof l !== 'string' || !l.trim()))) err(`${tag} code debe ser una lista de líneas`);
          const o = r.options;
          if (!Array.isArray(o) || o.length < 2 || o.length > 5) err(`${tag} options debe tener 2-5`);
          else {
            if (o.filter(x => x.correct).length !== 1) err(`${tag} debe haber exactamente 1 correcta`);
            const labels = o.map(x => x.label || x.aria || x.html);
            if (new Set(labels).size !== labels.length) err(`${tag} opciones repetidas`);
            if (o.some(x => !x.label && !x.html)) err(`${tag} opción sin label/html`);
          }
        }
      } else if (game.mode === 'sort') {
        const bin = (d.bins || []).find(b => b.id === r.bin);
        // Sin dibujo ni frase solo en juegos de idiomas (config.sort.lang): la tarjeta muestra la palabra escrita
        const textOnly = !r.item && !r.sentence;
        if (!r.name || !bin || (textOnly && !(d.config && d.config.sort && d.config.sort.lang))) err(`${tag} sort inválido`);
        else {
          if (bin.courses) (r.courses || game.courses).forEach(c => { if (!bin.courses.includes(c)) err(`${tag} el contenedor ${bin.id} no está en ${c}`); });
          if (r.sentence && !new RegExp(`(^|[^\\p{L}])${r.name}(?![\\p{L}])`, 'iu').test(r.sentence)) err(`${tag} la frase no contiene «${r.name}»`);
        }
      } else if (game.mode === 'coins') {
        if (!r.item || !r.article || !r.emoji || !r.say || !Number.isInteger(r.price) || r.price < 1 || r.price > 20) err(`${tag} coins inválido (precio entero 1-20)`);
      } else if (game.mode === 'move') {
        if (!r.title || !r.detail || !r.emoji || !(r.seconds > 0)) err(`${tag} move inválido`);
      }
    });
    for (const c of game.courses) {
      const n = pool.filter(r => !r.courses || r.courses.includes(c)).length;
      info.push(`${c}:${n}`);
      if (n < roundCount * 2) err(`curso ${c}: solo ${n} elementos disponibles (mínimo ${roundCount * 2})`);
    }
    info.unshift(`total:${pool.length}`);
  }
  for (const mg of Object.values(games).filter(g => g.mode === 'match' && g.dataSource === dataId)) {
    const m = d.config && d.config.match;
    if (!m) { err(`${mg.id}: falta config.match`); continue; }
    for (const c of mg.courses) {
      const lvl = (m.byCourse && m.byCourse[c]) || m.default;
      if (!lvl) { err(`${mg.id}: sin nivel para ${c}`); continue; }
      const eligible = d.entities.filter(e => e.habitat && (!e.courses || e.courses.includes(c)));
      const habs = new Set(eligible.map(e => e.habitat)).size;
      if (lvl.items > habs) err(`${mg.id}/${c}: ${lvl.items} elementos pero solo ${habs} hábitats con animales`);
      if (lvl.targets < lvl.items || lvl.targets > d.habitats.length) err(`${mg.id}/${c}: targets inválido`);
      info.push(`${mg.id}/${c}:${lvl.items}→${lvl.targets}`);
    }
  }
  if (game.mode === 'sort' && (!d.bins || d.bins.length < 2)) err('faltan bins');
  if (game.mode === 'sort' && d.bins) for (const c of game.courses) {
    if (d.bins.filter(b => !b.courses || b.courses.includes(c)).length < 2) err(`curso ${c}: menos de 2 contenedores`);
  }
  if (errors.length) { totalErrors += errors.length; console.log(`✗ ${dataId} [${info.join(' ')}]`); errors.slice(0, 12).forEach(e => console.log('    - ' + e)); if (errors.length > 12) console.log(`    ... y ${errors.length - 12} más`); }
  else console.log(`✓ ${dataId} [${info.join(' ')}]`);
}
process.exit(totalErrors ? 1 : 0);
