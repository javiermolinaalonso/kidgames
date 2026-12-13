/* ==========================================================================
   ColeJuegos · Generación de rondas y opciones desde datos JSON
   - selectRounds: elige rondas fijas al azar filtrando por curso
   - generateRandomRounds: rondas de quiz desde entities + roundTemplates
   - generateMatchRounds: rondas de arrastrar desde entities + habitats
     (o pares, o situaciones + emociones según config.match.kind)
   Un elemento (ronda, entidad o plantilla) con `courses` solo está disponible
   en esos cursos; sin `courses`, en todos los del juego.
   ========================================================================== */

function renderEntityOption(entity, manifest = null) {
  let visual;

  if (manifest && manifest.assets && manifest.assets[entity.id]) {
    const asset = manifest.assets[entity.id];
    if (asset.status === 'ready') {
      // Usar imagen
      const imgPath = appUrl(`${manifest.basePath}${entity.id}.${manifest.format || 'png'}`);
      visual = `<img class="opt-img" src="${imgPath}" alt="" loading="lazy">`;
    } else {
      // Fallback a emoji
      visual = `<span class="opt-emoji">${asset.emoji || '❓'}</span>`;
    }
  } else if (entity.emoji) {
    visual = `<span class="opt-emoji">${entity.emoji}</span>`;
  } else {
    visual = `<span class="opt-emoji">❓</span>`;
  }

  return {
    html: `${visual}<span class="opt-label">${entity.label}</span>`,
    aria: entity.label
  };
}

/**
 * Busca una entidad por ID en el array de entities.
 * @param {Array} entities - Array de entidades
 * @param {string} id - ID a buscar
 * @returns {Object|undefined} - Entidad encontrada
 */
function findEntity(entities, id) {
  return entities.find(e => e.id === id);
}

/**
 * Renderiza opciones desde datos puros usando entities + answer/distractors.
 * @param {Object} data - Datos del juego (con entities array y manifest opcional)
 * @param {Object} round - Ronda actual con answer y distractors
 * @returns {Array} - Opciones listas para QuizEngine (mezcladas)
 */
function buildQuizOptions(data, round) {
  const entities = data.entities || [];
  const manifest = data._manifest || null;
  const correctItem = findEntity(entities, round.answer);
  const distractorItems = round.distractors
    .map(id => findEntity(entities, id))
    .filter(Boolean);

  if (!correctItem) {
    console.warn(`buildQuizOptions: No se encontró la entidad "${round.answer}"`);
    return [];
  }

  const options = [
    { ...renderEntityOption(correctItem, manifest), correct: true },
    ...distractorItems.map(item => renderEntityOption(item, manifest))
  ];

  return Cole.shuffle(options);
}

/**
 * Renderiza opciones de habitat para juegos de ecosistemas.
 * @param {Object} data - Datos del juego con habitats array
 * @param {Object} round - Ronda actual con habitat correcto
 * @returns {Array} - Opciones de habitat mezcladas
 */
function buildHabitatOptions(data, round) {
  const habitats = data.habitats || [];
  const correctHabitat = round.habitat;

  return Cole.shuffle(habitats.map(h => ({
    html: `<span class="opt-emoji">${h.emoji}</span><span class="opt-label">${h.label}</span>`,
    aria: h.label,
    correct: h.id === correctHabitat
  })));
}

/* ==========================================================================
   Generador de rondas dinamicas desde entidades
   Permite crear rondas aleatorias a partir de plantillas y entidades
   ========================================================================== */

/**
 * Genera rondas aleatorias a partir de entidades y plantillas.
 * @param {Object} data - Datos del juego con entities y roundTemplates
 * @param {number} count - Numero de rondas a generar (default: 10)
 * @returns {Array} - Array de rondas generadas
 */
function isAvailableFor(item, courseId) {
  return !item.courses || !courseId || item.courses.includes(courseId);
}

function selectRounds(rounds, courseId, count) {
  const eligible = rounds.filter(round => isAvailableFor(round, courseId));
  if (!eligible.length) console.warn(`Sin rondas para el curso ${courseId}: se usan todas`);
  const pool = eligible.length ? eligible : rounds;
  return Cole.shuffle(pool).slice(0, count);
}

function generateRandomRounds(data, count = 10, courseId = null) {
  const { roundTemplates, habitats } = data;
  const entities = (data.entities || []).filter(e => isAvailableFor(e, courseId));
  if (!entities || !roundTemplates || roundTemplates.length === 0) {
    return [];
  }

  const rounds = [];
  const usedAnswers = new Set();
  const distractorCount = (data.config && data.config.distractorCount) || 3;

  for (let i = 0; i < count; i++) {
    // Elegir plantilla aleatoria
    const templates = roundTemplates.filter(t => isAvailableFor(t, courseId));
    const template = templates[Math.floor(Math.random() * templates.length)];

    // Filtrar entidades validas para esta plantilla
    const validEntities = entities.filter(e => {
      if (usedAnswers.has(e.id)) return false;
      if (template.requireField && !e[template.requireField]) return false;
      return true;
    });

    if (validEntities.length === 0) {
      usedAnswers.clear(); // Reset si agotamos entidades
      continue;
    }

    // Elegir respuesta correcta
    const answer = validEntities[Math.floor(Math.random() * validEntities.length)];
    usedAnswers.add(answer.id);

    // Generar ronda segun tipo de plantilla
    let round;
    if (template.optionsFrom === 'habitats' && habitats) {
      // Ronda de habitats: opciones son los habitats, no otras entidades
      round = buildHabitatRoundFromTemplate(template, answer, habitats);
    } else {
      // Ronda normal: opciones son otras entidades
      const distractorPool = entities.filter(e => e.id !== answer.id);
      const distractors = Cole.shuffle(distractorPool)
        .slice(0, distractorCount)
        .map(e => e.id);
      round = buildRoundFromTemplate(template, answer, distractors);
    }

    rounds.push(round);
  }

  return rounds;
}

/**
 * Construye una ronda a partir de una plantilla y una entidad.
 * @param {Object} template - Plantilla de ronda
 * @param {Object} answer - Entidad correcta
 * @param {Array} distractors - IDs de distractores
 * @returns {Object} - Ronda lista para QuizEngine
 */
function buildRoundFromTemplate(template, answer, distractors) {
  const replaceVars = (str, entity) => {
    if (!str) return str;
    return str
      .replace(/\{id\}/g, entity.id || '')
      .replace(/\{label\}/g, entity.label || '')
      .replace(/\{emoji\}/g, entity.emoji || '')
      .replace(/\{sound\}/g, entity.sound || '')
      .replace(/\{habitat\}/g, entity.habitat || '')
      .replace(/\{article\}/g, getArticle(entity.label));
  };

  return {
    prompt: replaceVars(template.prompt, answer),
    say: replaceVars(template.say, answer),
    answer: answer.id,
    distractors: distractors,
    explanation: replaceVars(template.explanation, answer)
  };
}

/**
 * Construye una ronda de habitat a partir de una plantilla.
 * Las opciones son habitats, no otras entidades.
 * @param {Object} template - Plantilla de ronda
 * @param {Object} answer - Entidad correcta (animal)
 * @param {Array} habitats - Array de habitats disponibles
 * @returns {Object} - Ronda lista para QuizEngine
 */
function buildHabitatRoundFromTemplate(template, answer, habitats) {
  const habitatObj = habitats.find(h => h.id === answer.habitat);

  const replaceVars = (str, entity) => {
    if (!str) return str;
    return str
      .replace(/\{id\}/g, entity.id || '')
      .replace(/\{label\}/g, entity.label || '')
      .replace(/\{habitat\}/g, entity.habitat || '')
      .replace(/\{habitat_label\}/g, habitatObj ? habitatObj.label : entity.habitat)
      .replace(/\{article\}/g, getArticle(entity.label));
  };

  return {
    prompt: replaceVars(template.prompt, answer),
    say: replaceVars(template.say, answer),
    answer: answer.id,
    habitat: answer.habitat,  // Para buildHabitatOptions
    explanation: replaceVars(template.explanation, answer),
    _useHabitatOptions: true  // Flag para QuizEngine
  };
}

/**
 * Obtiene el articulo (El/La) para un sustantivo en espanol.
 * Heuristica simple basada en terminacion.
 * @param {string} word - Palabra
 * @returns {string} - "El" o "La"
 */
function getArticle(word) {
  if (!word) return 'El';
  const lower = word.toLowerCase();
  // Excepciones comunes
  const feminineWords = ['vaca', 'oveja', 'gallina', 'rana', 'jirafa', 'hormiga', 'abeja', 'mariposa', 'tortuga', 'foca', 'ballena', 'serpiente', 'araña', 'mosca', 'paloma', 'cigüeña', 'ardilla', 'cebra', 'hiena', 'pantera', 'gacela', 'nutria', 'morsa', 'medusa', 'estrella'];
  if (feminineWords.includes(lower)) return 'La';
  // Terminacion tipica femenina
  if (lower.endsWith('a') && !['gorila', 'koala', 'panda'].includes(lower)) return 'La';
  return 'El';
}

/**
 * Genera rondas de arrastrar (MatchEngine) desde entities + habitats.
 * La dificultad sale de config.match.byCourse[curso] = { items, targets }.
 * Cada ronda usa `items` entidades con hábitats distintos y `targets` destinos
 * (los de sus hábitats más destinos de relleno).
 */
function generateMatchRounds(data, count, courseId) {
  const cfg = (data.config && data.config.match) || {};
  if (cfg.kind === 'pairs') return generatePairRounds(data, count, courseId);
  if (cfg.kind === 'emotions') return generateEmotionRounds(data, count, courseId);
  const level = (cfg.byCourse && cfg.byCourse[courseId]) || cfg.default || { items: 3, targets: 3 };
  const habitats = data.habitats || [];
  const manifest = data._manifest || null;
  const entities = (data.entities || []).filter(e => e.habitat && isAvailableFor(e, courseId));
  const byHabitat = {};
  entities.forEach(e => { (byHabitat[e.habitat] = byHabitat[e.habitat] || []).push(e); });
  const usable = habitats.filter(h => byHabitat[h.id]);
  const itemCount = Math.min(level.items, usable.length);
  const targetCount = Math.max(itemCount, Math.min(level.targets || itemCount, habitats.length));
  const used = new Set();
  const rounds = [];

  for (let i = 0; i < count; i++) {
    const chosen = Cole.shuffle(usable).slice(0, itemCount);
    const items = chosen.map(h => {
      const fresh = byHabitat[h.id].filter(e => !used.has(e.id));
      const pool = fresh.length ? fresh : byHabitat[h.id];
      const entity = pool[Math.floor(Math.random() * pool.length)];
      used.add(entity.id);
      const option = renderEntityOption(entity, manifest);
      return { id: entity.id, html: option.html, aria: option.aria, target: h.id, label: entity.label };
    });
    const extra = Cole.shuffle(habitats.filter(h => !chosen.includes(h))).slice(0, targetCount - itemCount);
    const targets = chosen.concat(extra).map(h => ({
      id: h.id,
      html: `<span class="opt-emoji">${h.emoji}</span><span class="opt-label">${h.label}</span>`,
      aria: h.label
    }));
    const label = id => (habitats.find(h => h.id === id) || {}).label || id;
    rounds.push({
      prompt: cfg.prompt || 'Lleva cada animal a su casa',
      say: cfg.say || cfg.prompt || 'Lleva cada animal a su casa',
      items,
      targets,
      explanation: items.map(item => `${item.label}: ${label(item.target)}`).join('. ') + '.'
    });
  }
  return rounds;
}

/* ==========================================================================
   Ordenar (OrderEngine). Cada builder crea las rondas de un tipo de juego
   a partir de data.config.order (textos y dificultad por curso viven en el JSON).
   Para un tipo nuevo: añade su builder a ORDER_BUILDERS y usa config.order.kind.
   ========================================================================== */

function normalizeWord(word) {
  return word.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
}

function randomInt(min, max) {
  return min + Math.floor(Math.random() * (max - min + 1));
}

function orderLevel(cfg, courseId) {
  return (cfg.byCourse && cfg.byCourse[courseId]) || cfg.default;
}

function orderRound(cfg, direction, items, sortedIds, vars = {}) {
  const fill = text => Object.keys(vars).reduce((acc, key) => acc.split(`{${key}}`).join(vars[key]), text || '');
  const prompt = fill(cfg.prompts[direction]);
  return {
    prompt,
    say: prompt,
    ends: (cfg.ends && cfg.ends[direction]) || null,
    items,
    order: sortedIds,
    explanation: fill(cfg.explain).split('{list}').join(sortedIds.map(id => items.find(i => i.id === id).label).join(' → '))
  };
}

const ORDER_BUILDERS = {
  numbers(data, cfg, level) {
    const direction = level.directions[randomInt(0, level.directions.length - 1)];
    const values = new Set();
    while (values.size < level.count) values.add(randomInt(level.min, level.max));
    const sorted = Array.from(values).sort((a, b) => (direction === 'asc' ? a - b : b - a));
    const items = sorted.map(n => ({
      id: String(n),
      label: n.toLocaleString('es-ES'),
      html: `<span class="order-num">${n.toLocaleString('es-ES')}</span>`,
      aria: n.toLocaleString('es-ES')
    }));
    return orderRound(cfg, direction, items, sorted.map(String));
  },

  sizes(data, cfg, level, courseId) {
    const direction = level.directions[randomInt(0, level.directions.length - 1)];
    const pool = (data.objects || []).filter(o => isAvailableFor(o, courseId));
    const object = pool[randomInt(0, pool.length - 1)];
    const levels = Cole.shuffle(Array.from({ length: cfg.sizeLevels }, (_, i) => i + 1)).slice(0, level.count);
    levels.sort((a, b) => (direction === 'asc' ? a - b : b - a));
    const items = levels.map(size => ({
      id: String(size),
      label: `${object.label} ${size}`,
      html: resolveTokens(`<span class="size-item size-${size}">${object.img}</span>`),
      aria: `${object.label}, tamaño ${size} de ${cfg.sizeLevels}`
    }));
    return orderRound(cfg, direction, items, levels.map(String), { plural: object.plural });
  },

  words(data, cfg, level, courseId) {
    const direction = level.directions ? level.directions[randomInt(0, level.directions.length - 1)] : 'asc';
    const pool = (data.words || []).filter(w => isAvailableFor(w, courseId)).map(w => ({ ...w, key: normalizeWord(w.word) }));
    const [minShared, maxShared] = level.shared || [0, 0];
    let chosen = null;
    for (let k = randomInt(minShared, maxShared); k >= 0 && !chosen; k--) {
      if (k === 0) {
        const letters = new Set();
        const picked = Cole.shuffle(pool).filter(w => !letters.has(w.key[0]) && letters.add(w.key[0])).slice(0, level.count);
        if (picked.length === level.count) chosen = picked;
      } else {
        const groups = {};
        pool.filter(w => w.key.length > k).forEach(w => { (groups[w.key.slice(0, k)] = groups[w.key.slice(0, k)] || []).push(w); });
        const fits = Object.values(groups).filter(g => g.length >= level.count);
        if (fits.length) chosen = Cole.shuffle(fits[randomInt(0, fits.length - 1)]).slice(0, level.count);
      }
    }
    const sorted = chosen.slice().sort((a, b) => (direction === 'asc' ? 1 : -1) * (a.key < b.key ? -1 : a.key > b.key ? 1 : 0));
    const items = sorted.map(w => ({
      id: w.key,
      label: w.word,
      html: `<span class="order-word">${w.word}</span>`,
      aria: w.word
    }));
    return orderRound(cfg, direction, items, sorted.map(w => w.key));
  },

  /**
   * Viñetas de una historia (data.sequences[]): se eligen level.count pasos,
   * siempre el primero y el último, sin repetir historia en la partida (state.used).
   * Con level.connectors la explicación se cuenta con primero, después... por último.
   */
  sequence(data, cfg, level, courseId, state = {}) {
    const pool = (data.sequences || []).filter(s => isAvailableFor(s, courseId) && s.steps.length >= level.count);
    state.used = state.used || new Set();
    let fresh = pool.filter(s => !state.used.has(s.id));
    if (!fresh.length) { state.used.clear(); fresh = pool; }
    const story = fresh[randomInt(0, fresh.length - 1)];
    state.used.add(story.id);
    const last = story.steps.length - 1;
    const middle = Cole.shuffle(Array.from({ length: last - 1 }, (_, i) => i + 1)).slice(0, level.count - 2);
    const picked = [0, ...middle.sort((a, b) => a - b), last];
    const items = picked.map(index => {
      const step = story.steps[index];
      return {
        id: String(index),
        label: step.text,
        html: resolveTokens(`<span class="story-card"><span class="story-img">${step.img}</span><span class="story-text">${step.text}</span></span>`),
        aria: step.text
      };
    });
    const round = orderRound(cfg, 'asc', items, picked.map(String), { title: story.title });
    if (level.ends) round.ends = level.ends;
    if (level.connectors && cfg.connectors) {
      const c = cfg.connectors;
      const lower = text => text.charAt(0).toLowerCase() + text.slice(1);
      const parts = items.map((item, i) => {
        if (i === 0) return `${c.first} ${lower(item.label)}`;
        if (i === items.length - 1) return `y ${c.last} ${lower(item.label)}`;
        return `${c.middle[(i - 1) % c.middle.length]} ${lower(item.label)}`;
      });
      round.explanation = `${parts.slice(0, -1).join(', ')} ${parts[parts.length - 1]}.`;
    }
    return round;
  },

  /**
   * Letras desordenadas de una palabra (data.words[] con word e img) para escribirla
   * en orden. Las letras repetidas comparten id, así que cualquiera de ellas vale.
   * Se entregan ya desordenadas (keepOrder) y nunca en el orden de la palabra.
   * level.upper muestra MAYÚSCULAS; no se repite palabra en la partida (state.used).
   */
  letters(data, cfg, level, courseId, state = {}) {
    const pool = (data.words || []).filter(w => isAvailableFor(w, courseId));
    state.used = state.used || new Set();
    let fresh = pool.filter(w => !state.used.has(w.word));
    if (!fresh.length) { state.used.clear(); fresh = pool; }
    const entry = fresh[randomInt(0, fresh.length - 1)];
    state.used.add(entry.word);
    const word = level.upper ? entry.word.toLocaleUpperCase('es-ES') : entry.word;
    const letters = Array.from(word);
    let scrambled = letters;
    for (let attempt = 0; attempt < 20 && scrambled.join('') === word; attempt++) scrambled = Cole.shuffle(letters);
    if (scrambled.join('') === word) scrambled = letters.slice(1).concat(letters[0]);
    const items = scrambled.map(letter => ({
      id: letter,
      label: letter,
      html: `<span class="order-letter">${letter}</span>`,
      aria: `Letra ${letter}`
    }));
    const vars = { word: entry.word, Word: entry.word.charAt(0).toUpperCase() + entry.word.slice(1), list: letters.join('-') };
    const round = orderRound(cfg, 'asc', items, letters, vars);
    if (cfg.say) round.say = Object.keys(vars).reduce((acc, key) => acc.split(`{${key}}`).join(vars[key]), cfg.say);
    round.visual = resolveTokens(`<span class="big-emoji">${entry.img}</span>`);
    round.keepOrder = true;
    return round;
  }
};

function generateOrderRounds(data, count, courseId) {
  const cfg = (data.config && data.config.order) || {};
  const build = ORDER_BUILDERS[cfg.kind];
  if (!build) throw new Error(`config.order.kind desconocido: ${cfg.kind}`);
  const level = orderLevel(cfg, courseId);
  if (!level) throw new Error(`config.order sin nivel para el curso ${courseId}`);
  const state = {};
  return Array.from({ length: count }, () => build(data, cfg, level, courseId, state));
}

/* ==========================================================================
   ¿Qué hora es? (QuizEngine, config.clock). Rondas generadas: un reloj analógico
   ({clock:h:m}) y la hora escrita en opciones. Las palabras ("en punto", "y media"...)
   y la dificultad por curso (minutos permitidos, nº de opciones) viven en el JSON.
   ========================================================================== */

function clockText(cfg, hours, minutes) {
  const w = cfg.words;
  const spoken = minutes > 30 ? (hours % 12) + 1 : hours;
  const hour = spoken === 1 ? w.hourOne : w.hour.split('{h}').join(spoken);
  const fixed = { 0: w.oclock, 15: w.quarter, 30: w.half, 45: w.quarterTo }[minutes];
  const phrase = fixed || (minutes < 30 ? w.plus : w.minus).split('{n}').join(w.numbers[String(minutes < 30 ? minutes : 60 - minutes)]);
  return `${hour} ${phrase}`;
}

function generateClockRounds(data, count, courseId) {
  const cfg = data.config.clock;
  const level = (cfg.byCourse && cfg.byCourse[courseId]) || cfg.default;
  if (!level) throw new Error(`config.clock sin nivel para el curso ${courseId}`);
  const used = new Set();
  const rounds = [];

  for (let i = 0; i < count; i++) {
    let hours, minutes, key;
    for (let attempt = 0; attempt < 20; attempt++) {
      hours = randomInt(1, 12);
      minutes = level.minutes[randomInt(0, level.minutes.length - 1)];
      key = `${hours}:${minutes}`;
      if (!used.has(key)) break;
    }
    used.add(key);
    const correct = clockText(cfg, hours, minutes);
    // Errores típicos: cambiar las agujas, equivocarse de hora, de minutos o de lado
    const swapped = [(minutes / 5) || 12, (hours * 5) % 60];
    const candidates = [
      clockText(cfg, swapped[0], swapped[1]),
      clockText(cfg, (hours % 12) + 1, minutes),
      clockText(cfg, ((hours + 10) % 12) + 1, minutes),
      clockText(cfg, hours, (minutes + 30) % 60),
      clockText(cfg, hours, minutes === 0 ? 30 : 0),
      clockText(cfg, hours, level.minutes.includes(minutes + 15) ? minutes + 15 : (minutes + 45) % 60)
    ];
    const distractors = Cole.shuffle(Array.from(new Set(candidates.filter(text => text !== correct)))).slice(0, level.options - 1);
    const prompt = cfg.prompt;
    rounds.push({
      prompt,
      say: cfg.say || prompt,
      visual: resolveTokens(`<div class="clock-visual">{clock:${hours}:${minutes}}</div>`),
      options: Cole.shuffle([{ label: correct, correct: true }, ...distractors.map(label => ({ label }))]),
      explanation: cfg.explain.split('{n}').join(minutes / 5 || 12).split('{time}').join(correct.charAt(0).toLowerCase() + correct.slice(1))
    });
  }
  return rounds;
}

/* ==========================================================================
   Emparejar pares de texto (MatchEngine, config.match.kind = "pairs").
   data.pairs[] = { id, mode, item, target, courses? }; cada modo tiene su
   enunciado en config.match.modes y la dificultad por curso en byCourse
   ({ items, targets, modes }). Los destinos de una ronda son siempre distintos.
   ========================================================================== */

function pairTargetId(target) {
  return normalizeWord(target).replace(/[^a-z0-9]+/g, '_');
}

function generatePairRounds(data, count, courseId) {
  const cfg = data.config.match;
  const level = (cfg.byCourse && cfg.byCourse[courseId]) || cfg.default;
  if (!level) throw new Error(`config.match sin nivel para el curso ${courseId}`);
  const available = (data.pairs || []).filter(pair => isAvailableFor(pair, courseId));
  const used = new Set();
  const rounds = [];

  for (let i = 0; i < count; i++) {
    const mode = level.modes[randomInt(0, level.modes.length - 1)];
    const pool = available.filter(pair => pair.mode === mode);
    const chosen = [];
    const targets = new Set();
    const ordered = Cole.shuffle(pool).sort((a, b) => (used.has(a.id) ? 1 : 0) - (used.has(b.id) ? 1 : 0));
    for (const pair of ordered) {
      if (chosen.length === level.items) break;
      if (targets.has(pair.target)) continue;
      chosen.push(pair);
      targets.add(pair.target);
    }
    chosen.forEach(pair => used.add(pair.id));
    const extras = [];
    for (const pair of Cole.shuffle(pool)) {
      if (chosen.length + extras.length >= level.targets) break;
      if (targets.has(pair.target)) continue;
      extras.push(pair);
      targets.add(pair.target);
    }
    const text = cfg.modes[mode];
    rounds.push({
      prompt: text.prompt,
      say: text.say || text.prompt,
      items: chosen.map(pair => ({
        id: pair.id,
        html: `<span class="opt-label">${pair.item}</span>`,
        aria: pair.item,
        target: pairTargetId(pair.target)
      })),
      targets: chosen.concat(extras).map(pair => ({
        id: pairTargetId(pair.target),
        html: `<span class="opt-label">${pair.target}</span>`,
        aria: pair.target
      })),
      explanation: chosen.map(pair => `${pair.item}: ${pair.target}`).join('. ') + '.'
    });
  }
  return rounds;
}

/* ==========================================================================
   Emociones (MatchEngine, config.match.kind = 'emotions').
   data.emotions[] = { id, label, img, courses? } son los destinos y
   data.entities[] = { id, label, img, emotion, also?, courses? } las situaciones.
   `also` lista otras emociones que también serían razonables para la situación:
   esas emociones no aparecen como destino en la misma ronda, para que cada
   situación tenga una sola respuesta clara. Dificultad en config.match.byCourse
   ({ items, targets }).
   ========================================================================== */

function generateEmotionRounds(data, count, courseId) {
  const cfg = data.config.match;
  const level = (cfg.byCourse && cfg.byCourse[courseId]) || cfg.default;
  if (!level) throw new Error(`config.match sin nivel para el curso ${courseId}`);
  const emotions = (data.emotions || []).filter(e => isAvailableFor(e, courseId));
  const emotionIds = new Set(emotions.map(e => e.id));
  const byEmotion = {};
  (data.entities || [])
    .filter(s => emotionIds.has(s.emotion) && isAvailableFor(s, courseId))
    .forEach(s => { (byEmotion[s.emotion] = byEmotion[s.emotion] || []).push(s); });
  const used = new Set();
  const rounds = [];

  // preferFresh: solo situaciones que aún no han salido en la partida; si no hay forma, se repiten
  const buildRound = preferFresh => {
    const chosen = [];
    const picked = new Set();
    const blocked = new Set();
    for (const emotion of Cole.shuffle(emotions)) {
      if (chosen.length === level.items) break;
      if (blocked.has(emotion.id) || !byEmotion[emotion.id]) continue;
      const fits = byEmotion[emotion.id].filter(s => !(s.also || []).some(id => picked.has(id)));
      const pool = preferFresh ? fits.filter(s => !used.has(s.id)) : fits;
      if (!pool.length) continue;
      const situation = pool[Math.floor(Math.random() * pool.length)];
      chosen.push({ situation, emotion });
      picked.add(emotion.id);
      (situation.also || []).forEach(id => blocked.add(id));
    }
    if (chosen.length < level.items) return null;
    const extras = Cole.shuffle(emotions.filter(e => !picked.has(e.id) && !blocked.has(e.id)))
      .slice(0, level.targets - level.items);
    if (chosen.length + extras.length < level.targets) return null;
    return { chosen, extras };
  };

  for (let i = 0; i < count; i++) {
    let built = null;
    for (let attempt = 0; attempt < 200 && !built; attempt++) built = buildRound(attempt < 100);
    if (!built) throw new Error(`Emociones: no se puede montar una ronda de ${courseId}`);
    built.chosen.forEach(({ situation }) => used.add(situation.id));
    rounds.push({
      prompt: cfg.prompt,
      say: cfg.say || cfg.prompt,
      items: built.chosen.map(({ situation, emotion }) => ({
        id: situation.id,
        html: resolveTokens(`<span class="opt-emoji">${situation.img}</span><span class="opt-label">${situation.label}</span>`),
        aria: situation.label,
        target: emotion.id
      })),
      targets: built.chosen.map(c => c.emotion).concat(built.extras).map(emotion => ({
        id: emotion.id,
        html: resolveTokens(`<span class="opt-emoji">${emotion.img}</span><span class="opt-label">${emotion.label}</span>`),
        aria: emotion.label
      })),
      explanation: built.chosen.map(({ situation, emotion }) => `${situation.label}: ${emotion.label.toLowerCase()}`).join('. ') + '.'
    });
  }
  return rounds;
}

/* ==========================================================================
   El intruso (QuizEngine, config.oddOneOut). data.categories[] =
   { id, label (plural), group, courses?, members: [{ label, img }] }.
   Cada ronda: N-1 miembros de una categoría y 1 de otra. La dificultad por curso
   está en config.oddOneOut.byCourse ({ options, distance: far|near|mixed }):
   far = otra familia (group distinto), near = misma familia (group igual).
   ========================================================================== */

function generateOddRounds(data, count, courseId) {
  const cfg = data.config.oddOneOut;
  const level = (cfg.byCourse && cfg.byCourse[courseId]) || cfg.default;
  if (!level) throw new Error(`config.oddOneOut sin nivel para el curso ${courseId}`);
  const categories = (data.categories || []).filter(c => isAvailableFor(c, courseId) && c.members.length >= level.options - 1);
  const option = (member, correct) => ({
    html: `<span class="opt-emoji">${resolveTokens(member.img)}</span><span class="opt-label">${member.label}</span>`,
    aria: member.label,
    ...(correct ? { correct: true } : {})
  });
  const usedOdd = new Set();
  const rounds = [];

  for (let i = 0; i < count; i++) {
    const distance = level.distance === 'mixed' ? (Math.random() < 0.5 ? 'near' : 'far') : level.distance;
    const candidatesFor = category => categories.filter(other => other !== category && (distance === 'near') === (other.group === category.group));
    const main = Cole.shuffle(categories).find(category => candidatesFor(category).length) || categories[0];
    const candidates = candidatesFor(main);
    const odd = Cole.shuffle(candidates.length ? candidates : categories.filter(other => other !== main))[0];
    const oddMembers = Cole.shuffle(odd.members);
    const oddMember = oddMembers.find(m => !usedOdd.has(`${odd.id}/${m.label}`)) || oddMembers[0];
    usedOdd.add(`${odd.id}/${oddMember.label}`);
    const same = Cole.shuffle(main.members).slice(0, level.options - 1);
    const prompt = cfg.prompts[randomInt(0, cfg.prompts.length - 1)];
    const lower = same.map(m => m.label.charAt(0).toLowerCase() + m.label.slice(1));
    const list = lower.length > 1 ? `${lower.slice(0, -1).join(', ')} y ${lower[lower.length - 1]}` : lower[0];
    const explanation = cfg.explain.split('{odd}').join(oddMember.label).split('{category}').join(main.label)
      .split('{list}').join(list)
      .split('{others}').join(level.options === 3 ? 'los otros dos' : 'los otros tres');
    rounds.push({
      prompt,
      say: prompt,
      options: Cole.shuffle([...same.map(m => option(m, false)), option(oddMember, true)]),
      explanation
    });
  }
  return rounds;
}

/* ==========================================================================
   Series numéricas (QuizEngine, config.sequence). Cada curso define en el JSON una
   lista de patrones (byCourse[curso].patterns) con sus rangos; el generador crea la
   serie, oculta el siguiente término o uno intermedio y ofrece 4 valores.
   Para un tipo de serie nuevo: añade su función a SEQUENCE_KINDS y a SEQUENCE_PRIMES
   si procede; sus textos van en config.sequence.explain.
   ========================================================================== */

const SEQUENCE_PRIMES = [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47, 53, 59, 61, 67, 71, 73, 79, 83, 89, 97];

function pickOne(list) {
  return list[randomInt(0, list.length - 1)];
}

function pickInRange(range) {
  return randomInt(range[0], range[1]);
}

/**
 * Cada tipo devuelve { terms, vars } o null si con esos parámetros no cabe.
 * vars: valores para las plantillas de explicación.
 */
const SEQUENCE_KINDS = {
  add(p, n) {
    const step = pickOne(p.step);
    const start = pickInRange(p.start);
    return { terms: Array.from({ length: n }, (_, i) => start + i * step), vars: { step } };
  },
  sub(p, n) {
    const step = pickOne(p.step);
    const start = pickInRange(p.start);
    return { terms: Array.from({ length: n }, (_, i) => start - i * step), vars: { step } };
  },
  parity(p, n) {
    const parity = pickOne(p.parity || ['even', 'odd']);
    let start = pickInRange(p.start);
    if ((start % 2 === 0) !== (parity === 'even')) start += 1;
    return { terms: Array.from({ length: n }, (_, i) => start + 2 * i), vars: { parity: parity === 'even' ? 'pares' : 'impares' } };
  },
  multiples(p, n) {
    const factor = pickOne(p.factor);
    const from = pickInRange(p.from || [1, 3]);
    return { terms: Array.from({ length: n }, (_, i) => factor * (from + i)), vars: { factor } };
  },
  mul(p, n) {
    const ratio = pickOne(p.ratio);
    const start = pickInRange(p.start);
    return { terms: Array.from({ length: n }, (_, i) => start * ratio ** i), vars: { ratio } };
  },
  div(p, n) {
    const ratio = pickOne(p.ratio);
    const unit = pickInRange(p.unit || [1, 5]);
    return { terms: Array.from({ length: n }, (_, i) => unit * ratio ** (n - 1 - i)), vars: { ratio } };
  },
  growing(p, n) {
    const first = pickOne(p.first);
    const inc = pickOne(p.inc || [1]);
    const terms = [pickInRange(p.start)];
    const diffs = [];
    for (let i = 0; i < n - 1; i++) {
      const diff = first + i * inc;
      diffs.push(diff);
      terms.push(terms[i] + diff);
    }
    return { terms, vars: { diffs: diffs.join(', ') } };
  },
  alt(p, n) {
    const [a, b] = pickOne(p.steps);
    const terms = [pickInRange(p.start)];
    for (let i = 0; i < n - 1; i++) terms.push(terms[i] + (i % 2 === 0 ? a : b));
    return { terms, vars: { a: Math.abs(a), b: Math.abs(b), signA: a >= 0 ? 'plus' : 'minus', signB: b >= 0 ? 'plus' : 'minus' } };
  },
  squares(p, n) {
    const from = pickInRange(p.from);
    return { terms: Array.from({ length: n }, (_, i) => (from + i) ** 2), vars: {} };
  },
  cubes(p, n) {
    const from = pickInRange(p.from);
    return { terms: Array.from({ length: n }, (_, i) => (from + i) ** 3), vars: {} };
  },
  triangular(p, n) {
    const from = pickInRange(p.from);
    return { terms: Array.from({ length: n }, (_, i) => ((from + i) * (from + i + 1)) / 2), vars: {} };
  },
  fibonacci(p, n) {
    const [a, b] = pickOne(p.seeds);
    const terms = [a, b];
    while (terms.length < n) terms.push(terms[terms.length - 1] + terms[terms.length - 2]);
    return { terms, vars: {} };
  },
  primes(p, n) {
    const index = pickInRange(p.index);
    const terms = SEQUENCE_PRIMES.slice(index, index + n);
    return terms.length === n ? { terms, vars: {} } : null;
  }
};

/** Valores plausibles pero erróneos: primero los típicos del tipo de serie, luego genéricos. */
function sequenceDistractors(kind, terms, hiddenIndex, min) {
  const answer = terms[hiddenIndex];
  const before = terms[hiddenIndex - 1];
  const before2 = terms[hiddenIndex - 2];
  const after = terms[hiddenIndex + 1];
  const typical = [];
  if (kind === 'parity') typical.push(answer + 1, answer - 1, answer + 3);
  if (kind === 'primes') typical.push(before + 2, answer - 1, answer + 1, answer + 2 === answer ? 0 : answer + 4);
  if (kind === 'mul' && before2 !== undefined) typical.push(before + (before - before2), answer + 1, answer * 2);
  if (kind === 'div' && before2 !== undefined) typical.push(before - (before2 - before), answer - 1, answer + 1);
  if (kind === 'fibonacci' && before !== undefined) typical.push(before * 2, answer + 1, answer - 1);
  if (before !== undefined) typical.push(before);
  if (after !== undefined) typical.push(after);
  typical.push(answer + 1, answer - 1, answer + 2, answer - 2);
  if (Math.abs(answer) >= 20) typical.push(answer + 10, answer - 10);
  const valid = value => Number.isInteger(value) && value >= min && value !== answer;
  const picked = [];
  const take = value => { if (valid(value) && !picked.includes(value)) picked.push(value); };
  const head = typical.slice(0, 3 + (kind === 'parity' || kind === 'primes' ? 1 : 0));
  Cole.shuffle(head).forEach(take);
  Cole.shuffle(typical).forEach(take);
  for (let k = 1; picked.length < 3 && k < 50; k++) { take(answer + k); take(answer - k); }
  return picked.slice(0, 3);
}

function formatSequenceNumber(value) {
  return value.toLocaleString('es-ES');
}

function generateSequenceRounds(data, count, courseId) {
  const cfg = data.config.sequence;
  const level = (cfg.byCourse && cfg.byCourse[courseId]) || cfg.default;
  if (!level) throw new Error(`config.sequence sin nivel para el curso ${courseId}`);
  const rounds = [];
  const seen = new Set();

  for (let i = 0; i < count; i++) {
    let built = null;
    for (let attempt = 0; attempt < 200 && !built; attempt++) {
      const pattern = pickOne(level.patterns);
      const length = pattern.length || 5;
      const made = SEQUENCE_KINDS[pattern.kind](pattern, length);
      const max = pattern.max || level.max;
      const min = pattern.min !== undefined ? pattern.min : 0;
      if (!made || made.terms.some(t => t > max || t < min)) continue;
      const hide = pickOne(pattern.hide || level.hide || ['next']);
      const hiddenIndex = hide === 'next' ? length - 1 : randomInt(1, length - 2);
      const key = `${pattern.kind}:${made.terms.join(',')}:${hiddenIndex}`;
      if (seen.has(key) && attempt < 150) continue;
      built = { pattern, made, hide, hiddenIndex, key, min };
    }
    if (!built) throw new Error(`config.sequence: no se pudo generar una serie para ${courseId}`);
    seen.add(built.key);
    const { pattern, made, hide, hiddenIndex, min } = built;
    const answer = made.terms[hiddenIndex];
    const distractors = sequenceDistractors(pattern.kind, made.terms, hiddenIndex, min);
    const shown = made.terms.map((t, index) => (index === hiddenIndex ? null : t));
    const listText = shown.map(t => (t === null ? cfg.words.blank : formatSequenceNumber(t))).join(', ');
    const fullText = made.terms.map(formatSequenceNumber).join(', ');
    const chips = shown.map(t => (t === null
      ? '<span class="seq-n seq-n--blank">?</span>'
      : `<span class="seq-n">${formatSequenceNumber(t)}</span>`)).join('<span class="seq-sep" aria-hidden="true">,</span>');
    const prompt = cfg.prompts[hide];
    const vars = { ...made.vars, answer: formatSequenceNumber(answer), full: fullText };
    if (made.vars.signA) {
      vars.rule1 = cfg.words[made.vars.signA].split('{n}').join(made.vars.a);
      vars.rule2 = cfg.words[made.vars.signB].split('{n}').join(made.vars.b);
    }
    const explanation = Object.keys(vars).reduce((text, name) => text.split(`{${name}}`).join(vars[name]), cfg.explain[pattern.kind]);
    rounds.push({
      prompt,
      say: `${listText}. ${prompt}`,
      visual: `<div class="seq" role="img" aria-label="${listText}">${chips}</div>`,
      options: Cole.shuffle([{ label: formatSequenceNumber(answer), correct: true }, ...distractors.map(value => ({ label: formatSequenceNumber(value) }))]),
      explanation,
      meta: { kind: pattern.kind, terms: made.terms, hiddenIndex, answer }
    });
  }
  return rounds;
}

/* ==========================================================================
   Cálculo mental (QuizEngine, config.calculo). Cada curso declara en el JSON sus
   tipos de operación (byCourse[curso].ops) con sus rangos; el generador crea la
   operación, la respuesta y tres distractores cercanos (±1, ±10, error típico de
   llevada, orden de las operaciones...). Los decimales se calculan como enteros
   escalados (scale: 10 décimas, 100 centésimas) para no arrastrar errores de coma.
   Para un tipo nuevo: añade su función a CALC_KINDS y sus textos a config.calculo.
   ========================================================================== */

function pickStep(range, step = 1) {
  const lo = Math.ceil(range[0] / step), hi = Math.floor(range[1] / step);
  return hi < lo ? null : randomInt(lo, hi) * step;
}

function calcDigits(n) {
  return String(n).split('').reverse().map(Number);
}

/** Hay llevada en alguna cifra (strict=false) o en las unidades (strict=true). */
function calcCarries(a, b, unitsOnly) {
  const da = calcDigits(a), db = calcDigits(b);
  const len = unitsOnly ? 1 : Math.max(da.length, db.length);
  for (let i = 0; i < len; i++) if ((da[i] || 0) + (db[i] || 0) >= 10) return true;
  return false;
}

function calcBorrows(a, b, unitsOnly) {
  const da = calcDigits(a), db = calcDigits(b);
  const len = unitsOnly ? 1 : da.length;
  for (let i = 0; i < len; i++) if ((da[i] || 0) < (db[i] || 0)) return true;
  return false;
}

/** Suma sin llevar: el error típico de olvidar la llevada (8 + 7 = 5, 38 + 45 = 73). */
function calcSumNoCarry(a, b) {
  const da = calcDigits(a), db = calcDigits(b);
  const len = Math.max(da.length, db.length);
  let out = 0;
  for (let i = len - 1; i >= 0; i--) out = out * 10 + (((da[i] || 0) + (db[i] || 0)) % 10);
  return out;
}

/** Resta «el pequeño del grande» en cada cifra: el error típico de no pedir prestado (52 − 27 = 35). */
function calcSubNoBorrow(a, b) {
  const da = calcDigits(a), db = calcDigits(b);
  let out = 0;
  for (let i = da.length - 1; i >= 0; i--) out = out * 10 + Math.abs((da[i] || 0) - (db[i] || 0));
  return out;
}

/**
 * Error típico con decimales: operar las cifras sin alinear la coma
 * (0,5 + 0,25 = 0,30 porque «5 + 25 = 30»). Valores en centésimas.
 */
function calcMisaligned(a, b, sign) {
  const out = [];
  if (a % 10 === 0 && b % 10 !== 0) out.push(a / 10 + sign * b);
  if (b % 10 === 0 && a % 10 !== 0) out.push(a + sign * (b / 10));
  return out;
}

function calcGcd(a, b) {
  return b ? calcGcd(b, a % b) : a;
}

/**
 * Cada tipo devuelve { key, show, say, answer, explain, vars, typical } o null si no cabe.
 *  - show/say: claves de plantilla de config.calculo.show / say (o texto directo en expr/spoken)
 *  - typical: distractores típicos del tipo (en la misma escala que answer)
 */
const CALC_KINDS = {
  add(p) {
    const step = p.step || 1;
    const a = pickStep(p.a, step), b = pickStep(p.b, step);
    if (a === null || b === null) return null;
    const answer = a + b;
    if (p.max && answer > p.max) return null;
    if (p.min && answer < p.min) return null;
    if (p.carry === true && !calcCarries(a / step, b / step, true)) return null;
    if (p.carry === false && calcCarries(a / step, b / step, false)) return null;
    const fill = (10 - (a % 10)) % 10;
    const bridge = !p.scale && step === 1 && a < 100 && b < 10 && fill > 0 && b > fill;
    return {
      key: `${a}+${b}`, op: [a, 'plus', b], answer,
      explain: p.scale ? 'decimal' : bridge ? 'addBridge' : 'add',
      vars: { a, b, fill, ten: a + fill, rest: b - fill },
      typical: p.scale ? (p.scale === 100 ? calcMisaligned(a, b, 1) : []) : [calcSumNoCarry(a, b), answer + 10, answer - 10]
    };
  },
  sub(p) {
    const step = p.step || 1;
    const a = pickStep(p.a, step), b = pickStep(p.b, step);
    if (a === null || b === null) return null;
    const answer = a - b;
    if (answer < (p.min || 0)) return null;
    if (p.borrow === true && !calcBorrows(a / step, b / step, true)) return null;
    if (p.borrow === false && calcBorrows(a / step, b / step, false)) return null;
    const down = a % 10;
    const bridge = !p.scale && step === 1 && a < 100 && b < 10 && down > 0 && b > down;
    return {
      key: `${a}-${b}`, op: [a, 'minus', b], answer,
      explain: p.scale ? 'decimal' : bridge ? 'subBridge' : 'sub',
      vars: { a, b, down, ten: a - down, rest: b - down },
      typical: p.scale ? (p.scale === 100 ? calcMisaligned(a, b, -1) : []) : [calcSubNoBorrow(a, b), a + b, answer + 10, answer - 10]
    };
  },
  double(p) {
    const n = pickInRange(p.n);
    return { key: `2*${n}`, show: 'double', answer: 2 * n, explain: 'double', vars: { n }, typical: [n + 2, 2 * n + 10, 2 * n - 10, Math.floor(n / 2)] };
  },
  half(p) {
    const n = pickStep(p.n, 2);
    if (n === null) return null;
    return { key: `${n}/2`, show: 'half', answer: n / 2, explain: 'half', vars: { n }, typical: [n * 2, n / 2 + 10, n / 2 - 10, n - 2] };
  },
  mul(p) {
    const step = p.step || 1;
    const a = pickStep(p.a, step), b = pickInRange(p.b);
    if (a === null) return null;
    const answer = a * b;
    const tens = a % 10 === 0 && a >= 10;
    return {
      key: `${a}*${b}`, op: [a, 'times', b], answer,
      explain: tens ? 'mulTens' : 'mul',
      vars: { a, b, a0: a / 10, small: (a / 10) * b },
      typical: tens ? [answer * 10, answer / 10, answer + 10, answer - 10] : [answer + a, answer - a, answer + b, a + b]
    };
  },
  div(p) {
    const b = pickInRange(p.divisor), q = pickInRange(p.quotient);
    const a = b * q;
    return { key: `${a}:${b}`, op: [a, 'divide', b], answer: q, explain: 'div', vars: { a, b }, typical: [q + 1, q - 1, q + 2, b] };
  },
  mul10(p) {
    const by = pickOne(p.by), n = pickInRange(p.n);
    const zeros = String(by).length - 1;
    const others = [10, 100, 1000].filter(x => x !== by).map(x => n * x);
    return { key: `${n}*${by}`, op: [n, 'times', by], answer: n * by, explain: 'mul10', vars: { n, by, zeros }, typical: [...others, n + by] };
  },
  div10(p) {
    const by = pickOne(p.by), q = pickInRange(p.q);
    const a = q * by, zeros = String(by).length - 1;
    const others = [10, 100, 1000].filter(x => x !== by && a % x === 0).map(x => a / x);
    return { key: `${a}:${by}`, op: [a, 'divide', by], answer: q, explain: 'div10', vars: { a, by, zeros }, typical: [...others, a * by, q + 10] };
  },
  fraction(p) {
    const [num, den] = pickOne(p.fractions);
    const n = pickStep(p.n, den);
    if (n === null) return null;
    const unit = n / den, answer = unit * num;
    return {
      key: `${num}/${den}*${n}`, show: 'fraction', answer,
      explain: num === 1 ? 'fractionUnit' : 'fraction',
      vars: { num, den, n, unit },
      typical: [unit, n - answer, n * num, answer + num, answer + den].filter(x => x !== answer)
    };
  },
  percent(p) {
    const pct = pickOne(p.percents);
    const n = pickStep(p.n, 100 / calcGcd(pct, 100));
    if (n === null) return null;
    const answer = (n * pct) / 100;
    const others = [10, 20, 25, 50, 75].filter(x => x !== pct && (n * x) % 100 === 0).map(x => (n * x) / 100);
    return { key: `${pct}%${n}`, show: 'percent', answer, explain: 'percent', vars: { p: pct, n }, typical: [...others, n - answer, answer + 10] };
  },
  combo(p) {
    const form = pickOne(p.forms);
    const a = pickInRange(p.a), b = pickInRange(p.b), c = pickInRange(p.c);
    let op, answer, wrong, first, second, explain = 'combo';
    if (form === 'a+bxc') { op = [a, 'plus', b, 'times', c]; answer = a + b * c; wrong = (a + b) * c; first = [b, 'times', c, b * c]; second = [a, 'plus', b * c, answer]; }
    else if (form === 'axb+c') { op = [a, 'times', b, 'plus', c]; answer = a * b + c; wrong = a * (b + c); first = [a, 'times', b, a * b]; second = [a * b, 'plus', c, answer]; }
    else if (form === 'axb-c') { op = [a, 'times', b, 'minus', c]; answer = a * b - c; wrong = a * (b - c); first = [a, 'times', b, a * b]; second = [a * b, 'minus', c, answer]; }
    else if (form === 'a-bxc') { op = [a, 'minus', b, 'times', c]; answer = a - b * c; wrong = (a - b) * c; first = [b, 'times', c, b * c]; second = [a, 'minus', b * c, answer]; }
    else if (form === '(a+b)xc') { op = ['(', a, 'plus', b, ')', 'times', c]; answer = (a + b) * c; wrong = a + b * c; first = [a, 'plus', b, a + b]; second = [a + b, 'times', c, answer]; explain = 'comboParen'; }
    else if (form === '(a-b)xc') { op = ['(', a, 'minus', b, ')', 'times', c]; answer = (a - b) * c; wrong = a - b * c; first = [a, 'minus', b, a - b]; second = [a - b, 'times', c, answer]; explain = 'comboParen'; }
    else return null;
    if (answer < 0 || (form === '(a-b)xc' && a - b < 2)) return null;
    return { key: `${form}:${a},${b},${c}`, op, answer, explain, vars: { first, second }, typical: [wrong, answer + 10, answer - 10] };
  }
};

const CALC_SYMBOLS = { plus: '+', minus: '−', times: '×', divide: ':' };

function formatCalc(value, scale = 1) {
  return (value / scale).toLocaleString('es-ES', { maximumFractionDigits: 3 });
}

/** Distractores cercanos: primero los típicos del tipo, luego ±1, ±10 (o ±décima, ±unidad). */
function calcDistractors(made, scale, step) {
  const answer = made.answer;
  const small = scale > 1 ? step : 1;
  const near = scale > 1
    ? [answer + small, answer - small, answer + scale / 10, answer - scale / 10, answer + scale, answer - scale, answer + 2 * small, answer - 2 * small]
    : [answer + 1, answer - 1, answer + 10, answer - 10, answer + 2, answer - 2];
  const valid = v => Number.isInteger(v) && v >= 0 && v !== answer;
  const picked = [];
  const take = v => { if (valid(v) && !picked.includes(v)) picked.push(v); };
  Cole.shuffle((made.typical || []).slice(0, 2)).forEach(take);
  Cole.shuffle(near.slice(0, 4)).forEach(take);
  Cole.shuffle([...(made.typical || []), ...near]).forEach(take);
  for (let k = 1; picked.length < 3 && k < 100; k++) { take(answer + k * small); take(answer - k * small); }
  return Cole.shuffle(picked.slice(0, 3));
}

function fillCalc(text, vars) {
  return Object.keys(vars).reduce((t, name) => t.split(`{${name}}`).join(vars[name]), text);
}

function generateCalcRounds(data, count, courseId) {
  const cfg = data.config.calculo;
  const level = (cfg.byCourse && cfg.byCourse[courseId]) || cfg.default;
  if (!level) throw new Error(`config.calculo sin nivel para el curso ${courseId}`);
  const rounds = [];
  const seen = new Set();
  // Reparte los tipos de operación: recorre la lista barajada antes de repetir un tipo
  let order = [];

  for (let i = 0; i < count; i++) {
    if (!order.length) order = Cole.shuffle(level.ops.slice());
    const preferred = order.shift();
    let built = null;
    for (let attempt = 0; attempt < 300 && !built; attempt++) {
      const p = attempt < 100 ? preferred : pickOne(level.ops);
      const made = CALC_KINDS[p.kind](p);
      if (!made) continue;
      if (seen.has(made.key) && attempt < 250) continue;
      built = { p, made };
    }
    if (!built) throw new Error(`config.calculo: no se pudo generar una operación para ${courseId}`);
    const { p, made } = built;
    seen.add(made.key);
    const scale = p.scale || 1;
    const step = p.step || 1;
    const fmt = v => formatCalc(v, scale);
    const w = cfg.words;
    const vars = {};
    Object.keys(made.vars).forEach(k => {
      const v = made.vars[k];
      if (Array.isArray(v)) vars[k] = `${fmt(v[0])} ${CALC_SYMBOLS[v[1]]} ${fmt(v[2])} = ${fmt(v[3])}`;
      else vars[k] = ['num', 'den', 'zeros', 'p'].includes(k) ? String(v) : fmt(v);
    });
    vars.answer = fmt(made.answer);
    let expr, spoken;
    if (made.op) {
      expr = made.op.map(t => (typeof t === 'number' ? fmt(t) : CALC_SYMBOLS[t] || t)).join(' ').replace(/\( /g, '(').replace(/ \)/g, ')');
      spoken = made.op.map(t => (typeof t === 'number' ? fmt(t) : w[t])).join(' ');
    } else {
      expr = fillCalc(cfg.show[made.show], vars);
      spoken = fillCalc(w[made.show], vars);
    }
    if (made.show === 'fraction') {
      const frac = `<span class="calc-frac"><span>${made.vars.num}</span><span>${made.vars.den}</span></span>`;
      expr = fillCalc(cfg.show.fraction, { ...vars, frac });
      spoken = fillCalc(w.fraction, { ...vars, frac: w.fractions[`${made.vars.num}/${made.vars.den}`] });
    }
    if (made.vars.zeros !== undefined) vars.zeros = w.zeros[made.vars.zeros];
    if (made.show === 'percent') vars.part = w.percentParts[made.vars.p];
    if (p.scale) Object.assign(vars, { ai: String(made.vars.a), bi: String(made.vars.b), ri: String(made.answer), units: w.units[scale], sign: CALC_SYMBOLS[made.op[1]] });
    const answerLabel = fmt(made.answer);
    const distractors = calcDistractors(made, scale, step).map(fmt);
    const prompt = cfg.prompt;
    const say = fillCalc(cfg.say, { expr: spoken });
    rounds.push({
      prompt,
      say,
      visual: `<div class="calc" role="img" aria-label="${spoken.replace(/"/g, '')}"><span class="calc-expr">${expr}</span><span class="calc-eq" aria-hidden="true">=</span><span class="calc-blank">?</span></div>`,
      options: Cole.shuffle([{ label: answerLabel, correct: true }, ...distractors.map(label => ({ label }))]),
      explanation: fillCalc(cfg.explain[made.explain], vars),
      meta: { kind: p.kind, key: made.key, answer: made.answer / scale, scale }
    });
  }
  return rounds;
}

/* ==========================================================================
   Sopa de letras (WordSearchEngine, config.wordsearch). Cada ronda es un tema de
   data.themes con varias palabras escondidas en una cuadrícula. Tamaño, nº de
   palabras, longitudes, direcciones y uso de la Ñ por curso viven en el JSON.
   ========================================================================== */

const WORDSEARCH_DIRS = { E: [0, 1], S: [1, 0], SE: [1, 1], NE: [-1, 1], W: [0, -1], N: [-1, 0], NW: [-1, -1], SW: [1, -1] };
// Letras de relleno con frecuencias aproximadas del castellano (la Ñ se añade si el curso la usa)
const WORDSEARCH_FILL = 'AAAAAAEEEEEEOOOOOIIIIUUUSSSRRRNNNLLLDDTTTCCCMMPPBBGVYQHFZJX';

/** Forma de la palabra en la cuadrícula: mayúsculas sin tildes ni diéresis, conservando la Ñ. */
function wordSearchKey(word) {
  return String(word).toUpperCase().replace(/Ñ/g, '\u0001').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/\u0001/g, 'Ñ');
}

/**
 * Apariciones de una palabra en la cuadrícula en las 8 direcciones. Cada aparición es
 * su lista de celdas; un palíndromo leído al revés sobre las mismas celdas cuenta una vez.
 */
function wordSearchOccurrences(grid, key) {
  const n = grid.length, found = new Map();
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      if (grid[r][c] !== key[0]) continue;
      for (const [dr, dc] of Object.values(WORDSEARCH_DIRS)) {
        const er = r + dr * (key.length - 1), ec = c + dc * (key.length - 1);
        if (er < 0 || er >= n || ec < 0 || ec >= n) continue;
        let i = 1;
        while (i < key.length && grid[r + dr * i][c + dc * i] === key[i]) i++;
        if (i < key.length) continue;
        const cells = Array.from({ length: key.length }, (_, k) => [r + dr * k, c + dc * k]);
        const id = [`${r},${c}`, `${er},${ec}`].sort().join('|');
        if (!found.has(id)) found.set(id, cells);
      }
    }
  }
  return Array.from(found.values());
}

/**
 * Coloca las palabras (ya en forma de cuadrícula) y rellena el resto. Garantiza que cada
 * palabra aparece una sola vez. Devuelve null si no lo consigue.
 * @param {string[]} keys
 * @param {{size:number, directions:string[], enye?:boolean}} level
 * @param {Function} [rng] - generador de números en [0, 1); Math.random por defecto
 * @returns {{grid: string[][], placed: {key:string, cells:number[][]}[]}|null}
 */
function buildWordSearch(keys, level, rng = Math.random) {
  const n = level.size;
  const pick = list => list[Math.floor(rng() * list.length)];
  const fill = WORDSEARCH_FILL + (level.enye ? 'ÑÑ' : '');
  const dirs = level.directions.map(d => WORDSEARCH_DIRS[d]);
  const ordered = keys.slice().sort((a, b) => b.length - a.length);
  for (let attempt = 0; attempt < 80; attempt++) {
    const grid = Array.from({ length: n }, () => Array(n).fill(null));
    const placed = [];
    for (const key of ordered) {
      const byDir = dirs.map(([dr, dc]) => {
        const spots = [];
        for (let r = 0; r < n; r++) {
          for (let c = 0; c < n; c++) {
            const er = r + dr * (key.length - 1), ec = c + dc * (key.length - 1);
            if (er < 0 || er >= n || ec < 0 || ec >= n) continue;
            let shared = 0, fits = true;
            for (let i = 0; i < key.length && fits; i++) {
              const cell = grid[r + dr * i][c + dc * i];
              if (cell === null) continue;
              if (cell === key[i]) shared++; else fits = false;
            }
            if (fits && shared < key.length) spots.push([r, c, dr, dc]);
          }
        }
        return spots;
      }).filter(spots => spots.length);
      if (!byDir.length) break;
      const [r, c, dr, dc] = pick(pick(byDir));
      const cells = Array.from({ length: key.length }, (_, i) => [r + dr * i, c + dc * i]);
      cells.forEach(([y, x], i) => { grid[y][x] = key[i]; });
      placed.push({ key, cells });
    }
    if (placed.length < keys.length) continue;
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (grid[r][c] === null) grid[r][c] = pick(fill);
    if (keys.every(key => wordSearchOccurrences(grid, key).length === 1)) return { grid, placed };
  }
  return null;
}

function joinWordList(words) {
  return words.length > 1 ? `${words.slice(0, -1).join(', ')} y ${words[words.length - 1]}` : words.join('');
}

function generateWordSearchRounds(data, count, courseId) {
  const cfg = data.config.wordsearch;
  const level = (cfg.byCourse && cfg.byCourse[courseId]) || cfg.default;
  if (!level) throw new Error(`config.wordsearch sin nivel para el curso ${courseId}`);
  const fill = (text, vars) => Object.keys(vars).reduce((acc, k) => acc.split(`{${k}}`).join(vars[k]), text || '');
  const rounds = [];
  for (const theme of Cole.shuffle((data.themes || []).filter(t => isAvailableFor(t, courseId)))) {
    if (rounds.length >= count) break;
    const chosen = [];
    for (const w of Cole.shuffle(theme.words.filter(x => isAvailableFor(x, courseId)))) {
      if (chosen.length >= level.words) break;
      const key = wordSearchKey(w.word);
      const rev = key.split('').reverse().join('');
      if (key.length > level.size) continue;
      // ninguna palabra puede contener a otra (ni al revés): habría dos apariciones
      if (chosen.some(x => x.key.includes(key) || key.includes(x.key) || x.key.includes(rev) || rev.includes(x.key))) continue;
      chosen.push({ word: w.word, key });
    }
    if (chosen.length < level.words) continue;
    const built = buildWordSearch(chosen.map(x => x.key), level);
    if (!built) continue;
    const words = chosen
      .map(x => ({ word: x.word, key: x.key, label: x.word.toUpperCase(), cells: built.placed.find(p => p.key === x.key).cells }))
      .sort((a, b) => a.word.localeCompare(b.word, 'es'));
    const vars = { theme: theme.title, count: String(words.length) };
    const prompt = fill(cfg.prompt, vars);
    rounds.push({
      prompt,
      say: fill(cfg.say, vars),
      explanation: fill(cfg.explain, { list: joinWordList(words.map(w => w.word)), theme: theme.explain }),
      theme: { id: theme.id, title: theme.title, img: resolveTokens(theme.img || '') },
      size: level.size,
      grid: built.grid,
      words,
      texts: { found: cfg.found, wrong: cfg.wrong, hint: cfg.hint }
    });
  }
  if (rounds.length < count) throw new Error(`config.wordsearch: solo ${rounds.length} sopas para ${courseId} (se pedían ${count})`);
  return rounds;
}

/* ==========================================================================
   Sudoku (SudokuEngine, config.sudoku). Tablero resuelto aleatorio y se vacían
   casillas comprobando que la solución sigue siendo única. Tamaño, bloques,
   casillas vacías, nº de sudokus y lógica exigida por curso viven en el JSON.
   ========================================================================== */

/** Valores posibles (1..n) de la casilla (r, c) con lo que ya hay en el tablero. */
function sudokuCandidates(grid, r, c, box) {
  const n = grid.length, [br, bc] = box;
  const used = new Set();
  for (let i = 0; i < n; i++) { used.add(grid[r][i]); used.add(grid[i][c]); }
  const r0 = r - (r % br), c0 = c - (c % bc);
  for (let y = r0; y < r0 + br; y++) for (let x = c0; x < c0 + bc; x++) used.add(grid[y][x]);
  const out = [];
  for (let v = 1; v <= n; v++) if (!used.has(v)) out.push(v);
  return out;
}

/**
 * Cuenta soluciones (hasta `limit`) por backtracking, eligiendo siempre la casilla
 * con menos candidatos. Si `shuffle` se da, prueba los valores en orden aleatorio
 * y deja la primera solución escrita en `grid`.
 */
function sudokuSolve(grid, box, limit = 2, shuffle = null) {
  const n = grid.length;
  let best = null, bestCands = null;
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      if (grid[r][c]) continue;
      const cands = sudokuCandidates(grid, r, c, box);
      if (!cands.length) return 0;
      if (!bestCands || cands.length < bestCands.length) { best = [r, c]; bestCands = cands; }
    }
  }
  if (!best) return 1;
  const [r, c] = best;
  let count = 0;
  for (const v of shuffle ? shuffle(bestCands) : bestCands) {
    grid[r][c] = v;
    count += sudokuSolve(grid, box, limit - count, shuffle);
    if (count >= limit) {
      if (shuffle) return count; // conserva la solución encontrada
      break;
    }
    grid[r][c] = 0;
  }
  if (!shuffle || count < limit) grid[r][c] = 0;
  return count;
}

/**
 * ¿Se resuelve sin adivinar? 'naked': solo «único candidato» (una casilla con un único
 * número posible); 'singles': además «único lugar» (un número que solo cabe en una
 * casilla de su fila, columna o bloque).
 */
function sudokuSolvableBy(puzzle, box, logic) {
  const grid = puzzle.map(row => row.slice());
  const n = grid.length, [br, bc] = box;
  const units = [];
  for (let i = 0; i < n; i++) {
    units.push(Array.from({ length: n }, (_, k) => [i, k]));
    units.push(Array.from({ length: n }, (_, k) => [k, i]));
  }
  for (let r0 = 0; r0 < n; r0 += br) for (let c0 = 0; c0 < n; c0 += bc) {
    const cells = [];
    for (let y = r0; y < r0 + br; y++) for (let x = c0; x < c0 + bc; x++) cells.push([y, x]);
    units.push(cells);
  }
  for (;;) {
    let progress = false, empty = false;
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
      if (grid[r][c]) continue;
      empty = true;
      const cands = sudokuCandidates(grid, r, c, box);
      if (cands.length === 1) { grid[r][c] = cands[0]; progress = true; }
    }
    if (!empty) return true;
    if (!progress && logic === 'singles') {
      for (const unit of units) {
        for (let v = 1; v <= n; v++) {
          const spots = unit.filter(([r, c]) => !grid[r][c] && sudokuCandidates(grid, r, c, box).includes(v));
          if (spots.length === 1) { grid[spots[0][0]][spots[0][1]] = v; progress = true; }
        }
      }
    }
    if (!progress) return false;
  }
}

/**
 * Crea un sudoku de solución única.
 * @param {{size:number, box:number[], empty:number[], logic?:string}} level
 * @param {Function} [rng] - números en [0, 1); Math.random por defecto
 * @returns {{puzzle:number[][], solution:number[][]}|null} 0 = casilla vacía
 */
function buildSudoku(level, rng = Math.random) {
  const n = level.size, box = level.box;
  const shuffle = list => {
    const copy = list.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  };
  const [minEmpty, maxEmpty] = level.empty;
  for (let attempt = 0; attempt < 40; attempt++) {
    const solution = Array.from({ length: n }, () => Array(n).fill(0));
    sudokuSolve(solution, box, 1, shuffle);
    const target = minEmpty + Math.floor(rng() * (maxEmpty - minEmpty + 1));
    const puzzle = solution.map(row => row.slice());
    let emptied = 0;
    for (const idx of shuffle(Array.from({ length: n * n }, (_, i) => i))) {
      if (emptied >= target) break;
      const r = Math.floor(idx / n), c = idx % n;
      const keep = puzzle[r][c];
      puzzle[r][c] = 0;
      const unique = sudokuSolve(puzzle.map(row => row.slice()), box, 2) === 1;
      if (unique && (!level.logic || sudokuSolvableBy(puzzle, box, level.logic))) emptied++;
      else puzzle[r][c] = keep;
    }
    if (emptied >= minEmpty) return { puzzle, solution };
  }
  return null;
}

function generateSudokuRounds(data, courseId, rng = Math.random) {
  const cfg = data.config.sudoku;
  const level = (cfg.byCourse && cfg.byCourse[courseId]) || cfg.default;
  if (!level) throw new Error(`config.sudoku sin nivel para el curso ${courseId}`);
  const n = level.size;
  const symbols = level.symbols
    ? level.symbols.map(s => ({ html: resolveTokens(`<span class="sdk-symbol">${s.img}</span>`), label: s.label }))
    : null;
  const texts = symbols ? cfg.texts.symbols : cfg.texts.numbers;
  const fill = text => (text || '').split('{n}').join(String(n));
  // un único sudoku por partida salvo que config.roundCount diga otra cosa
  return Array.from({ length: (data.config && data.config.roundCount) || 1 }, () => {
    const built = buildSudoku(level, rng);
    if (!built) throw new Error(`config.sudoku: no se pudo generar un sudoku para ${courseId}`);
    return {
      prompt: fill(texts.prompt),
      say: fill(texts.say),
      explanation: fill(texts.explain),
      size: n,
      box: level.box.slice(),
      puzzle: built.puzzle,
      solution: built.solution,
      symbols,
      mistakesAllowed: level.mistakesAllowed || 0,
      showAvailable: !!level.showAvailable,
      texts: { wrong: fill(cfg.texts.wrong), hint: fill(cfg.texts.hint), idle: cfg.texts.idle, given: cfg.texts.given, conflict: texts.conflict }
    };
  });
}

/* ==========================================================================
   Mandalas (ColoringEngine, config.coloring). Cada mandala se construye a partir
   de parámetros (anillos, pétalos, forma, adornos): las secciones salen de la
   construcción, con simetría radial, sin huecos y con un id estable. Cada sección
   es un polígono, así que se puede medir su área y su grosor (tamaño para tocar).
   ========================================================================== */

const MANDALA_R = 96;   // radio exterior en el viewBox 0..200

/**
 * Contorno de un mandala como función radial: f(a) ∈ (0, 1] escala el radio en el
 * ángulo a (0 = arriba, sentido horario). Sin contorno, f = 1 (círculo).
 * outline: { type: 'polygon', sides, turn? } | { type: 'star', points, inner, turn? } | { type: 'scallop', bumps, depth, turn? }
 * turn: giro en fracciones del periodo (0 = un vértice/lóbulo arriba).
 * @returns {{ f: (a:number)=>number, corners: number[] }} corners: ángulos de las esquinas en [0, 2π)
 */
function mandalaOutline(outline) {
  const TAU = Math.PI * 2;
  if (!outline) return { f: () => 1, corners: [] };
  const mod = (x, m) => ((x % m) + m) % m;
  if (outline.type === 'scallop') {
    const n = outline.bumps, d = outline.depth, period = TAU / n, o = (outline.turn || 0) * period;
    const corners = Array.from({ length: n }, (_, k) => mod(o + (k + 0.5) * period, TAU));
    return { f: a => (1 - d) + d * Math.abs(Math.cos(n * (a - o) / 2)), corners };
  }
  // polígono o estrella: vértices (ángulo, radio) unidos por segmentos rectos
  const star = outline.type === 'star';
  const n = star ? outline.points : outline.sides, period = TAU / n, o = (outline.turn || 0) * period;
  const verts = star
    ? Array.from({ length: 2 * n }, (_, j) => [o + j * period / 2, j % 2 ? outline.inner : 1])
    : Array.from({ length: n }, (_, j) => [o + j * period, 1]);
  const half = star ? period / 2 : period;
  const f = a => {
    const t = mod(a - o, TAU), j = Math.min(verts.length - 1, Math.floor(t / half));
    const [a1, r1] = verts[j], [, r2] = verts[(j + 1) % verts.length];
    const u = t - j * half;   // ángulo desde el vértice j
    return r1 * r2 * Math.sin(half) / (r1 * Math.sin(u) + r2 * Math.sin(half - u));
  };
  return { f, corners: verts.map(([a]) => mod(a, TAU)) };
}

/**
 * Construye las secciones de un mandala.
 * def: { center: 0.2, rotation?: 0, outline?: {…}, rings: [{ radius: 0.5, petals: 6, shape: 'sector'|'wave'|'petal', width?: 0.8, twist?: 0.3, offset?: 0.5, dots?: true }] }
 * Con outline, cada anillo sigue la forma del contorno (cuadrado, estrella…) en lugar del círculo.
 * @returns {{ sections: {id, d, area, thickness}[] }}
 */
function buildMandala(def) {
  const C = 100, R = MANDALA_R, TAU = Math.PI * 2;
  const shape = mandalaOutline(def.outline);
  const pt = (r, a) => { const s = r * shape.f(a); return [C + s * Math.cos(a - Math.PI / 2), C + s * Math.sin(a - Math.PI / 2)]; };
  const arc = (r, a, b) => {
    const n = Math.max(2, Math.ceil(Math.abs(b - a) / (Math.PI / 48)));
    const angles = Array.from({ length: n + 1 }, (_, k) => a + (b - a) * k / n);
    // las esquinas del contorno se añaden como puntos para que queden afiladas
    const lo = Math.min(a, b), hi = Math.max(a, b);
    shape.corners.forEach(c => {
      for (let x = c + Math.ceil((lo - c) / TAU) * TAU; x < hi; x += TAU) if (x > lo) angles.push(x);
    });
    angles.sort((x, y) => (b >= a ? x - y : y - x));
    return angles.filter((x, i) => i === 0 || Math.abs(x - angles[i - 1]) > 1e-9).map(x => pt(r, x));
  };
  const curve = (f, from, to, n = 14) => Array.from({ length: n + 1 }, (_, k) => f(from + (to - from) * k / n));
  const area = poly => Math.abs(poly.reduce((s, [x, y], i) => { const [x2, y2] = poly[(i + 1) % poly.length]; return s + x * y2 - x2 * y; }, 0)) / 2;
  const perim = poly => poly.reduce((s, [x, y], i) => { const [x2, y2] = poly[(i + 1) % poly.length]; return s + Math.hypot(x2 - x, y2 - y); }, 0);
  const path = poly => `M${poly.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L')}Z`;
  const sections = [];
  const add = (poly, hole) => {
    const a = area(poly) - (hole ? area(hole) : 0);
    const p = perim(poly) + (hole ? perim(hole) : 0);
    sections.push({ id: `s${sections.length + 1}`, d: path(poly) + (hole ? path(hole) : ''), area: a, thickness: 2 * a / p, hole: !!hole });
  };
  const rot = (def.rotation || 0) * TAU;

  // centro
  const rc = def.center * R;
  add(arc(rc, 0, TAU).slice(0, -1));

  let rin = rc;
  def.rings.forEach(ring => {
    const rout = ring.radius * R, P = ring.petals, step = TAU / P;
    const a0 = rot + (ring.offset || 0) * step;
    if (ring.shape === 'petal') {
      const w = (ring.width || 0.8) * step / 2;
      const left = c => t => pt(rin + (rout - rin) * t, c - w * (1 - t * t));
      const right = c => t => pt(rin + (rout - rin) * t, c + w * (1 - t * t));
      for (let k = 0; k < P; k++) {
        const c = a0 + k * step, next = c + step;
        // pétalo
        const petal = [...curve(left(c), 0, 1), ...curve(right(c), 1, 0).slice(1), ...arc(rin, c + w, c - w).slice(1, -1)];
        let hole = null;
        if (ring.dots) {
          const t = 0.4, rm = rin + (rout - rin) * t;
          const rd = 0.42 * shape.f(c) * Math.min(rm * Math.sin(w * (1 - t * t)) * 0.8, (rout - rin) * t);
          hole = Array.from({ length: 24 }, (_, i) => [pt(rm, c)[0] + rd * Math.cos(-i * TAU / 24), pt(rm, c)[1] + rd * Math.sin(-i * TAU / 24)]);
        }
        add(petal, hole);
        if (hole) add(hole.slice().reverse());
        // fondo entre este pétalo y el siguiente
        const back = [...arc(rin, c + w, next - w), ...curve(left(next), 0, 1).slice(1), ...arc(rout, next, c).slice(1), ...curve(right(c), 1, 0).slice(1, -1)];
        add(back);
      }
    } else {
      const twist = ring.shape === 'wave' ? (ring.twist || 0.35) * step : 0;
      const edge = a => t => pt(rin + (rout - rin) * t, a + twist * Math.sin(Math.PI * t));
      for (let k = 0; k < P; k++) {
        const a = a0 + k * step, b = a + step;
        add([...arc(rin, a, b), ...curve(edge(b), 0, 1).slice(1), ...arc(rout, b, a).slice(1), ...curve(edge(a), 1, 0).slice(1, -1)]);
      }
    }
    rin = rout;
  });
  return { sections };
}

function generateColoringRounds(data, courseId, rng = Math.random) {
  const cfg = data.config.coloring;
  const level = (cfg.byCourse && cfg.byCourse[courseId]) || cfg.default;
  if (!level) throw new Error(`config.coloring sin nivel para el curso ${courseId}`);
  const shuffle = list => {
    const a = list.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  };
  const pool = (data.mandalas || []).filter(m => isAvailableFor(m, courseId));
  const gallery = cfg.gallery || 6;
  if (pool.length < gallery) throw new Error(`config.coloring: solo ${pool.length} mandalas para ${courseId}`);
  const count = (data.config && data.config.roundCount) || 1;
  return Array.from({ length: count }, () => ({
    prompt: cfg.texts.prompt,
    say: cfg.texts.say,
    explanation: cfg.texts.done,
    options: shuffle(pool).slice(0, gallery).map(m => ({
      id: m.id, name: m.name,
      sections: buildMandala(m).sections.map(s => ({ id: s.id, d: s.d, hole: s.hole }))
    })),
    palette: cfg.palette.slice(0, level.colors),
    texts: cfg.texts
  }));
}

/* ==========================================================================
   Memory (MemoryEngine, config.memory). Parejas de imágenes iguales: una baraja
   del curso al azar, N parejas distintas (N según el curso) y las cartas
   barajadas. En los cursos altos las barajas son de imágenes parecidas entre sí.
   ========================================================================== */

/** Carta de memory: solo imagen (tokens {img:…}), con su nombre como etiqueta accesible. */
function memoryCard(content, label) {
  return { html: `<span class="mem-img">${resolveTokens(String(content || ''))}</span>`, label: label || '' };
}

function generateMemoryRounds(data, courseId, rng = Math.random) {
  const cfg = data.config.memory;
  const level = (cfg.byCourse && cfg.byCourse[courseId]) || cfg.default;
  if (!level) throw new Error(`config.memory sin nivel para el curso ${courseId}`);
  const shuffle = list => {
    const a = list.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  };
  const fill = (text, vars) => Object.keys(vars).reduce((acc, k) => acc.split(`{${k}}`).join(vars[k]), text || '');
  const usable = deck => deck.pairs.filter(p => isAvailableFor(p, courseId));
  const decks = shuffle((data.decks || []).filter(d => isAvailableFor(d, courseId) && usable(d).length >= level.pairs));
  const count = (data.config && data.config.roundCount) || 1;
  if (decks.length < 1) throw new Error(`config.memory: no hay baraja con ${level.pairs} parejas para ${courseId}`);
  return Array.from({ length: count }, (_, r) => {
    const deck = decks[r % decks.length];
    // las dos cartas de cada pareja son la misma imagen
    const pairs = shuffle(usable(deck)).slice(0, level.pairs).map(p => {
      const card = memoryCard(p.a, p.say);
      return { id: p.id, a: card, b: card, say: p.say };
    });
    const cards = shuffle(pairs.flatMap((p, i) => [{ pair: i, side: 'a' }, { pair: i, side: 'b' }]));
    return {
      prompt: deck.prompt,
      say: fill(cfg.texts.say, { prompt: deck.prompt }),
      explanation: fill(cfg.texts.explain, { deck: deck.explain, list: joinWordList(pairs.map(p => p.say.toLowerCase())) }),
      deck: { id: deck.id, title: deck.title },
      pairs, cards,
      columns: level.columns,
      preview: level.preview || 0,
      stars: level.stars.slice(),
      texts: cfg.texts
    };
  });
}

/* ==========================================================================
   2048 (Slide2048Engine, config.slide2048). Lógica pura, sin DOM: mover,
   fusionar (una vez por ficha y movimiento), ficha nueva y tablero bloqueado.
   El tablero es una matriz n×n de números (0 = vacía).
   ========================================================================== */

/**
 * Desliza una línea hacia su inicio.
 * @returns {{line: number[], gained: number, dest: number[], merged: boolean[]}}
 *   dest[i] = posición final de la ficha que estaba en i (-1 si estaba vacía);
 *   merged[j] = en la posición j se ha formado una ficha por fusión.
 */
function slide2048Line(line) {
  const n = line.length, out = Array(n).fill(0), dest = Array(n).fill(-1), merged = Array(n).fill(false);
  let gained = 0, pos = -1;
  for (let i = 0; i < n; i++) {
    const v = line[i];
    if (!v) continue;
    if (pos >= 0 && out[pos] === v && !merged[pos]) {
      out[pos] = v * 2;
      merged[pos] = true;
      gained += v * 2;
      dest[i] = pos;
    } else {
      pos++;
      out[pos] = v;
      dest[i] = pos;
    }
  }
  return { line: out, gained, dest, merged };
}

/**
 * Mueve el tablero en una dirección ('left' | 'right' | 'up' | 'down').
 * @returns {{board, moved, gained, merges: {r, c, value}[], paths: {from: number[], to: number[], value}[]}}
 */
function move2048(board, dir) {
  const n = board.length;
  // coordenadas de la casilla k de la línea i según la dirección
  const at = {
    left: (i, k) => [i, k],
    right: (i, k) => [i, n - 1 - k],
    up: (i, k) => [k, i],
    down: (i, k) => [n - 1 - k, i]
  }[dir];
  if (!at) throw new Error(`Dirección no válida: ${dir}`);
  const next = board.map(row => row.map(() => 0));
  const merges = [], paths = [];
  let gained = 0, moved = false;
  for (let i = 0; i < n; i++) {
    const cells = Array.from({ length: n }, (_, k) => at(i, k));
    const res = slide2048Line(cells.map(([r, c]) => board[r][c]));
    gained += res.gained;
    cells.forEach(([r, c], k) => {
      const [tr, tc] = cells[k];
      next[tr][tc] = res.line[k];
      if (res.merged[k]) merges.push({ r: tr, c: tc, value: res.line[k] });
      if (res.dest[k] >= 0) {
        const to = cells[res.dest[k]];
        paths.push({ from: [r, c], to, value: board[r][c] });
        if (res.dest[k] !== k) moved = true;
      }
    });
  }
  if (merges.length) moved = true;
  return { board: next, moved, gained, merges, paths };
}

/** Pone una ficha nueva (2, o 4 con probabilidad fourChance) en una casilla vacía al azar. */
function spawn2048(board, fourChance = 0, rng = Math.random) {
  const empty = [];
  board.forEach((row, r) => row.forEach((v, c) => { if (!v) empty.push([r, c]); }));
  if (!empty.length) return null;
  const [r, c] = empty[Math.floor(rng() * empty.length)];
  const value = rng() < fourChance ? 4 : 2;
  const next = board.map(row => row.slice());
  next[r][c] = value;
  return { board: next, r, c, value };
}

/** ¿Queda algún movimiento? (casilla vacía o dos vecinas iguales) */
function canMove2048(board) {
  const n = board.length;
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
    const v = board[r][c];
    if (!v) return true;
    if (c + 1 < n && board[r][c + 1] === v) return true;
    if (r + 1 < n && board[r + 1][c] === v) return true;
  }
  return false;
}

function maxTile2048(board) {
  return Math.max(0, ...board.map(row => Math.max(...row)));
}

/** Tablero inicial: vacío con dos fichas. */
function newBoard2048(size, fourChance = 0, rng = Math.random) {
  let board = Array.from({ length: size }, () => Array(size).fill(0));
  for (let k = 0; k < 2; k++) board = spawn2048(board, fourChance, rng).board;
  return board;
}

function generateSlide2048Rounds(data, courseId) {
  const cfg = data.config.slide2048;
  const level = (cfg.byCourse && cfg.byCourse[courseId]) || cfg.default;
  if (!level) throw new Error(`config.slide2048 sin nivel para el curso ${courseId}`);
  const fill = text => (text || '').split('{target}').join(String(level.target));
  const count = (data.config && data.config.roundCount) || 1;
  return Array.from({ length: count }, () => ({
    prompt: fill(cfg.texts.prompt),
    say: fill(cfg.texts.say),
    explanation: fill(cfg.texts.explain),
    size: level.size,
    target: level.target,
    fourChance: level.fourChance || 0,
    showSums: !!level.showSums,
    speakSums: !!level.speakSums,
    stars: level.stars.slice(),
    texts: cfg.texts
  }));
}

/* ==========================================================================
   Crucigrama (CrosswordEngine, config.crossword). Se eligen N palabras de un
   tema y se colocan cruzándose: la primera en horizontal y cada una de las
   siguientes cruzando una letra común con las ya puestas, sin tocarse en
   paralelo (así no se forman palabras accidentales). Todas quedan conectadas.
   ========================================================================== */

/**
 * Coloca las palabras (ya en forma de cuadrícula, p. ej. "GATO") cruzándolas.
 * @param {string[]} keys   palabras a colocar (se prueban en varios órdenes)
 * @param {number} count    cuántas hay que colocar
 * @param {number} maxSize  ancho y alto máximos de la cuadrícula
 * @returns {{rows, cols, grid: (string|null)[][], placed: {key, row, col, dir}[]}|null}
 */
function buildCrossword(keys, count, maxSize, rng = Math.random) {
  const shuffled = list => {
    const a = list.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  };
  for (let attempt = 0; attempt < 150; attempt++) {
    // empezar por una palabra larga ayuda a que las demás encuentren cruces
    const order = shuffled(keys);
    const first = order.splice(order.indexOf(order.slice(0, 4).sort((a, b) => b.length - a.length)[0]), 1)[0];
    const cells = new Map(); // "r,c" -> { ch, dirs: Set }
    const placed = [];
    const at = (r, c) => cells.get(`${r},${c}`);
    const bounds = { r0: 0, r1: 0, c0: 0, c1: first.length - 1 };
    const put = (key, row, col, dir) => {
      const [dr, dc] = dir === 'across' ? [0, 1] : [1, 0];
      for (let i = 0; i < key.length; i++) {
        const r = row + dr * i, c = col + dc * i, k = `${r},${c}`;
        if (!cells.has(k)) cells.set(k, { ch: key[i], dirs: new Set() });
        cells.get(k).dirs.add(dir);
        bounds.r0 = Math.min(bounds.r0, r); bounds.r1 = Math.max(bounds.r1, r);
        bounds.c0 = Math.min(bounds.c0, c); bounds.c1 = Math.max(bounds.c1, c);
      }
      placed.push({ key, row, col, dir });
    };
    // ¿cabe la palabra aquí? devuelve el nº de cruces (o -1 si no vale)
    const fits = (key, row, col, dir) => {
      const [dr, dc] = dir === 'across' ? [0, 1] : [1, 0];
      if (at(row - dr, col - dc) || at(row + dr * key.length, col + dc * key.length)) return -1;
      let crossings = 0;
      for (let i = 0; i < key.length; i++) {
        const r = row + dr * i, c = col + dc * i, cell = at(r, c);
        if (cell) {
          if (cell.ch !== key[i] || cell.dirs.has(dir)) return -1;
          crossings++;
        } else if (at(r + dc, c + dr) || at(r - dc, c - dr)) {
          return -1; // una letra nueva no puede tocar otra por los lados
        }
      }
      if (crossings === 0 || crossings === key.length) return -1;
      const r0 = Math.min(bounds.r0, row), c0 = Math.min(bounds.c0, col);
      const r1 = Math.max(bounds.r1, row + dr * (key.length - 1)), c1 = Math.max(bounds.c1, col + dc * (key.length - 1));
      if (r1 - r0 + 1 > maxSize || c1 - c0 + 1 > maxSize) return -1;
      return crossings;
    };
    if (first.length > maxSize) continue;
    put(first, 0, 0, 'across');
    const pending = order;
    let progress = true;
    while (placed.length < count && progress) {
      progress = false;
      for (let p = 0; p < pending.length && placed.length < count; p++) {
        const key = pending[p];
        const options = [];
        cells.forEach((cell, k) => {
          const [r, c] = k.split(',').map(Number);
          for (let i = 0; i < key.length; i++) {
            if (key[i] !== cell.ch) continue;
            for (const dir of ['across', 'down']) {
              if (cell.dirs.has(dir)) continue;
              const row = dir === 'down' ? r - i : r, col = dir === 'across' ? c - i : c;
              const score = fits(key, row, col, dir);
              if (score > 0) options.push({ row, col, dir, score: score + rng() * 0.5 });
            }
          }
        });
        if (!options.length) continue;
        options.sort((a, b) => b.score - a.score);
        const best = options[0];
        put(key, best.row, best.col, best.dir);
        pending.splice(p, 1);
        p--;
        progress = true;
      }
    }
    if (placed.length < count) continue;
    const rows = bounds.r1 - bounds.r0 + 1, cols = bounds.c1 - bounds.c0 + 1;
    const grid = Array.from({ length: rows }, () => Array(cols).fill(null));
    cells.forEach((cell, k) => {
      const [r, c] = k.split(',').map(Number);
      grid[r - bounds.r0][c - bounds.c0] = cell.ch;
    });
    return {
      rows, cols, grid,
      placed: placed.map(p => ({ key: p.key, row: p.row - bounds.r0, col: p.col - bounds.c0, dir: p.dir }))
    };
  }
  return null;
}

/** Numera las palabras en orden de lectura; una casilla que empieza dos palabras lleva un solo número. */
function numberCrossword(placed) {
  const starts = [...new Set(placed.map(p => `${p.row},${p.col}`))]
    .map(k => k.split(',').map(Number))
    .sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  return placed.map(p => ({ ...p, number: starts.findIndex(([r, c]) => r === p.row && c === p.col) + 1 }));
}

function generateCrosswordRounds(data, courseId, rng = Math.random) {
  const cfg = data.config.crossword;
  const level = (cfg.byCourse && cfg.byCourse[courseId]) || cfg.default;
  if (!level) throw new Error(`config.crossword sin nivel para el curso ${courseId}`);
  const fill = (text, vars) => Object.keys(vars).reduce((acc, k) => acc.split(`{${k}}`).join(vars[k]), text || '');
  const pick = list => {
    const a = list.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  };
  const usable = theme => theme.words.filter(w => {
    const key = wordSearchKey(w.word);
    return isAvailableFor(w, courseId) && key.length >= level.minLen && key.length <= level.maxLen &&
      /^[A-ZÑ]+$/.test(key) && (level.enye || !key.includes('Ñ'));
  });
  const themes = pick((data.themes || []).filter(t => isAvailableFor(t, courseId) && usable(t).length >= level.words));
  const count = (data.config && data.config.roundCount) || 1;
  const rounds = [];
  for (const theme of themes) {
    if (rounds.length >= count) break;
    const words = usable(theme);
    let built = null;
    for (let tries = 0; tries < 8 && !built; tries++) {
      // sin repetir forma (p. ej. dos palabras que solo cambian en la tilde)
      const seen = new Set();
      const keys = pick(words).map(w => wordSearchKey(w.word)).filter(k => !seen.has(k) && seen.add(k));
      built = buildCrossword(keys.slice(0, Math.min(keys.length, level.words + 4)), level.words, level.size, rng);
    }
    if (!built) continue;
    const byKey = new Map(words.map(w => [wordSearchKey(w.word), w]));
    const entries = numberCrossword(built.placed)
      .sort((a, b) => (a.dir === b.dir ? 0 : a.dir === 'across' ? -1 : 1) || a.number - b.number)
      .map(p => {
        const w = byKey.get(p.key);
        return {
          number: p.number, dir: p.dir, row: p.row, col: p.col, answer: p.key, word: w.word,
          clue: level.clue === 'image' ? '' : (w.clue || ''),
          img: level.clue === 'text' ? '' : resolveTokens(w.img || '')
        };
      });
    const vars = { theme: theme.title, count: String(entries.length) };
    rounds.push({
      prompt: fill(cfg.texts.prompt, vars),
      say: fill(cfg.texts[level.clue === 'image' ? 'sayImage' : 'say'], vars),
      explanation: fill(cfg.texts.explain, { list: joinWordList(entries.map(e => e.word)), theme: theme.explain || '' }),
      theme: { id: theme.id, title: theme.title, img: resolveTokens(theme.img || '') },
      rows: built.rows, cols: built.cols, grid: built.grid,
      words: entries,
      clueMode: level.clue,
      enye: !!level.enye,
      mistakesAllowed: level.mistakesAllowed || 0,
      texts: { wrong: cfg.texts.wrong, hint: cfg.texts.hint, solved: cfg.texts.solved, across: cfg.texts.across, down: cfg.texts.down, listen: cfg.texts.listen, idle: cfg.texts.idle }
    });
  }
  if (rounds.length < count) throw new Error(`config.crossword: solo ${rounds.length} crucigramas para ${courseId} (se pedían ${count})`);
  return rounds;
}

/* ==========================================================================
   Mapas (motor map): tocar en un SVG la región o el trazo que se nombra.
   data.regions[]: { id, name, label, type, parent?, courses, explanation }
   config.map.types[type]: { kind, match: 'id' | 'group', prompt }   ({label}, {name} y {está}/{es}/{pasa}, que concuerdan con region.plural)
   config.map.byCourse[curso]: { types[], focus?: 'parent', perGroup?, tones, borders, lines }
   Con focus 'parent' las rondas van agrupadas por su región madre (p. ej. provincias de una comunidad)
   y el mapa se centra en ella.
   ========================================================================== */
/**
 * Rellena un texto de mapa con los datos de una región: {label}, {name} y los verbos
 * {está}, {es} y {pasa}, que concuerdan en número (region.plural: «¿Dónde están los Pirineos?»).
 */
function fillMapText(text, region) {
  const pl = !!region.plural;
  const verbs = { 'está': pl ? 'están' : 'está', es: pl ? 'son' : 'es', pasa: pl ? 'pasan' : 'pasa' };
  let out = String(text || '').split('{label}').join(region.label || region.name).split('{name}').join(region.name);
  Object.keys(verbs).forEach(k => { out = out.split(`{${k}}`).join(verbs[k]); });
  return out;
}

function generateMapRounds(data, count, courseId, rng = Math.random) {
  const cfg = (data.config && data.config.map) || {};
  const level = (cfg.byCourse || {})[courseId];
  if (!level) throw new Error(`config.map: sin nivel para ${courseId}`);
  const shuffle = list => {
    const a = list.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  };
  const pool = (data.regions || []).filter(r => level.types.includes(r.type) && isAvailableFor(r, courseId));
  let picked;
  if (level.focus === 'parent') {
    const groups = {};
    pool.forEach(r => { (groups[r.parent] = groups[r.parent] || []).push(r); });
    picked = [];
    for (const parent of shuffle(Object.keys(groups))) {
      if (picked.length >= count) break;
      picked.push(...shuffle(groups[parent]).slice(0, Math.min(level.perGroup || Infinity, count - picked.length)));
    }
  } else {
    picked = shuffle(pool).slice(0, count);
  }
  if (picked.length < count) throw new Error(`config.map: solo ${picked.length} regiones para ${courseId} (se pedían ${count})`);
  const fill = (text, r) => fillMapText(text, r);
  // se pueden tocar todos los elementos de los tipos del curso (los distractores son el resto del mapa)
  const live = [...new Set(level.types.map(t => ((cfg.types || {})[t] || {}).kind || t))];
  const view = { tones: level.tones || '', borders: level.borders || 'all', lines: !!level.lines };
  return picked.map(r => {
    const type = (cfg.types || {})[r.type] || {};
    const prompt = fill(type.prompt || '¿Dónde {está} {label}?', r);
    return {
      target: r.id,
      type: r.type,
      name: r.name,
      kind: type.kind || r.type,
      match: type.match || 'id',
      focus: level.focus === 'parent' ? r.parent : '',
      live,
      view,
      prompt,
      say: prompt,
      explanation: r.explanation
    };
  });
}

/* ==========================================================================
   Robot programable (ProgramEngine, config.program). El tablero es
   { size, start: {x, y, dir}, coins: [[x, y]…], walls: [[x, y]…], maxMoves }
   con x = columna e y = fila desde la esquina de arriba a la izquierda.
   Reglas comunes a todas las temáticas del motor (funciones puras):
     1. no se puede pasar dos veces por la misma casilla (tampoco por la salida);
     2. el programa no admite más instrucciones que maxMoves (los giros cuentan);
     3. si el robot va a salirse del tablero, chocar con un obstáculo o pisar una
        casilla ya pisada, se para ahí y el programa termina.
   Instrucciones absolutas: up, down, left, right (una casilla en esa dirección).
   Relativas al robot: forward, back (sin girarse), turnLeft, turnRight (sin moverse).
   ========================================================================== */

const PROGRAM_DIRS = ['up', 'right', 'down', 'left'];
const PROGRAM_DELTA = { up: [0, -1], right: [1, 0], down: [0, 1], left: [-1, 0] };
const PROGRAM_SETS = {
  absolute: ['up', 'down', 'left', 'right'],
  relative: ['forward', 'back', 'turnLeft', 'turnRight']
};

/** Generador pseudoaleatorio con semilla (mulberry32): mismos tableros con la misma semilla. */
function programRng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Orientación tras girar k cuartos de vuelta a la derecha (negativo: a la izquierda). */
function programTurn(dir, k) {
  return PROGRAM_DIRS[(PROGRAM_DIRS.indexOf(dir) + k + 4) % 4];
}

/**
 * Aplica una instrucción sin comprobar nada.
 * @returns {{x, y, dir, moved: boolean}} moved = false en los giros (el robot no cambia de casilla)
 */
function programApply(state, instr) {
  if (PROGRAM_DELTA[instr]) {
    const [dx, dy] = PROGRAM_DELTA[instr];
    return { x: state.x + dx, y: state.y + dy, dir: instr, moved: true };
  }
  if (instr === 'forward' || instr === 'back') {
    const [dx, dy] = PROGRAM_DELTA[state.dir];
    const s = instr === 'forward' ? 1 : -1;
    return { x: state.x + dx * s, y: state.y + dy * s, dir: state.dir, moved: true };
  }
  if (instr === 'turnLeft') return { x: state.x, y: state.y, dir: programTurn(state.dir, -1), moved: false };
  if (instr === 'turnRight') return { x: state.x, y: state.y, dir: programTurn(state.dir, 1), moved: false };
  throw new Error(`Instrucción no válida: ${instr}`);
}

/** Casillas del tablero en conjuntos para consultarlas rápido. */
function programCells(board) {
  const key = (x, y) => `${x},${y}`;
  const walls = new Set((board.walls || []).map(([x, y]) => key(x, y)));
  const coins = new Map((board.coins || []).map(([x, y], i) => [key(x, y), i]));
  return { key, walls, coins };
}

/**
 * ¿Puede el robot entrar en (x, y)? Devuelve el motivo si no puede.
 * @param {Set<string>} visited casillas ya pisadas ("x,y"), incluida la salida
 * @returns {'edge'|'wall'|'repeat'|null}
 */
function programBlocked(board, visited, x, y, cells = programCells(board)) {
  if (x < 0 || y < 0 || x >= board.size || y >= board.size) return 'edge';
  if (cells.walls.has(cells.key(x, y))) return 'wall';
  if (visited.has(cells.key(x, y))) return 'repeat';
  return null;
}

/** ¿Cabe otra instrucción en el programa? (regla del límite de movimientos) */
function programCanAdd(program, maxMoves) {
  return program.length < maxMoves;
}

/**
 * Ficha del programa normalizada. Las fichas son 'forward' o, con repetición (bucles),
 * { instr: 'forward', times: 3 } («avanza ×3»).
 * @returns {{instr: string, times: number}}
 */
function programStep(entry) {
  if (typeof entry === 'string') return { instr: entry, times: 1 };
  const times = entry && Number.isInteger(entry.times) && entry.times > 0 ? entry.times : 1;
  return { instr: entry && entry.instr, times };
}

/**
 * Ejecuta un programa en un tablero. Una ficha con repetición cuenta como un solo
 * movimiento para el límite, pero cada paso repetido pisa su casilla y puede chocar.
 * Si el tablero tiene meta (goal: [x, y]), lo recogido solo cuenta si el programa
 * termina entero con el robot en la meta.
 * @returns {{steps: {x, y, dir, instr, index, rep, moved, coin}[], collected: number[], coins: number,
 *            score: number, atGoal: boolean,
 *            stop: null|{reason: 'edge'|'wall'|'repeat'|'limit', index, rep, x, y}, end: {x, y, dir}}}
 *   steps: un paso por instrucción ejecutada y por repetición (rep = 0, 1…; coin = índice
 *   de la moneda recogida o -1); stop: dónde y por qué se ha parado antes de terminar;
 *   score: monedas que cuentan (todas sin meta; 0 si hay meta y no termina en ella).
 */
function runProgram(board, program) {
  const cells = programCells(board);
  let state = { x: board.start.x, y: board.start.y, dir: board.start.dir };
  const visited = new Set([cells.key(state.x, state.y)]);
  const steps = [], collected = [];
  let stop = null;
  run: for (let i = 0; i < program.length; i++) {
    if (i >= board.maxMoves) { stop = { reason: 'limit', index: i, rep: 0, x: state.x, y: state.y }; break; }
    const { instr, times } = programStep(program[i]);
    for (let r = 0; r < times; r++) {
      const next = programApply(state, instr);
      let coin = -1;
      if (next.moved) {
        const why = programBlocked(board, visited, next.x, next.y, cells);
        if (why) { stop = { reason: why, index: i, rep: r, x: next.x, y: next.y }; break run; }
        const k = cells.key(next.x, next.y);
        visited.add(k);
        if (cells.coins.has(k)) { coin = cells.coins.get(k); collected.push(coin); }
      }
      state = { x: next.x, y: next.y, dir: next.dir };
      steps.push({ ...state, instr, index: i, rep: r, moved: next.moved, coin });
    }
  }
  const atGoal = !!board.goal && !stop && state.x === board.goal[0] && state.y === board.goal[1];
  const score = board.goal ? (atGoal ? collected.length : 0) : collected.length;
  return { steps, collected, coins: collected.length, score, atGoal, stop, end: state };
}

/**
 * Máximo de monedas que se pueden recoger con las mismas reglas (sin repetir casilla y
 * dentro del límite), por búsqueda en profundidad con poda: se corta una rama si ni
 * recogiendo una moneda en cada paso que queda se mejora lo mejor encontrado.
 * Con instrucciones relativas no se dan dos giros seguidos: girar dos veces y avanzar
 * equivale a retroceder, que gasta menos movimientos.
 * Con repetición (repeat > 1) cada ficha puede llevar ×2…×repeat y cuenta como un movimiento;
 * dos fichas iguales seguidas que caben en una sola no se prueban (gastan uno de más), y los
 * giros solo se prueban ×1 y ×2 (×3 equivale al giro contrario y ×4 a no girar).
 * Con meta (board.goal) solo valen los programas que terminan en ella.
 * @param {'absolute'|'relative'} controls
 * @param {number} [repeat] multiplicador máximo de una ficha (1 = sin bucles)
 * @returns {{max: number, program: (string|{instr, times})[], reachable?: boolean}} un programa
 *   más corto que consigue el máximo (fichas de texto sin bucles ni meta, como siempre); con meta,
 *   reachable = false si no se puede terminar en ella (max 0).
 */
function programMaxCoins(board, controls = 'absolute', repeat = 1) {
  const set = PROGRAM_SETS[controls];
  if (!set) throw new Error(`Controles no válidos: ${controls}`);
  const R = Math.max(1, Math.floor(repeat) || 1);
  const n = board.size;
  const wall = new Uint8Array(n * n), coin = new Uint8Array(n * n), seen = new Uint8Array(n * n);
  (board.walls || []).forEach(([x, y]) => { wall[y * n + x] = 1; });
  (board.coins || []).forEach(([x, y]) => { coin[y * n + x] = 1; });
  const coinList = board.coins || [];
  const hasGoal = !!board.goal;
  const [gx, gy] = board.goal || [0, 0];
  const plain = R === 1 && !hasGoal;
  const entry = (instr, times) => (plain ? instr : { instr, times });
  let best = { max: hasGoal ? -1 : 0, program: [] };
  const path = [];
  const dfs = (state, left, got, last) => {
    const atGoal = hasGoal && state.x === gx && state.y === gy;
    if ((!hasGoal || atGoal) && (got > best.max || (got === best.max && path.length < best.program.length))) best = { max: got, program: path.slice() };
    // con meta, al salir de ella ya no se puede volver (casilla pisada)
    if (atGoal || !left) return;
    if (hasGoal && Math.abs(gx - state.x) + Math.abs(gy - state.y) > left * R) return;
    // poda: ni con una moneda por paso restante se supera (o se iguala con menos instrucciones)
    let near = 0;
    for (const [cx, cy] of coinList) if (!seen[cy * n + cx] && Math.abs(cx - state.x) + Math.abs(cy - state.y) <= left * R) near++;
    const bound = got + Math.min(left * R, near);
    const need = Math.max(Math.ceil(Math.max(best.max - got, 0) / R), hasGoal ? 1 : 0);
    if (bound < best.max || (bound === best.max && path.length + need >= best.program.length)) return;
    for (const instr of set) {
      const turn = instr === 'turnLeft' || instr === 'turnRight';
      if (turn) {
        if (last && last.turn) continue;
        let next = state;
        for (let t = 1; t <= Math.min(R, 2); t++) {
          next = programApply(next, instr);
          path.push(entry(instr, t));
          dfs(next, left - 1, got, { turn: true });
          path.pop();
        }
        continue;
      }
      // casillas que pisaría repitiendo la instrucción hasta R veces (se para al bloquearse)
      const run = [];
      let s = state, gain = 0;
      const gains = [];
      while (run.length < R) {
        const next = programApply(s, instr);
        const { x, y } = next;
        if (x < 0 || y < 0 || x >= n || y >= n || wall[y * n + x] || seen[y * n + x]) break;
        seen[y * n + x] = 1;
        gain += coin[y * n + x];
        run.push(next);
        gains.push(gain);
        s = next;
      }
      // de más larga a más corta: encuentra antes los buenos programas y poda más
      for (let t = run.length; t >= 1; t--) {
        if (!(last && !last.turn && last.instr === instr && last.times + t <= R)) {
          path.push(entry(instr, t));
          dfs(run[t - 1], left - 1, got + gains[t - 1], { turn: false, instr, times: t });
          path.pop();
        }
        seen[run[t - 1].y * n + run[t - 1].x] = 0;
      }
    }
  };
  seen[board.start.y * n + board.start.x] = 1;
  dfs({ x: board.start.x, y: board.start.y, dir: board.start.dir }, board.maxMoves, 0, null);
  if (hasGoal) return best.max < 0 ? { max: 0, program: [], reachable: false } : { ...best, reachable: true };
  return best;
}

/**
 * Comprueba un tablero: dentro del tablero, sin casillas repetidas, salida libre y no
 * encerrada, meta (si la hay) alcanzable y al menos una moneda alcanzable con los
 * controles y la repetición dados.
 * @returns {string[]} errores (vacío = válido)
 */
function programValidateBoard(board, controls = 'absolute', repeat = 1) {
  const errors = [];
  const n = board && board.size;
  if (!Number.isInteger(n) || n < 3 || n > 8) return ['size debe ser un entero entre 3 y 8'];
  const inside = ([x, y]) => Number.isInteger(x) && Number.isInteger(y) && x >= 0 && y >= 0 && x < n && y < n;
  const s = board.start || {};
  if (!inside([s.x, s.y])) errors.push('la salida está fuera del tablero');
  if (!PROGRAM_DIRS.includes(s.dir)) errors.push(`orientación de salida no válida: ${s.dir}`);
  if (!Number.isInteger(board.maxMoves) || board.maxMoves < 1) errors.push('maxMoves debe ser un entero positivo');
  const used = new Set([`${s.x},${s.y}`]);
  const lists = [['walls', board.walls || []], ['coins', board.coins || []]];
  if (board.goal !== undefined) lists.push(['goal', [board.goal]]);
  for (const [kind, list] of lists) {
    list.forEach(p => {
      if (!Array.isArray(p) || !inside(p)) { errors.push(`${kind}: casilla fuera del tablero ${JSON.stringify(p)}`); return; }
      const k = p.join();
      if (used.has(k)) errors.push(`${kind}: casilla repetida u ocupada ${k}`);
      used.add(k);
    });
  }
  if (!(board.coins || []).length) errors.push('no hay monedas');
  if (errors.length) return errors;
  const cells = programCells(board);
  const visited = new Set([cells.key(s.x, s.y)]);
  const free = PROGRAM_DIRS.some(d => !programBlocked(board, visited, s.x + PROGRAM_DELTA[d][0], s.y + PROGRAM_DELTA[d][1], cells));
  if (!free) errors.push('la salida está encerrada');
  else {
    const best = programMaxCoins(board, controls, repeat);
    if (best.reachable === false) errors.push('la meta no es alcanzable');
    else if (best.max < 1) errors.push('ninguna moneda es alcanzable');
  }
  return errors;
}

/**
 * Crea un tablero aleatorio válido para un nivel.
 * @param {{size, maxMoves, coins: number[], walls: number[], controls, partial?: number}} level
 *   coins y walls son [mínimo, máximo]; partial = probabilidad de que el tablero no deje
 *   coger todas las monedas (hay que elegir el mejor camino). Si no, se pueden coger todas.
 * @param {Function} rng números en [0, 1)
 * @returns {Object|null} tablero con su máximo alcanzable en `max`
 */
function buildProgramBoard(level, rng = Math.random) {
  const n = level.size;
  const pick = ([a, b]) => a + Math.floor(rng() * (b - a + 1));
  const shuffle = list => {
    const copy = list.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  };
  const wantPartial = rng() < (level.partial || 0);
  const set = PROGRAM_SETS[level.controls];
  for (let attempt = 0; attempt < 400; attempt++) {
    const start = { x: Math.floor(rng() * n), y: Math.floor(rng() * n), dir: PROGRAM_DIRS[Math.floor(rng() * 4)] };
    const free = shuffle(Array.from({ length: n * n }, (_, i) => [i % n, Math.floor(i / n)]).filter(([x, y]) => x !== start.x || y !== start.y));
    const walls = free.splice(0, pick(level.walls));
    // un recorrido al azar que cumple las reglas: las monedas se ponen en sus casillas
    const draft = { size: n, start, coins: [], walls, maxMoves: level.maxMoves };
    const program = [];
    for (let k = 0; k < level.maxMoves; k++) {
      const { end, stop } = runProgram(draft, program);
      if (stop) break;
      const lastTurn = /^turn/.test(program[program.length - 1] || '');
      const options = shuffle(set).filter(instr => {
        if (/^turn/.test(instr)) return !lastTurn;
        const next = programApply(end, instr);
        return !runProgram(draft, program.concat(instr)).stop && (next.x !== start.x || next.y !== start.y);
      });
      if (!options.length) break;
      program.push(options[0]);
    }
    const path = runProgram(draft, program).steps.filter(st => st.moved).map(st => [st.x, st.y]);
    const want = pick(level.coins);
    const onPath = shuffle(path).slice(0, wantPartial ? want - 1 - Math.floor(rng() * 2) : want);
    if (onPath.length < (wantPartial ? want - 2 : want)) continue;
    const used = new Set(onPath.concat(walls).map(p => p.join()));
    const off = wantPartial ? shuffle(free.filter(p => !used.has(p.join()))).slice(0, want - onPath.length) : [];
    const coins = onPath.concat(off);
    const board = { size: n, start, coins, walls, maxMoves: level.maxMoves };
    if (programValidateBoard(board, level.controls).length) continue;
    const { max } = programMaxCoins(board, level.controls);
    if (wantPartial ? max >= coins.length || max < coins.length - 2 : max < coins.length) continue;
    return { ...board, max };
  }
  return null;
}

/**
 * Crea un tablero aleatorio válido para un nivel con repetición (bucles): un recorrido al
 * azar de fichas con multiplicador, las monedas en sus casillas y, si level.goal, la meta
 * al final. Solo vale si se pueden coger todas las monedas, si sin bucles (×1) no se llega
 * a ese máximo y si el mejor programa apura el límite (deja como mucho `slack` libres).
 * @param {{size, maxMoves, coins: number[], walls: number[], controls, repeat: {max},
 *          runs?: number[], goal?: boolean, slack?: number}} level
 *   runs = [mínimo, máximo] del multiplicador de los avances del recorrido (tramos largos).
 * @param {Function} rng números en [0, 1)
 * @returns {Object|null} tablero con su máximo alcanzable en `max`
 */
function buildProgramLoopBoard(level, rng = Math.random) {
  const n = level.size, R = level.repeat.max;
  const runs = level.runs || [1, R];
  const slack = level.slack === undefined ? 1 : level.slack;
  const pick = ([a, b]) => a + Math.floor(rng() * (b - a + 1));
  const shuffle = list => {
    const copy = list.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  };
  const set = PROGRAM_SETS[level.controls];
  const isTurn = instr => /^turn/.test(instr);
  for (let attempt = 0; attempt < 300; attempt++) {
    const start = { x: Math.floor(rng() * n), y: Math.floor(rng() * n), dir: PROGRAM_DIRS[Math.floor(rng() * 4)] };
    const free = shuffle(Array.from({ length: n * n }, (_, i) => [i % n, Math.floor(i / n)]).filter(([x, y]) => x !== start.x || y !== start.y));
    const walls = free.splice(0, pick(level.walls));
    const draft = { size: n, start, coins: [], walls, maxMoves: level.maxMoves };
    const program = [];
    for (let k = 0; k < level.maxMoves; k++) {
      const prev = program.length ? program[program.length - 1].instr : '';
      const lastMove = k === level.maxMoves - 1;
      let chosen = null;
      for (const instr of shuffle(set)) {
        if (isTurn(instr)) {
          if (isTurn(prev) || lastMove) continue;
          chosen = { instr, times: R > 1 && rng() < 0.2 ? 2 : 1 };
          break;
        }
        if (instr === prev) continue;   // dos iguales seguidas: mejor una ficha con más veces
        for (let t = pick(runs); t >= 1 && !chosen; t--) {
          if (!runProgram(draft, program.concat({ instr, times: t })).stop) chosen = { instr, times: t };
        }
        if (chosen) break;
      }
      if (!chosen) break;
      program.push(chosen);
    }
    while (program.length && isTurn(program[program.length - 1].instr)) program.pop();
    const path = runProgram(draft, program).steps.filter(st => st.moved).map(st => [st.x, st.y]);
    if (path.length < 2) continue;
    const goal = level.goal ? path[path.length - 1] : null;
    const spots = goal ? path.slice(0, -1) : path;
    const want = pick(level.coins);
    if (spots.length < want) continue;
    const coins = shuffle(spots).slice(0, want);
    const board = { size: n, start, coins, walls, maxMoves: level.maxMoves };
    if (goal) board.goal = goal;
    if (programValidateBoard(board, level.controls, R).length) continue;
    const best = programMaxCoins(board, level.controls, R);
    if (best.max < coins.length || best.program.length < level.maxMoves - slack) continue;
    if (programMaxCoins(board, level.controls, 1).max >= best.max) continue;
    return { ...board, max: best.max };
  }
  return null;
}

/**
 * Rondas del robot programable: `fixed` tableros fijos del curso (data.boards, revisados
 * a mano) y el resto generados con semilla. Cada ronda lleva su máximo alcanzable.
 * Con repetición (nivel `repeat: {enabled, max}`, o config.program.repeat; por defecto
 * desactivada) los tableros generados salen de buildProgramLoopBoard y cada ronda lleva
 * `repeat` = multiplicador máximo de una ficha (1 = sin bucles).
 * @param {number} [seed] semilla del generador (al azar si no se da)
 */
function generateProgramRounds(data, courseId, seed = Math.floor(Math.random() * 2 ** 31)) {
  const cfg = data.config.program;
  const level = (cfg.byCourse && cfg.byCourse[courseId]) || cfg.default;
  if (!level) throw new Error(`config.program sin nivel para el curso ${courseId}`);
  const rep = level.repeat || cfg.repeat;
  const repeat = rep && rep.enabled ? Math.max(1, rep.max || 1) : 1;
  const rng = programRng(seed);
  const count = (data.config && data.config.roundCount) || 5;
  const shuffle = list => {
    const copy = list.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  };
  const fixed = shuffle((data.boards || []).filter(b => isAvailableFor(b, courseId))).slice(0, Math.min(level.fixed || 0, count));
  const boards = fixed.map(b => {
    const copy = { size: b.size, start: { ...b.start }, coins: b.coins.map(p => p.slice()), walls: (b.walls || []).map(p => p.slice()), maxMoves: b.maxMoves };
    if (b.goal) copy.goal = b.goal.slice();
    return copy;
  });
  while (boards.length < count) {
    const built = repeat > 1 ? buildProgramLoopBoard({ ...level, repeat: { max: repeat } }, rng) : buildProgramBoard(level, rng);
    if (!built) throw new Error(`config.program: no se pudo generar un tablero para ${courseId}`);
    delete built.max;
    boards.push(built);
  }
  const t = cfg.texts;
  const sprite = token => resolveTokens(`<span class="prg-sprite">${token}</span>`);
  const sprites = { robot: sprite(cfg.theme.robot), item: sprite(cfg.theme.item), wall: sprite(cfg.theme.wall) };
  if (cfg.theme.goal) sprites.goal = sprite(cfg.theme.goal);
  return shuffle(boards).map(board => {
    const max = programMaxCoins(board, level.controls, repeat).max;
    const fill = text => String(text || '').split('{moves}').join(String(board.maxMoves)).split('{coins}').join(String(board.coins.length));
    return {
      prompt: fill(t.prompt),
      say: fill(level.controls === 'relative' ? t.sayRelative : t.sayAbsolute),
      explanation: fill(t.explain),
      controls: level.controls,
      board,
      max,
      repeat,
      sprites,
      texts: t
    };
  });
}
