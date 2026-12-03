/**
 * Tests de validacion de datos JSON para: sonidos-animales
 */

describe('sonidos-animales.json - Validacion de datos', () => {
  let data = null;

  const xhr = new XMLHttpRequest();
  xhr.open('GET', '/data/games/sonidos-animales.json', false);
  try {
    xhr.send();
    if (xhr.status === 200) {
      data = JSON.parse(xhr.responseText);
    }
  } catch (e) {}

  it('el archivo JSON existe y es valido', () => {
    expect(data).toBeDefined();
    expect(data).toBeTruthy();
  });

  it('tiene ID correcto', () => {
    if (!data) return;
    expect(data.id).toBe('sonidos-animales');
  });

  it('tiene config con roundCount', () => {
    if (!data) return;
    expect(data.config).toBeDefined();
    expect(data.config.roundCount).toBeGreaterThan(0);
  });

  it('tiene al menos 15 animales con sonido', () => {
    if (!data) return;
    expect(data.entities.length).toBeGreaterThanOrEqual(15);
  });

  it('todas las entidades tienen id, label y sound', () => {
    if (!data) return;
    data.entities.forEach((entity, index) => {
      if (!entity.id) throw new Error(`Entidad ${index}: falta id`);
      if (!entity.label) throw new Error(`Entidad ${index}: falta label`);
      if (!entity.sound) throw new Error(`Entidad ${index} (${entity.id}): falta sound`);
      expect(entity.id).toBeDefined();
      expect(entity.label).toBeDefined();
      expect(entity.sound).toBeDefined();
    });
  });

  it('no hay IDs duplicados', () => {
    if (!data) return;
    const ids = data.entities.map(e => e.id);
    const duplicates = ids.filter((id, i) => ids.indexOf(id) !== i);
    if (duplicates.length > 0) {
      throw new Error(`IDs duplicados: ${duplicates.join(', ')}`);
    }
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('los IDs son lowercase sin espacios', () => {
    if (!data) return;
    data.entities.forEach(entity => {
      expect(entity.id).toBe(entity.id.toLowerCase());
      expect(entity.id.includes(' ')).toBe(false);
    });
  });

  it('tiene roundTemplates definidas', () => {
    if (!data) return;
    expect(data.roundTemplates).toBeDefined();
    expect(data.roundTemplates.length).toBeGreaterThan(0);
  });

  it('las plantillas tienen prompt y explanation', () => {
    if (!data) return;
    data.roundTemplates.forEach(template => {
      expect(template.prompt).toBeDefined();
      expect(template.explanation).toBeDefined();
    });
  });
});
