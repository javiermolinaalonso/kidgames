/**
 * Tests del núcleo: progreso guardado en el navegador
 */

describe('Cole: progreso', () => {
  const KEY = 'colejuegos.progress.v1';

  it('el progreso de un juego renombrado pasa al id nuevo (move → pausa-activa, phonics → primer-sonido)', () => {
    const before = localStorage.getItem(KEY);
    localStorage.setItem(KEY, JSON.stringify({
      move: { stars: 2, best: 0.8, plays: 3 },
      phonics: { stars: 1, best: 0.5, plays: 1 },
      tablas: { stars: 3, best: 1, plays: 5 }
    }));
    expect(Cole.starsFor('pausa-activa')).toBe(2);
    expect(Cole.starsFor('primer-sonido')).toBe(1);
    expect(Cole.starsFor('tablas')).toBe(3);
    const saved = JSON.parse(localStorage.getItem(KEY));
    expect('move' in saved).toBe(false);
    expect('phonics' in saved).toBe(false);
    before === null ? localStorage.removeItem(KEY) : localStorage.setItem(KEY, before);
  });
});
