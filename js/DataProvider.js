/* ==========================================================================
   ColeJuegos · Proveedor de datos
   Carga y cachea JSON de datos de juegos
   ========================================================================== */

/**
 * DataProvider - Sistema de carga de datos JSON para juegos.
 * Permite cargar datos desde archivos JSON estáticos o una API.
 * Incluye caché en memoria para evitar recargas innecesarias.
 */
const DataProvider = {
  cache: {},
  // Cambiar a la URL de una API cuando sea necesario
  basePath: appUrl('data/games'),

  /**
   * Obtiene datos de un juego desde JSON.
   * @param {string} gameId - ID del juego (ej: 'animales')
   * @returns {Promise<Object>} - Datos del juego
   */
  async get(gameId) {
    // Cache hit
    if (this.cache[gameId]) {
      return this.cache[gameId];
    }

    // Cargar JSON
    const url = `${this.basePath}/${gameId}.json`;
    const response = await fetch(url);

    if (!response.ok) {
      throw new Error(`Error cargando datos: ${gameId} (${response.status})`);
    }

    const data = await response.json();
    this.cache[gameId] = data;
    return data;
  },

  /**
   * Carga un archivo de texto del proyecto (p. ej. el SVG de un mapa) y lo cachea.
   * @param {string} path - Ruta relativa a la raíz del proyecto (data/maps/espana.svg)
   * @returns {Promise<string>}
   */
  async getText(path) {
    const key = `text:${path}`;
    if (this.cache[key]) return this.cache[key];
    const response = await fetch(appUrl(path));
    if (!response.ok) throw new Error(`Error cargando ${path} (${response.status})`);
    this.cache[key] = await response.text();
    return this.cache[key];
  },

  /**
   * Precarga datos de varios juegos en paralelo.
   * Útil para cargar todos los juegos de un curso.
   * @param {string[]} gameIds - Array de IDs de juegos
   * @returns {Promise<Object[]>} - Array de datos de juegos
   */
  async preload(gameIds) {
    return Promise.all(gameIds.map(id => this.get(id)));
  },

  /**
   * Limpia la caché (útil para desarrollo).
   */
  clearCache() {
    this.cache = {};
  },

  /**
   * Comprueba si un juego tiene datos cacheados.
   * @param {string} gameId - ID del juego
   * @returns {boolean} - true si está en caché
   */
  isCached(gameId) {
    return !!this.cache[gameId];
  }
};

/**
 * ResourceCache - Carga y cachea los manifests de imágenes (data/resources/*).
 */
const ResourceCache = {
  manifests: {},

  /**
   * @param {string} path - Ruta del manifest relativa a la raíz del proyecto
   * @returns {Promise<Object|null>} manifest o null si no se pudo cargar
   */
  async loadManifest(path) {
    if (this.manifests[path]) return this.manifests[path];
    try {
      const response = await fetch(appUrl(path));
      if (response.ok) {
        this.manifests[path] = await response.json();
        return this.manifests[path];
      }
    } catch (e) {
      console.warn(`No se pudo cargar manifest: ${path}`);
    }
    return null;
  }
};
