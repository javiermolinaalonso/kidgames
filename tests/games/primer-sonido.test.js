/**
 * Tests for Phonics game
 */

describe('Phonics: primer sonido', () => {
  it('carga sus rondas desde un JSON (dataSource)', () => {
    expect(typeof PhonicsGame.dataSource).toBe('string');
    expect(PhonicsGame.roundCount).toBeGreaterThanOrEqual(5);
  });

  it('tiene ID único', () => {
    expect(PhonicsGame.id).toBe('primer-sonido');
  });

  it('tiene título y subtítulo', () => {
    expect(PhonicsGame.title).toBe('Phonics: primer sonido');
    expect(PhonicsGame.subtitle).toBeDefined();
  });

  it('usa el motor quiz', () => {
    expect(PhonicsGame.mode).toBe('quiz');
  });

  it('tiene cursos de primaria ciclo 1', () => {
    expect(PhonicsGame.courses).toContain('p1');
    expect(PhonicsGame.courses).toContain('p2');
  });

  it('tiene área de Inglés', () => {
    expect(PhonicsGame.area).toBe('eng');
  });

  it('tiene curriculum LOMLOE completo', () => {
    expect(PhonicsGame.curriculum).toBeDefined();
    expect(PhonicsGame.curriculum.etapa).toBe('Educación Primaria');
    expect(PhonicsGame.curriculum.competencias.length).toBeGreaterThan(0);
    expect(PhonicsGame.curriculum.criterios.length).toBeGreaterThan(0);
    expect(PhonicsGame.curriculum.saberes.length).toBeGreaterThan(0);
    expect(PhonicsGame.curriculum.source).toContain('educagob');
  });

});
