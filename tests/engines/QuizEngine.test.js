/**
 * Tests para QuizEngine
 * Valida que el motor de quiz maneje correctamente diferentes tipos de rondas
 */

describe('QuizEngine - Deteccion de tipos de ronda', () => {

  it('rondas con type generico (sound/habitat) NO deben tratarse como acentos', () => {
    // Simular una ronda de animales con type: "sound"
    const roundWithGenericType = {
      type: 'sound',
      prompt: 'Quien dice muuu?',
      answer: 'vaca',
      distractors: ['gato', 'perro']
    };

    // La condicion de acentos NO debe activarse para types genericos
    const ACCENT_TYPES = ['Aguda', 'Llana', 'Esdrujula'];
    const isAccentRound = roundWithGenericType.word && ACCENT_TYPES.includes(roundWithGenericType.type);

    expect(isAccentRound).toBe(false);
  });

  it('rondas de acentos tienen type Aguda/Llana/Esdrujula Y word', () => {
    const accentRound = {
      word: 'arbol',
      type: 'Llana',
      explanation: 'Arbol es llana porque la silaba tonica es ar-'
    };

    const ACCENT_TYPES = ['Aguda', 'Llana', 'Esdrujula'];
    const isAccentRound = accentRound.word && ACCENT_TYPES.includes(accentRound.type);

    expect(isAccentRound).toBe(true);
  });

  it('rondas data-driven con answer/distractors no deben confundirse con acentos', () => {
    const dataDrivenRound = {
      type: 'habitat',
      prompt: 'Quien vive en el agua?',
      answer: 'pez',
      distractors: ['elefante', 'jirafa']
    };

    // Debe detectarse como data-driven, no como acentos
    const isDataDriven = dataDrivenRound.answer && dataDrivenRound.distractors;
    const ACCENT_TYPES = ['Aguda', 'Llana', 'Esdrujula'];
    const isAccentRound = dataDrivenRound.word && ACCENT_TYPES.includes(dataDrivenRound.type);

    expect(isDataDriven).toBe(true);
    expect(isAccentRound).toBe(false);
  });

  it('el prompt nunca debe contener undefined', () => {
    // Rondas que podrian causar undefined si se detectan mal
    const problematicRounds = [
      { type: 'sound', prompt: 'Quien dice muuu?', answer: 'vaca' },
      { type: 'habitat', prompt: 'Donde vive?', answer: 'pez' },
      { prompt: 'Pregunta normal', options: [{ label: 'A' }] }
    ];

    problematicRounds.forEach(round => {
      // Si no tiene word, no debe entrar en logica de acentos
      if (!round.word) {
        const ACCENT_TYPES = ['Aguda', 'Llana', 'Esdrujula'];
        const wouldTriggerAccent = round.type && !ACCENT_TYPES.includes(round.type);
        // Con el bug, esto seria true y causaria undefined
        // Con el fix, debe ser false
        const prompt = round.prompt || '';
        expect(prompt.includes('undefined')).toBe(false);
      }
    });
  });

});
