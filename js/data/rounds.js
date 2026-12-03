/* ==========================================================================
   ColeJuegos · Generación de rondas y opciones desde datos JSON
   - selectRounds: elige rondas fijas al azar filtrando por curso
   - generateRandomRounds: rondas de quiz desde entities + roundTemplates
   - generateMatchRounds: rondas de arrastrar desde entities + habitats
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
  }
};

function generateOrderRounds(data, count, courseId) {
  const cfg = (data.config && data.config.order) || {};
  const build = ORDER_BUILDERS[cfg.kind];
  if (!build) throw new Error(`config.order.kind desconocido: ${cfg.kind}`);
  const level = orderLevel(cfg, courseId);
  if (!level) throw new Error(`config.order sin nivel para el curso ${courseId}`);
  return Array.from({ length: count }, () => build(data, cfg, level, courseId));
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
