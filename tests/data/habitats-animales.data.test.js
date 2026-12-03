/**
 * Tests de validacion de datos JSON para: habitats-animales
 */

describe('habitats-animales.json - Validacion de datos', () => {
  let data = null;

  const xhr = new XMLHttpRequest();
  xhr.open('GET', '/data/games/habitats-animales.json', false);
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
    expect(data.id).toBe('habitats-animales');
  });

  it('tiene config con roundCount', () => {
    if (!data) return;
    expect(data.config).toBeDefined();
    expect(data.config.roundCount).toBeGreaterThan(0);
  });

  it('tiene array de habitats', () => {
    if (!data) return;
    expect(data.habitats).toBeDefined();
    expect(data.habitats.length).toBeGreaterThan(0);
  });

  it('cada habitat tiene id, label y emoji', () => {
    if (!data) return;
    data.habitats.forEach(habitat => {
      expect(habitat.id).toBeDefined();
      expect(habitat.label).toBeDefined();
      expect(habitat.emoji).toBeDefined();
    });
  });

  it('tiene al menos 20 animales con habitat', () => {
    if (!data) return;
    expect(data.entities.length).toBeGreaterThanOrEqual(20);
  });

  it('todas las entidades tienen id, label y habitat', () => {
    if (!data) return;
    data.entities.forEach((entity, index) => {
      if (!entity.id) throw new Error(`Entidad ${index}: falta id`);
      if (!entity.label) throw new Error(`Entidad ${index}: falta label`);
      if (!entity.habitat) throw new Error(`Entidad ${index} (${entity.id}): falta habitat`);
      expect(entity.id).toBeDefined();
      expect(entity.label).toBeDefined();
      expect(entity.habitat).toBeDefined();
    });
  });

  it('todos los habitats referenciados existen', () => {
    if (!data) return;
    const habitatIds = data.habitats.map(h => h.id);
    data.entities.forEach(entity => {
      if (!habitatIds.includes(entity.habitat)) {
        throw new Error(`Entidad "${entity.id}": habitat "${entity.habitat}" no existe`);
      }
      expect(habitatIds).toContain(entity.habitat);
    });
  });

  it('no hay IDs duplicados', () => {
    if (!data) return;
    const ids = data.entities.map(e => e.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('tiene roundTemplates con optionsFrom habitats', () => {
    if (!data) return;
    const habitatTemplate = data.roundTemplates.find(t => t.optionsFrom === 'habitats');
    expect(habitatTemplate).toBeDefined();
  });
});
