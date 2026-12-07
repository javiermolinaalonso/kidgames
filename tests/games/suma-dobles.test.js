/**
 * Tests del juego 2048: dobla y suma
 */

describe('2048: dobla y suma', () => {
  const data = readGameData('suma-dobles');
  const cfg = data.config.slide2048;

  it('carga sus datos desde un JSON, sin rondas propias y con una única partida', () => {
    expect(SumaDoblesGame.dataSource).toBe('suma-dobles');
    expect(SumaDoblesGame.rounds.length).toBe(0);
    expect(SumaDoblesGame.roundCount).toBe(1);
    expect(data.config.roundCount).toBe(1);
  });

  it('metadatos: motor slide2048, Matemáticas, de 1º a 6º', () => {
    expect(SumaDoblesGame.mode).toBe('slide2048');
    expect(SumaDoblesGame.area).toBe('mat');
    expect(SumaDoblesGame.courses.join()).toBe('p1,p2,p3,p4,p5,p6');
    expect(SumaDoblesGame.curriculum.source).toContain('educagob');
  });

  it('la meta no baja con el curso y las ayudas se retiran al crecer', () => {
    const courses = SumaDoblesGame.courses;
    for (let i = 1; i < courses.length; i++) expect(cfg.byCourse[courses[i]].target >= cfg.byCourse[courses[i - 1]].target).toBe(true);
    expect(cfg.byCourse.p1.fourChance).toBe(0);
    expect(cfg.byCourse.p1.speakSums).toBe(true);
    expect(cfg.byCourse.p4.showSums).toBe(false);
  });

  it('cada curso genera una partida con su tablero y su meta', () => {
    SumaDoblesGame.courses.forEach(course => {
      const r = generateSlide2048Rounds(data, course);
      expect(r.length).toBe(1);
      expect(r[0].size).toBe(cfg.byCourse[course].size);
      expect(r[0].prompt).toContain(String(cfg.byCourse[course].target));
    });
  });
});
