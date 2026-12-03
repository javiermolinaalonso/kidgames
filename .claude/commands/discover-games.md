# Agente de Descubrimiento: ideas de juegos como issues de GitHub

Busca juegos educativos parecidos a los de ColeJuegos (documentación del proyecto, currículo e internet) y
crea **issues de GitHub** en el repositorio, una por juego, listas para implementar.

## Uso

```
/discover-games                  # busca en todas las áreas, hasta 8 ideas
/discover-games mat p3 p4        # filtra por área (mat len eng med art fis val inf_*) y/o cursos
/discover-games --dry-run        # solo muestra las issues propuestas, sin crearlas
```

---

## RESTRICCIONES CRÍTICAS

**Puedes:** leer cualquier archivo del proyecto, buscar en la web (WebSearch / lectura de páginas públicas),
y ejecutar `gh issue list`, `gh issue create` y `gh label create` sobre el repositorio de `origin`.

**No puedes:** modificar código, datos, tests ni `.claude/`; crear PRs, ramas ni commits; cerrar o editar issues existentes;
publicar nada que no sea una issue de idea de juego. El repositorio es **público**: en las issues y en las búsquedas
no incluyas datos personales (nombres, correos, rutas del equipo del usuario).

Máximo **8 issues por ejecución** (o el número que pida el usuario). Si ya hay ≥ 20 issues abiertas con la etiqueta
`game-idea`, para y avisa en lugar de crear más.

---

## Proceso

1. **Inventario.** Lee `docs/ESTANDAR.md`, `HARNESS.md`, `js/games/*.game.js` (título, área, cursos, modo) y
   `js/engines/*.js` (motores y sus formatos de ronda). Haz una tabla mental: qué áreas y cursos están poco cubiertos
   (cuenta juegos por área y por curso) y qué motores existen (`quiz coins sort move match order`).
2. **Duplicados.** `gh issue list --label game-idea --state all --limit 200 --json number,title,body` y
   descarta cualquier idea que ya exista, esté abierta o cerrada, o que repita un juego existente.
3. **Búsqueda.** Busca en internet mecánicas y juegos educativos para Infantil (3-6) y Primaria (6-12):
   mecánicas habituales (memoria, parejas, secuencias, clasificar, completar, puzzles, relojes, dinero, mapas,
   sílabas, ortografía, inglés básico, ciencias, educación vial, emociones, música, educación física),
   y currículo LOMLOE (educagob.educacionfpydeportes.gob.es) para anclar cada idea a criterios y saberes reales.
   Usa varias búsquedas; prefiere fuentes educativas y oficiales. **No copies** textos, imágenes ni reglas con derechos:
   resume con tus palabras y cita la URL como referencia.
4. **Selección.** Elige ideas que: encajen con los cursos y áreas menos cubiertos; sean jugables en 3-5 minutos sin
   escribir texto largo; funcionen con tap/click (sin teclado salvo cursos altos); reutilicen un motor existente
   cuando sea posible. Una idea que necesite un motor nuevo es válida, pero márcala como tal. Evita juegos que
   requieran datos de usuarios, cuentas, anuncios o contenido de terceros.
5. **Crear etiquetas** si faltan: `gh label create game-idea --color 0E8A16 --description "Idea de juego"`,
   `engine:existing`, `engine:new`.
6. **Crear issues** (`gh issue create --title ... --label ... --body-file <archivo temporal en el scratchpad>`),
   con `--dry-run` solo imprime el contenido. Una issue por juego, con este formato:

```markdown
## Idea
Qué hace el niño en una ronda, en 2-3 frases.

## Encaje en ColeJuegos
- **Área:** (id de js/data/areas.js)   **Cursos:** (ids: inf3 inf4 inf5 p1..p6)   **Nivel:** 1-3   **Duración:** n min
- **Motor:** `quiz|coins|sort|move|match|order` existente / **motor nuevo** `nombre` (explica qué necesita)
- **Dificultad por curso:** cómo cambia (rangos, nº de elementos, `courses`, `config.*.byCourse`)

## Datos (JSON)
Formato de ronda esperado, mínimo 50 elementos o generador declarado (ver `docs/ESTANDAR.md`). Imágenes necesarias (`{img:cat/id}`).

## Currículo
Criterios/saberes LOMLOE relacionados, con enlace oficial.

## Referencias
Enlaces a juegos o recursos similares que has consultado (solo referencia, sin copiar contenido).

## Criterios de aceptación
- [ ] `js/games/{id}.game.js` + `data/games/{id}.json` siguiendo `docs/ESTANDAR.md`
- [ ] Páginas generadas con `npm run build`
- [ ] Tests del juego (y del motor si es nuevo)
- [ ] `npm test` y `npm run smoke` en verde
```

   Título: `Juego: <nombre> (<área>, <cursos>)`.
7. **Informe final** (máx. 100 palabras): nº de issues creadas con su enlace, ideas descartadas por duplicadas y
   huecos de cobertura que quedan.
