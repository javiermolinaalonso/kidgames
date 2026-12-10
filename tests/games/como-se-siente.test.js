/**
 * Tests del juego ¿Cómo se siente? (MatchEngine, config.match.kind = 'emotions')
 */

describe('¿Cómo se siente?', () => {
  const data = readGameData('como-se-siente');
  const COURSES = ['inf4', 'inf5', 'p1', 'p2'];
  const emotionOf = id => data.emotions.find(e => e.id === id);

  it('carga sus rondas desde un JSON (dataSource) y no lleva rondas propias', () => {
    expect(ComoSeSienteGame.dataSource).toBe('como-se-siente');
    expect(ComoSeSienteGame.rounds.length).toBe(0);
    expect(ComoSeSienteGame.roundCount).toBeGreaterThanOrEqual(4);
  });

  it('tiene ID, título, motor match, área Crecimiento en armonía y cursos Infantil 4 años a 2º', () => {
    expect(ComoSeSienteGame.id).toBe('como-se-siente');
    expect(ComoSeSienteGame.title).toBe('¿Cómo se siente?');
    expect(ComoSeSienteGame.mode).toBe('match');
    expect(ComoSeSienteGame.area).toBe('inf_ca');
    expect(ComoSeSienteGame.courses.join()).toBe(COURSES.join());
  });

  it('tiene ficha curricular de Infantil y Primaria con enlace oficial', () => {
    const c = ComoSeSienteGame.curriculum;
    expect(c.competencias.length).toBeGreaterThanOrEqual(2);
    expect(c.criterios.some(t => t.startsWith('2.1.'))).toBe(true);
    expect(c.criterios.some(t => t.startsWith('4.1.'))).toBe(true);
    expect(c.saberes.length).toBeGreaterThan(0);
    expect(c.source).toContain('educagob');
  });

  it('tiene al menos 50 situaciones con id único y emoción válida', () => {
    expect(data.entities.length).toBeGreaterThanOrEqual(50);
    expect(new Set(data.entities.map(s => s.id)).size).toBe(data.entities.length);
    data.entities.forEach(s => {
      expect(Boolean(emotionOf(s.emotion))).toBe(true);
      (s.also || []).forEach(a => expect(a !== s.emotion && Boolean(emotionOf(a))).toBe(true));
    });
  });

  it('ninguna situación nombra una emoción (no hay pistas en el texto)', () => {
    const words = /alegr|feliz|content|trist|miedo|asust|enfad|rabi|sorpren|vergüen|orgull/i;
    data.entities.forEach(s => expect(words.test(s.label)).toBe(false));
  });

  it('vergüenza y orgullo solo aparecen en 1º y 2º', () => {
    ['inf4', 'inf5'].forEach(course => {
      generateMatchRounds(data, 30, course).forEach(round => {
        round.targets.forEach(t => expect(['verguenza', 'orgullo'].includes(t.id)).toBe(false));
      });
    });
  });

  it('cada curso genera su nº de situaciones y emociones, con destino único y sin tokens', () => {
    COURSES.forEach(course => {
      const level = data.config.match.byCourse[course];
      generateMatchRounds(data, 40, course).forEach(round => {
        expect(round.items.length).toBe(level.items);
        expect(round.targets.length).toBe(level.targets);
        const ids = round.targets.map(t => t.id);
        expect(new Set(ids).size).toBe(ids.length);
        round.items.forEach(item => expect(ids.includes(item.target)).toBe(true));
        expect(new Set(round.items.map(i => i.target)).size).toBe(round.items.length);
        expect(JSON.stringify(round).includes('{img:')).toBe(false);
      });
    });
  });

  it('las situaciones de una ronda no admiten otra emoción presente (campo also)', () => {
    COURSES.forEach(course => {
      generateMatchRounds(data, 60, course).forEach(round => {
        const ids = round.targets.map(t => t.id);
        round.items.forEach(item => {
          const s = data.entities.find(e => e.id === item.id);
          (s.also || []).forEach(a => expect(ids.includes(a)).toBe(false));
        });
      });
    });
  });

  it('en cada curso solo salen situaciones etiquetadas para ese curso', () => {
    COURSES.forEach(course => {
      generateMatchRounds(data, 30, course).forEach(round => {
        round.items.forEach(item => {
          const s = data.entities.find(e => e.id === item.id);
          expect(!s.courses || s.courses.includes(course)).toBe(true);
        });
      });
    });
  });

  it('no repite situaciones dentro de una partida', () => {
    COURSES.forEach(course => {
      const rounds = generateMatchRounds(data, data.config.match.roundCount, course);
      const ids = rounds.flatMap(r => r.items.map(i => i.id));
      expect(new Set(ids).size).toBe(ids.length);
    });
  });
});
