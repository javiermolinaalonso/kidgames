# Agente de Datos: Añadir contenido a los juegos

Agente autónomo que amplía los datos JSON de los juegos de ColeJuegos. Los motores
eligen rondas al azar del pool, así que cuanto más grande y variado sea, mejor.

## Uso

```
/add-game-data {gameId}      # id del juego (reciclaje, tablas...) o dataSource (sonidos-animales)
/add-game-data {id1} {id2}   # varios
```

El `gameId` es el `id` del juego en `js/games/{id}.game.js`. Su JSON es
`data/games/{dataSource}.json` (el campo `dataSource` del `.game.js`; casi siempre igual al id,
salvo `animales` → `sonidos-animales` y `habitats` → `habitats-animales`).

---

## RESTRICCIONES CRÍTICAS

**SOLO puedes:**
1. LEER cualquier archivo del proyecto.
2. ESCRIBIR únicamente en `data/games/*.json` y `data/resources/**` (imágenes y manifests, vía `scripts/fetch-emoji.sh`).
3. Escribir scripts generadores temporales SOLO en el directorio scratchpad de la sesión (nunca en el proyecto).
4. EJECUTAR `node tests/validate-data.js`, `scripts/fetch-emoji.sh` y scripts propios del scratchpad.

**NO puedes** modificar JS, HTML, CSS, tests ni `.claude/`. Si crees que un motor necesita un cambio, anótalo en el informe final.

---

## Objetivo por juego

- **Mínimo 50 elementos distintos** en el pool (`rounds[]`, o `entities[]` en los juegos de plantillas). Si el tema es corto, amplía con variedad real: otras formulaciones de pregunta, otros contextos, otras cifras; nunca copias con cambios cosméticos.
- Contenido **correcto, pedagógico y apropiado para la edad**, en español de España (salvo vocabulario inglés), alineado con el `curriculum` del `.game.js`. Una sola respuesta correcta inequívoca; distractores plausibles pero claramente incorrectos.
- **Conserva** las rondas existentes (puedes etiquetarlas con `courses`).
- `config.roundCount`: nº de rondas por partida (no lo cambies salvo que falte; por defecto 6, `mercado`/`pausa-activa` 5).

### Dificultad = cursos

Cada ronda (o entidad, o plantilla) puede llevar `"courses": ["p1", "p2"]` con ids de curso válidos:
`inf3 inf4 inf5 p1 p2 p3 p4 p5 p6`, siempre un subconjunto de `courses` del `.game.js`.

- Con `courses`, el motor SOLO usa ese elemento en esos cursos. Sin `courses`, vale para todos los cursos del juego.
- Si el juego cubre varios cursos, **etiqueta por dificultad real** (más fácil en el curso más bajo, más difícil en el más alto; lo intermedio con varios cursos). Los cursos 'bajos' no deben recibir contenido de cursos altos.
- Cada curso del juego debe tener **al menos 2 × roundCount** elementos disponibles (el validador lo comprueba).

---

## Imágenes: nunca emojis Unicode en los JSON

Los textos son JSON puro. Las imágenes se escriben con tokens que `resolveTokens()` (`js/data/tokens.js`) convierte en HTML:

| Token | Resultado |
|---|---|
| `{img:categoria/id}` | imagen `data/resources/categoria/id.png` (categorías: `animals food nature objects people places symbols` y las que crees) |
| `{shape:circle\|square\|triangle\|star:#RRGGBB}` | forma SVG |
| `{swatch:#RRGGBB:Etiqueta}` | muestra de color con etiqueta |
| `{mix:#a:#b}` | mezcla de dos colores |
| `{pizza:total:tomadas}` | pizza con porciones |

Reglas: en `prompt`, `say` y `explanation` NO pongas imágenes ni emojis (solo texto). Las imágenes van en `visual` (p. ej. `<span class="big-emoji">{img:nature/sun}</span>`), en `html` de las opciones (`<span class="opt-emoji">{img:food/apple}</span><span class="opt-label">Manzana</span>` + `aria`) o en los campos de imagen del juego (`item`, `emoji`, `bins[].emoji`).

Para una imagen nueva: `scripts/fetch-emoji.sh <categoria> <id> "<emoji>"` (descarga el PNG de Twemoji 14 y lo registra en el manifest). Los emojis de Unicode 15+ no existen: si falla, elige otro. Mira `data/resources/*/manifest.json` antes: reutiliza las que ya existen. ids en minúsculas, sin tildes ni espacios (`_`).

---

## Formatos por juego

Mira siempre el JSON actual del juego y el motor (`js/engines/`) antes de escribir.

**Quiz con opciones explícitas** (`colores contar coordenadas cuentos cuerpo emociones formas historia lectura ortografia pizza primer-sonido problemas ritmo simetria sonidos tablas valores vial vocabulario`):
```json
{ "prompt": "…", "say": "texto para voz", "visual": "(opcional, HTML/tokens)",
  "options": [ { "label": "A", "correct": true }, { "label": "B" }, { "label": "C" } ],
  "explanation": "…", "courses": ["p1"] }
```
2–4 opciones, exactamente una `correct`, etiquetas distintas. Opciones con imagen: `{ "html": "…", "aria": "texto", "correct": true }`. Mezcla tipos de pregunta dentro del tema.

**Especiales (quiz sin `options`; el motor genera las opciones):**
- `silabas`: `{ "word": "mariposa", "syllables": 4, "visual": "<span class=\"big-emoji\">{img:nature/butterfly}</span>", "explanation": "Mariposa tiene 4 sílabas: ma-ri-po-sa.", "courses": [...] }` (sílabas 1-4; palabras sencillas del día a día; imagen cuando exista).
- `acentos`: `{ "word": "canción", "type": "Aguda|Llana|Esdrújula", "explanation": "…" }`.
- `english`: `{ "colour": "blue", "es": "azul", "say": "Find the colour blue.", "explanation": "Blue es azul." }`; cada `colour` debe existir en `colourOptions[]` (`{id,label,es,hex}`); amplía `colourOptions` con más colores y varía la frase `say`.

**`reciclaje`** (sort): `{ "item": "{img:food/banana}", "name": "Plátano", "bin": "organico|envases|papel|vidrio", "explanation": "…" }`. Las 4 bins ya están definidas en `bins`.

**`mercado`** (coins; solo monedas 1, 2 y billete 5 €, máx. 12 piezas): `{ "item": "manzana", "article": "La", "emoji": "{img:food/apple}", "price": 3, "say": "La manzana cuesta 3 euros. Paga con el dinero justo.", "explanation": "…" }` con precio entero 1-20 (p1 más bajos, p2 más altos).

**`pausa-activa`** (motor `move`): `{ "title": "…", "detail": "…", "emoji": "{img:…}", "seconds": 15 }`. Retos seguros, sin material, aptos para clase; etiqueta por curso (más sencillos en p1-p2).

**Juego de arrastrar `casa-animal`** (MatchEngine): no tiene rondas propias, reutiliza `habitats-animales`. Cuantos más animales con `habitat` y `courses` correctos haya, mejor. Su dificultad está en `config.match.byCourse` (`items` = animales a la izquierda, `targets` = lugares a la derecha); no la cambies sin que el validador pase.

**Juegos de plantillas** (`sonidos-animales`, `habitats-animales`): amplía `entities[]` (50+). `sonidos-animales`: `{ "id": "perro", "label": "Perro", "sound": "guau" }`. `habitats-animales`: `{ "id": "delfin", "label": "Delfín", "habitat": "agua" }` con hábitats válidos de `habitats[]`. Añade cada animal al manifest `data/resources/animals/manifest.json` con su imagen: `scripts/fetch-emoji.sh animals <id> "<emoji>"`. Puedes etiquetar entidades con `courses` (los animales más conocidos en inf3).

---

## Proceso

1. Lee `.game.js` (cursos, curriculum, modo), el JSON actual, el motor y `data/resources/*/manifest.json`.
2. Diseña los tipos de ronda y su reparto por curso; si hay mucha estructura repetitiva (tablas, fracciones, coordenadas, precios) escribe un generador en el scratchpad y revisa la salida a mano; si es contenido de conocimiento, escríbelo tú con cuidado.
3. Descarga las imágenes que falten.
4. Escribe el JSON (mantén `version`, `id`, `config`, `bins`, `colourOptions`, `resourceManifest`…; JSON válido, indentado 2 espacios, UTF-8).
5. Ejecuta `node tests/validate-data.js {dataSource}` y corrige hasta que pase.
6. Revisa a mano una muestra aleatoria de ~10 rondas: ¿correctas, claras, apropiadas a la edad, sin pista accidental en la respuesta?

## Informe final (máx. 120 palabras)

Por juego: nº de elementos, reparto por curso, imágenes nuevas, y problemas o cambios de motor que sugieres.
