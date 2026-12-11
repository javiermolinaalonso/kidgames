/**
 * Tests para el juego: Mapa de España
 */

describe('Mapa de España', () => {
  const game = GameRegistry.get('mapa-espana');
  const data = readGameData('mapa-espana');
  const svg = readDataText(data.map);
  const ofType = t => data.regions.filter(r => r.type === t);
  const forCourse = (c, types) => data.regions.filter(r => types.includes(r.type) && isAvailableFor(r, c));

  it('está registrado, usa el motor map y carga sus datos desde JSON', () => {
    expect(game).toBeDefined();
    expect(game.mode).toBe('map');
    expect(game.dataSource).toBe('mapa-espana');
    expect(game.roundCount).toBe(data.config.roundCount);
    expect(game.rounds.length).toBe(0);
  });

  it('es de Conocimiento del Medio para 3º a 6º, nivel 3 y 5 minutos', () => {
    expect(game.area).toBe('med');
    expect(game.courses.join()).toBe('p3,p4,p5,p6');
    expect(game.level).toBe(3);
    expect(game.duration).toBe('5 min');
  });

  it('tiene curriculum LOMLOE de 2.º y 3.er ciclo (CE5, saberes C.1 con mapas y territorio)', () => {
    expect(game.curriculum.source).toContain('educagob');
    expect(game.curriculum.competencias[0].code).toBe('CE5');
    expect(game.curriculum.criterios.some(c => c.startsWith('5.1. (3º-4º)'))).toBe(true);
    expect(game.curriculum.criterios.some(c => c.startsWith('5.1. (5º-6º)'))).toBe(true);
    expect(game.curriculum.saberes.some(s => s.includes('los mapas y otros recursos digitales'))).toBe(true);
    expect(game.curriculum.saberes.some(s => s.includes('La diversidad geográfica de España y de Europa'))).toBe(true);
  });

  it('tiene las 17 comunidades más Ceuta y Melilla, las 50 provincias, ríos y cordilleras', () => {
    expect(ofType('comunidad').length).toBe(19);
    expect(ofType('provincia').length).toBe(50);
    expect(ofType('rio').length).toBeGreaterThanOrEqual(15);
    expect(ofType('cordillera').length).toBeGreaterThanOrEqual(8);
    const ccaa = new Set(ofType('comunidad').map(r => r.id));
    expect(ofType('provincia').every(p => ccaa.has(p.parent))).toBe(true);
    const count = id => ofType('provincia').filter(p => p.parent === id).length;
    expect(count('ccaa-andalucia')).toBe(8);
    expect(count('ccaa-castilla-leon')).toBe(9);
    expect(count('ccaa-castilla-la-mancha')).toBe(5);
    expect(count('ccaa-ceuta') + count('ccaa-melilla')).toBe(0);
  });

  it('cada región está en el mapa y cada provincia del mapa en su comunidad', () => {
    for (const r of data.regions) {
      if (r.type === 'comunidad') expect(svg.includes(`data-group="${r.id}"`)).toBe(true);
      else expect(svg.includes(`<g id="${r.id}" class="map-feature"`)).toBe(true);
    }
    for (const p of ofType('provincia')) expect(svg.includes(`<g id="${p.id}" class="map-feature" data-kind="provincia" data-group="${p.parent}"`)).toBe(true);
  });

  it('dificultad por curso: comunidades (3º), provincias de una comunidad (4º), todas (5º), ríos y cordilleras (6º)', () => {
    const lv = data.config.map.byCourse;
    expect(lv.p3.types.join()).toBe('comunidad');
    expect(lv.p4.focus).toBe('parent');
    expect(forCourse('p4', ['provincia']).every(p => ofType('provincia').filter(x => x.parent === p.parent).length > 1)).toBe(true);
    expect(forCourse('p5', ['provincia']).length).toBe(50);
    expect(lv.p6.types.join()).toBe('rio,cordillera');
    expect(lv.p6.lines).toBe(true);
    for (const c of game.courses) expect(forCourse(c, lv[c].types).length).toBeGreaterThanOrEqual(game.roundCount * 2);
  });

  it('las rondas generadas no se repiten y tienen enunciado y explicación', () => {
    for (const c of game.courses) {
      const rounds = generateMapRounds(data, game.roundCount, c);
      expect(new Set(rounds.map(r => r.target)).size).toBe(game.roundCount);
      expect(rounds.every(r => r.prompt.startsWith('¿') && r.prompt.endsWith('?') && r.explanation.length > 20)).toBe(true);
    }
  });

  it('enunciados y pistas concuerdan en número: «¿Dónde están los Pirineos?», «Eso son las Islas Baleares»', () => {
    const prompts = data.regions.map(r => fillMapText(data.config.map.types[r.type].prompt, r));
    const hints = data.regions.map(r => fillMapText('Eso {es} {label}.', r));
    for (const t of [...prompts, ...hints]) {
      expect(/\{[^}]+\}/.test(t)).toBe(false);
      expect(/ (está|es) (los|las) /.test(t)).toBe(false);
      expect(/ (están|son) (el|la) /.test(t)).toBe(false);
    }
    expect(prompts).toContain('¿Dónde están las Islas Baleares?');
    expect(prompts).toContain('¿Dónde están los Pirineos?');
    expect(prompts).toContain('¿Dónde está la provincia de las Islas Baleares?');
    expect(hints).toContain('Eso son los Montes de Toledo.');
  });

  it('el mapa es SVG sin scripts y cita su fuente libre', () => {
    expect(/<script|\son[a-z]+=/i.test(svg)).toBe(false);
    expect(svg).toContain('Natural Earth');
    expect(data.credit).toContain('Natural Earth');
  });
});
