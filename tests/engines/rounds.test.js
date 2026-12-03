/**
 * Tests de selección aleatoria de rondas y filtro por curso (dificultad)
 */

if (typeof Cole === 'undefined') {
  window.Cole = { shuffle: items => items.slice().sort(() => Math.random() - 0.5) };
}

describe('selectRounds - filtro por curso', () => {
  const pool = [
    { id: 'a', courses: ['p1'] },
    { id: 'b', courses: ['p1', 'p2'] },
    { id: 'c', courses: ['p2'] },
    { id: 'd' }
  ];

  it('solo devuelve rondas etiquetadas para el curso (o sin etiqueta)', () => {
    for (let i = 0; i < 20; i++) {
      selectRounds(pool, 'p1', 10).forEach(round => {
        expect(['a', 'b', 'd']).toContain(round.id);
      });
    }
  });

  it('nunca entrega rondas de otro curso', () => {
    for (let i = 0; i < 20; i++) {
      const ids = selectRounds(pool, 'p2', 10).map(round => round.id);
      expect(ids.includes('a')).toBe(false);
    }
  });

  it('respeta el número de rondas pedido y no repite', () => {
    const ids = selectRounds(pool, 'p1', 2).map(round => round.id);
    expect(ids.length).toBe(2);
    expect(new Set(ids).size).toBe(2);
  });
});

describe('generateRandomRounds - entidades por curso', () => {
  const data = {
    config: { distractorCount: 2 },
    entities: [
      { id: 'vaca', label: 'Vaca', sound: 'muuu', courses: ['inf3'] },
      { id: 'gato', label: 'Gato', sound: 'miau', courses: ['inf3'] },
      { id: 'perro', label: 'Perro', sound: 'guau', courses: ['inf3'] },
      { id: 'buho', label: 'Búho', sound: 'uu', courses: ['inf5'] }
    ],
    roundTemplates: [{ id: 't', prompt: '¿Quién dice {sound}?', say: '{sound}', explanation: '{label}' }]
  };

  it('no usa entidades de otros cursos como respuesta ni distractor', () => {
    for (let i = 0; i < 20; i++) {
      generateRandomRounds(data, 3, 'inf3').forEach(round => {
        expect(round.answer === 'buho').toBe(false);
        expect(round.distractors.includes('buho')).toBe(false);
      });
    }
  });
});

describe('resolveTokens', () => {
  it('convierte {img:...} en una imagen de data/resources', () => {
    expect(resolveTokens('{img:food/apple}')).toContain('/data/resources/food/apple.png');
  });

  it('resuelve tokens dentro de objetos y arrays', () => {
    const out = resolveTokens({ options: [{ html: '{swatch:#FF0000:Rojo}' }] });
    expect(out.options[0].html).toContain('Rojo');
  });
});
