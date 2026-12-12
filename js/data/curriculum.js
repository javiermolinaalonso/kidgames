/* ==========================================================================
   ColeJuegos · Ficha curricular de un juego para un curso
   Fuente única de la ficha estática (scripts/lib/seo.js), su JSON-LD y la
   ficha modal (Cole.openCurriculum): las tres salen de curriculumFor().

   En el .game.js, dentro de `curriculum`:
     cursos: { p2: { ciclo, source, competencias, criterios, saberes, nota } }
       sustituye esos campos solo en ese curso (p. ej. el ciclo y su enlace).
     complementary: ['p2']
       en esos cursos el juego es práctica complementaria: no se afirma
       alineación con el currículo (sin educationalAlignment) y se muestra la nota.

   Textos de búsqueda de la ficha (opcional, campo `seo` del .game.js): pageCopy().
     seo: { title, h1, lead, description, anchor, enCasa: [],
            cursos: { p3: { practica, ejemplos: [{ title, match, only, answer, n }] } } }
     Si hay `cursos`, solo los cursos listados tienen textos de búsqueda; el resto queda como estaba.
     ejemplos: con `explain: true` el ejemplo (y su `match`) es la explicación de la ronda, no el enunciado.
     En los textos, {curso}, {duracion} y {practica} se sustituyen por los del curso.
     El nombre del juego en su interfaz sigue siendo game.title.
   ========================================================================== */

const Curriculum = (() => {
  const COMPLEMENTARY_NOTE = 'Práctica complementaria: en el currículo básico estatal estos contenidos no figuran en el ciclo de este curso.';

  /**
   * Del currículo de un juego que cubre varios cursos, lo que corresponde a un curso:
   * quita lo marcado como "Infantil…" en Primaria (y al revés), y lo marcado "(3º-4º)" fuera de ese rango.
   * Si el filtro lo dejara vacío, devuelve la lista entera.
   */
  function forCourse(list, course, text = x => x) {
    if (!Array.isArray(list)) return [];
    if (!course) return list;
    const n = course.stage === 'Primaria' ? Number(course.id.slice(1)) : 0;
    const isInf = x => /^Infantil\b/.test(text(x));
    const anyInf = list.some(isInf);
    const keep = list.filter(x => {
      const t = text(x);
      if (course.stage === 'Infantil') return anyInf ? isInf(x) : true;
      if (isInf(x)) return false;
      const m = t.match(/\((\d)º(?:\s*-\s*(\d)º)?\)/);
      return !m || (n >= Number(m[1]) && n <= Number(m[2] || m[1]));
    });
    return keep.length ? keep : list;
  }

  /**
   * Ficha de un juego para un curso (objeto de COURSES), o la general si no hay curso.
   * @returns {{etapa, ciclo, area, source, clave, competencias, criterios, saberes,
   *            complementary: boolean, complementaryCourses: string[], nota: string}}
   */
  function curriculumFor(game, course) {
    const base = game.curriculum || {};
    const own = (course && base.cursos && base.cursos[course.id]) || {};
    const cur = { ...base, ...own };
    const complementaryCourses = Array.isArray(base.complementary) ? base.complementary : [];
    const complementary = !!course && complementaryCourses.includes(course.id);
    return {
      etapa: cur.etapa || '',
      ciclo: cur.ciclo || '',
      area: cur.area || '',
      source: cur.source || '',
      clave: Array.isArray(cur.clave) ? cur.clave : [],
      competencias: forCourse(cur.competencias, course, k => k.code),
      criterios: forCourse(cur.criterios, course),
      saberes: forCourse(cur.saberes, course),
      complementary,
      complementaryCourses,
      nota: own.nota || (complementary ? COMPLEMENTARY_NOTE : '')
    };
  }

  /**
   * Objetos AlignmentObject (schema.org) de la ficha: uno por competencia específica,
   * de tipo "practices" (el juego practica, no enseña ni certifica). Ninguno si es práctica complementaria.
   */
  function alignments(c) {
    if (c.complementary) return [];
    return c.competencias.map(k => ({
      '@type': 'AlignmentObject', alignmentType: 'practices', educationalFramework: 'LOMLOE',
      targetName: `${c.area} ${k.code}`, targetDescription: k.text, ...(c.source ? { targetUrl: c.source } : {})
    }));
  }

  /**
   * Textos de búsqueda de un juego en un curso (título, h1, entradilla…), o null si el juego no los tiene.
   * Los usan la ficha estática (scripts/lib/seo.js) y la pantalla de inicio del juego (GameEngine).
   */
  function pageCopy(game, course) {
    const s = game && game.seo;
    if (!s || !course || !(game.courses || []).includes(course.id)) return null;
    if (s.cursos && !s.cursos[course.id]) return null;
    const own = (s.cursos && s.cursos[course.id]) || {};
    const vars = { curso: course.name, duracion: game.duration || '', practica: own.practica || '' };
    const fill = t => String(t || '').replace(/\{(\w+)\}/g, (m, k) => (k in vars ? vars[k] : m));
    const pick = k => fill(own[k] || s[k]);
    return {
      title: pick('title'), h1: pick('h1'), lead: pick('lead'), description: pick('description'), anchor: pick('anchor'),
      enCasa: (own.enCasa || s.enCasa || []).map(fill),
      ejemplos: own.ejemplos || s.ejemplos || []
    };
  }

  return { forCourse, curriculumFor, alignments, pageCopy, COMPLEMENTARY_NOTE };
})();

if (typeof module !== 'undefined' && module.exports) module.exports = Curriculum;
