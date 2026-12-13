# Arnés para Agentes de IA — ColeJuegos

Guía técnica para agentes de IA que desarrollen o modifiquen juegos educativos en ColeJuegos.

---

## Visión General

ColeJuegos es una plataforma de juegos educativos alineados con el currículo LOMLOE español para Educación Infantil (3-6 años) y Primaria (6-12 años). Cada juego debe ser pedagógicamente sólido, accesible y coherente con la identidad visual de la marca.

---

## Arquitectura del Proyecto

```
primaria/
├── js/
│   ├── core.js                 # Utilidades compartidas (objeto Cole): progreso, voz, sfx
│   ├── DataProvider.js         # Carga data/games/*.json y manifests de imágenes
│   ├── data/
│   │   ├── paths.js            # APP_ROOT / appUrl(): rutas relativas, despliegue en cualquier carpeta
│   │   ├── courses.js, areas.js
│   │   ├── visuals.js          # SVG de formas, pizza, mezcla de colores
│   │   ├── tokens.js           # resolveTokens(): {img:..}, {shape:..}, {swatch:..}...
│   │   ├── rounds.js           # selección por curso y generadores de rondas aleatorias
│   │   ├── catalog-index.js    # GENERADO: índice ligero de juegos para portada y catálogo
│   │   └── upcoming.js         # propuestas futuras (catálogo)
│   ├── engines/
│   │   ├── GameEngine.js       # Base: ciclo de ronda, feedback, resultados + registerEngine()
│   │   └── {Nombre}Engine.js   # Un archivo por motor; termina con registerEngine('modo', Clase)
│   └── games/
│       ├── GameRegistry.js     # Registro de juegos (usa ENGINES[game.mode])
│       └── {id}.game.js        # Metadatos de un juego (sin rondas)
├── data/games/{dataSource}.json  # Contenido de cada juego
├── data/resources/              # Imágenes (Twemoji) + manifest por categoría
├── cursos/<curso>/             # GENERADAS por scripts/build.js (<curso> = slug de courses.js: 3-primaria, infantil-4-anos…)
│   ├── index.html              #   página del curso
│   ├── {id}.html               #   juego + ficha para buscadores
│   └── <área>/index.html       #   juegos del curso en un área (si tiene 2 o más)
├── scripts/                     # build.js, serve.js, new-engine.js, fetch-emoji.sh
└── tests/                       # run.js, validate-data.js, helpers/, engines/, games/, data/
```

### Qué se genera y qué se escribe a mano

Las páginas `cursos/**` y los bloques `<!-- build:scripts -->` de `index.html`,
`juegos.html`, `contenido.html` y `juego.html` **no se editan**: salen de `npm run build`
a partir de lo que exista en `js/engines/` y `js/games/`. `npm test` falla si están desactualizados.

Las páginas `cursos/**` llevan contenido estático para buscadores
(`scripts/lib/seo.js`): título y descripción por curso, ficha con instrucciones, ejemplos reales
de retos del curso (sacados del JSON), currículo LOMLOE filtrado al ciclo, enlaces a juegos
relacionados, canonical, Open Graph y JSON-LD. Todo sale de los `.game.js` y los JSON: no hay
texto a mano por juego. La URL pública es `homepage` de `package.json` (al cambiar de dominio,
basta con cambiarla y ejecutar `npm run build`). `tests/check-seo.js` comprueba canonical,
`<h1>`, JSON-LD, títulos y descripciones únicos, enlaces internos, `og:image` y sitemap.

La portada (tarjetas de curso y juegos por área) y el catálogo (`contenido.html`) también salen
en el HTML: `scripts/lib/catalog.js` los rellena entre marcas `<!-- build:<nombre> -->`; el JS solo
cambia de etapa y pone las estrellas. Estas dos páginas no cargan los `.game.js`: usan `js/data/catalog-index.js`
(generado, solo `id`, `title`, `emoji`, `area`, `courses` y `level`), y la ficha ⓘ trae el `.game.js`
y `curriculum.js` al pulsarla (`GameRegistry.loadFull`, `Cole.openCurriculum`). El sitemap lleva `<lastmod>`: `scripts/lastmod.json` guarda
una huella de lo que se lee en cada página (y de los datos del juego) y la fecha solo cambia si cambia.

**Imágenes para compartir:** `npm run og` dibuja con Chrome una imagen 1200×630 por ficha y por curso
(`img/og/<curso>/<juego>.png`, con Twemoji) y vuelve a hacer el build. `scripts/og.json` guarda su
huella: si cambias título, subtítulo, emoji, área o curso de un juego, `npm test` avisa hasta que
ejecutes `npm run og` (solo redibuja las que han cambiado; `-- --all` para todas).
Dentro de la app, enlaza a los juegos con `gameUrl(id, curso)` (no con `juego.html`, que es `noindex`).

**Estilos:** `npm run build` junta todas las hojas de `css/**` en `css/colejuegos.css` (una sola
petición, con `?v=<hash>` para la caché). Edita siempre las hojas de origen, nunca el paquete.

**Legal y estadísticas** (`scripts/lib/legal.js`, datos en `config` de `package.json`):
`aviso-legal.html`, `privacidad.html` y `cookies.html` se generan con el titular y el correo de
contacto. La web no usa cookies; las visitas se cuentan con un píxel de GoatCounter
(`config.goatcounter`) solo en `config.analyticsHost` y respetando Do Not Track / GPC, y
`Cole.recordResult` manda el evento `completado/<ruta>`. **Si añades algo que se guarde en el
navegador o un servicio externo, actualiza `STORAGE` y los textos de legal.js.**
`sobre.html` («Sobre ColeJuegos», `aboutPage` en legal.js) va en el pie y en el sitemap; cambia
`REVIEWED` cuando revises el contenido. El JSON-LD de todas las páginas comparte el mismo `WebSite`
(`<SITE>#website`) y `Organization` (`<SITE>#organization`) de `siteGraph()` en `scripts/lib/seo.js`.
Las guías docentes (`guias/*.html`, «Actividad para el aula») salen de `GUIDES` en `scripts/lib/guias.js`
con `seo.guidePage`: HTML sin JavaScript, imprimible (`css/pages/guias.css`), en el sitemap, en el pie
(«Para docentes») y en las fichas que lista `games`. El aviso de revisión depende solo de `review`:
`{ status: 'pendiente' }` o `{ status: 'revisada', fecha: '…' }`.
`scripts/indexnow.js` avisa a Bing y otros buscadores de las páginas cambiadas en cada despliegue.

## Comandos

| Comando | Qué hace |
|---|---|
| `npm start` | Servidor local sin caché (`--port N`) |
| `npm run build` | Regenera páginas y listas de scripts |
| `npm run og` | Dibuja las imágenes para compartir que falten o hayan cambiado y hace el build |
| `npm test` | Sintaxis, build, datos, tests unitarios y partida completa de cada juego×curso |
| `npm run test:data` | Solo valida `data/games/*.json` |
| `npm run smoke` | Navegador real (Chrome, `CHROME_PATH` si no está en la ruta típica) |
| `npm run new:engine -- <modo> <Nombre>` | Crea motor + test y ejecuta build |
| `node scripts/app-web.js` | Monta `app/www/`, la copia de la web para la app Android (ver [App Android](#app-android)) |

Estándar de separación datos / HTML / JS: **`docs/ESTANDAR.md`** (el validador y los tests lo comprueban).

## Reglas de Desarrollo

### Nuevo juego (con un motor existente)

1. `js/games/{id}.game.js`: metadatos + `dataSource` + `roundCount`, `rounds: []`, y `GameRegistry.add()`.
2. `data/games/{dataSource}.json` con **≥ 50** elementos (ver `/add-game-data`), `courses` por dificultad.
3. `tests/games/{id}.test.js` con estructura y currículo.
4. `npm run build && npm test`.

### Nuevo motor (ordenar, puzzles…)

1. `npm run new:engine -- order Order` genera `js/engines/OrderEngine.js` y `tests/engines/OrderEngine.test.js`.
2. El motor extiende `GameEngine` y usa los ayudantes de la base en lugar de montar su propio feedback:
   `roundShell()` (esqueleto), `mountRound()` (pintar + voz + foco), `completeRound()` (acierto),
   `registerMistake()` + `showHint()` (fallo con pista), `revealRound()` (solución tras agotar intentos), `isLastRound()`.
   `mountRound()` y `renderResults()` llaman a `scrollToGameTop()`: al cambiar de pantalla la vista vuelve al inicio
   del juego (`#game-app`). Si el motor pinta el stage sin `mountRound()`, llámalo él; nunca dentro de una ronda.
3. Termina el archivo con `registerEngine('order', OrderEngine);`. No hay que tocar `GameRegistry`.
4. Añade su rama en `tests/helpers/player.js` (`playStep`) para que el contrato juegue sus partidas.
5. Si necesita rondas generadas aleatoriamente, añade un generador en `js/data/rounds.js` y llámalo desde `GameRegistry` como hacen `generateRandomRounds` / `generateMatchRounds`.
6. `npm run build && npm test`.

### Checklist de cada juego

- [ ] ID único (minúsculas, sin espacios) y título claro
- [ ] Pool ≥ 50 elementos; `courses` válidos; ≥ 2×`roundCount` por curso
- [ ] Cada ronda con `explanation` educativa; sin emojis Unicode en el JSON (usar `{img:...}`)
- [ ] Ficha `curriculum` completa con fuente oficial
- [ ] Textos con tildes y signos de apertura (¿ ¡)
- [ ] `npm test` en verde

## Motores disponibles

| Modo | Clase | Uso |
|---|---|---|
| `quiz` | QuizEngine | Preguntas con 2-5 opciones (incluye sílabas, acentos, colores en inglés; 5 opciones en una fila, p. ej. las vocales). Enunciado con programa: `code` (lista de líneas de pseudocódigo, 4 espacios por nivel de sangría) se pinta numerado y coloreado por tipo de bloque (`css/engines/code.css`); `keepOrder: true` no baraja las opciones. Generadores en `js/data/rounds.js`: `config.sequence` (series), `config.clock`, `config.oddOneOut` y `config.calculo` (`generateCalcRounds`: cálculo mental con tipos `add`, `sub`, `double`, `half`, `mul`, `div`, `mul10`, `div10`, `fraction`, `percent`, `combo` por curso en `byCourse[curso].ops`; decimales como enteros escalados con `scale`; distractores ±1, ±10 y errores típicos) |
| `coins` | CoinsEngine | Pagar importes con monedas de 1, 2 y billete de 5 € |
| `sort` | SortEngine | Clasificar en contenedores; textos configurables con `config.sort` (`prompt`, `say`, `binAria`, `hint`, `lang` para la voz y el texto en otro idioma); `say` por ronda sustituye a la frase hablada; sin `item` ni `sentence` (solo con `lang`) la tarjeta muestra la palabra escrita |
| `move` | MoveEngine | Pausas activas con temporizador |
| `match` | MatchEngine | Arrastrar elementos a su destino (o tocar y colocar); `generateMatchRounds` en `js/data/rounds.js` según `config.match.kind`: animales y hábitats (por defecto), `pairs` (pares de texto) o `emotions` (situaciones de `entities[]` a `emotions[]`; `also` evita como destino otras emociones razonables) |
| `order` | OrderEngine | Ordenar tocando en secuencia; builders `numbers`, `sizes`, `words`, `sequence` (viñetas de `sequences[]`), `letters` (letras desordenadas de `words[]` con `img`; ronda con `visual` y `keepOrder`, letras repetidas comparten id) en `js/data/rounds.js` (`config.order.kind`) |
| `wordsearch` | WordSearchEngine | Sopa de letras: arrastrar (o tocar primera y última letra) para encontrar palabras de un tema; generador `generateWordSearchRounds` en `js/data/rounds.js` (`config.wordsearch.byCourse`: tamaño, nº de palabras, direcciones, Ñ) |
| `crossword` | CrosswordEngine | Crucigrama: tocar casilla o pista para elegir palabra (otra vez en un cruce cambia de dirección), teclado propio QWERTY (Ñ según curso) y físico; cada palabra se comprueba al llenarse; pista que revela una letra; generador `generateCrosswordRounds` (`buildCrossword`, `numberCrossword`) en `js/data/rounds.js` (`config.crossword.byCourse`: nº de palabras, longitudes, tamaño máximo, tipo de pista image / image+text / text, Ñ, margen de fallos) |
| `slide2048` | Slide2048Engine | 2048: botones en cruz, flechas o WASD y deslizar (Pointer Events, `touch-action: none`); una fusión por ficha y movimiento; «Ver sumas» (y voz en 1º-2º); meta con «Seguir jugando» o «Terminar»; tablero lleno con mensaje positivo; récord por curso; estrellas por ficha más alta (`resultSummary()`); lógica pura `move2048`, `spawn2048`, `canMove2048` en `js/data/rounds.js` (`config.slide2048.byCourse`: tamaño, meta, probabilidad del 4, ayudas, estrellas) |
| `memory` | MemoryEngine | Memory de parejas: levantar cartas de dos en dos (giro 3D, sin giro con movimiento reducido), vista previa opcional, solo parejas de imágenes iguales (sin texto); las estrellas salen de los intentos frente a las parejas (sobrescribe `resultSummary()` de `GameEngine`); generador `generateMemoryRounds` en `js/data/rounds.js` (`config.memory.byCourse`: parejas, vista previa, columnas, umbrales de estrellas; `decks[].courses` reparte las barajas por curso, y el validador impide dos parejas con la misma imagen en una baraja) |
| `coloring` | ColoringEngine | Colorear mandalas: galería de mandalas dentro de la ronda, bote de pintura (cada toque rellena una sección SVG entera), repintar, deshacer, cambio de mandala con confirmación propia, guardar PNG; sin fallos (sobrescribe `resultSummary()` con 3 estrellas); generador `buildMandala` y `generateColoringRounds` en `js/data/rounds.js` (`mandalas[]`: centro y anillos con pétalos, forma `sector`/`wave`/`petal`, adornos; `config.coloring.byCourse`: secciones, tamaño mínimo, colores) |
| `sudoku` | SudokuEngine | Sudoku 4×4, 6×6 o 9×9 (números o dibujos): al tocar una casilla se elige cualquier valor y, si repite, se señala la casilla con la que choca (ayuda opcional `showAvailable` por curso: el teclado solo deja los valores posibles); generador `generateSudokuRounds` con solución única en `js/data/rounds.js` (`config.sudoku.byCourse`: tamaño, bloque, vacías, lógica exigida; un único sudoku por partida con `config.roundCount: 1`, margen de fallos) |
| `map` | MapEngine | Tocar en un mapa SVG (`data.map`, p. ej. `data/maps/espana.svg`) la región o el trazo que se nombra: cada elemento es `<g id class="map-feature" data-kind data-group>` (ríos y cordilleras con un `.map-hit` ancho para el dedo); acierto por `id` o por `data-group` (comunidad entera); el fallo dice qué se ha tocado y al agotar `config.map.attempts` se ilumina la correcta; zoom con botones, pellizco y Ctrl + rueda, arrastre con zoom; generador `generateMapRounds` en `js/data/rounds.js` (`regions[]` con `type`, `label`, `parent`; `config.map.types` con `kind`, `match`, `prompt`; `config.map.byCourse`: `types`, `focus: 'parent'` para centrar en la región madre, `perGroup`, `tones`, `borders`, `lines`) |
| `program` | ProgramEngine | Robot programable: se escribe el programa entero (fichas que se borran una a una, la última o todas; contador «Movimientos: n / límite» que bloquea los botones) y «¡Adelante!» lo anima casilla a casilla con huellas («Ver el final» lo termina de golpe; sin deslizamientos con movimiento reducido); controles por curso `absolute` (↑ ↓ ← →) o `relative` (avanza, retrocede, giros; orientación visible, los giros cuentan); «Otra vez» repite el tablero sin restar (cuenta el mejor intento); estrellas por objetos recogidos frente al máximo alcanzable (`resultSummary()`). Reglas puras comunes a todas las temáticas en `js/data/rounds.js`: `programApply`, `programBlocked`, `programCanAdd`, `runProgram`, `programMaxCoins` (DFS con poda), `programValidateBoard`, `buildProgramBoard` y `generateProgramRounds` con semilla (`programRng`); temática en `config.program.theme` (`robot`, `item`, `wall`), tableros fijos en `boards[]` y nivel en `config.program.byCourse` (`controls`, `size`, `maxMoves`, `coins`, `walls`, `partial`, `fixed`). Opcionales (desactivados por defecto): **bucles** con `repeat: {enabled, max}` (cada ficha ×1…×max con selector táctil al pulsarla o cifras del teclado; cuenta como un movimiento y pisa todas sus casillas; fichas `{instr, times}`, `programStep`; tableros de `buildProgramLoopBoard` con `runs` y `slack`, que sin bucles no llegan al máximo) y **meta** con `goal: true` en el nivel y `goal: [x, y]` en el tablero (solo cuenta si el programa termina en ella; `theme.goal`) |

---

## Validación de Lenguaje

### Expresiones a evitar:

| Evitar | Usar |
|--------|------|
| "¡Genial, campeón!" | "Muy bien hecho." |
| "Vaaaale" | "Puedes intentarlo de nuevo." |
| "El circulito" | "El círculo" |
| "¡Súper mega bien!" | "¡Excelente!" |
| "Ups, fallaste" | "Casi. Prueba otra vez." |

### Formato de explicaciones:

Cada `explanation` debe:
1. Ser una oración completa
2. Explicar el "por qué" (no solo el "qué")
3. Usar vocabulario correcto (no simplificado)
4. Tener entre 10 y 50 palabras

Ejemplo correcto:
```
"El círculo es redondo, sin esquinas ni lados rectos."
```

Ejemplo incorrecto:
```
"¡Muy bien! Esa es."
```

---

## Proceso de Revisión

Antes de hacer commit, ejecutar:

1. **Tests automatizados**:
   - Ejecutar `npm test`
   - Verificar 100% tests pasan

2. **Revisión manual**:
   - Jugar el juego completo
   - Verificar audio (voz y efectos)
   - Comprobar responsividad
   - Revisar accesibilidad (tab navigation)

3. **Checklist curricular**:
   - Verificar URL de Educagob funciona
   - Confirmar competencias son del ciclo correcto
   - Validar saberes básicos corresponden

---

## Errores Comunes

### 1. Rondas sin explicación
**Error**: `explanation: undefined`
**Solución**: Añadir `explanation` a cada ronda

### 2. ID duplicado
**Error**: "El juego ya está registrado"
**Solución**: Usar ID único

### 3. Curso inválido
**Error**: Juego no aparece en el lobby
**Solución**: Usar IDs válidos: inf3-inf5, p1-p6

### 4. Motor incorrecto
**Error**: Fallo al renderizar rondas
**Solución**: Verificar que `mode` coincide con estructura de `rounds`

---

## Referencias

- **LOMLOE**: [educagob.educacionfpydeportes.gob.es](https://educagob.educacionfpydeportes.gob.es)
- **BRANDBOOK.md**: Guía de estilo visual y lenguaje
- **tests/**: Ejemplos de estructura válida

---

*Este documento es la guía autoritativa para agentes de IA que trabajen en ColeJuegos.*

## CSS

La hoja de estilos está dividida en `css/base`, `layout`, `pages`, `game`, `engines` y `motion`. El orden de carga
(la cascada) está en `CSS_ORDERED` de `scripts/lib/manifest.js`; `npm run build` escribe los `<link>` de todas las páginas
y `npm test` falla si hay un `.css` que no esté en el manifiesto. Un motor o tipo de juego nuevo añade su propio
`css/engines/<modo>.css` (el scaffolder lo crea) y se carga solo, al final. Los `@media` generales siguen en `motion/responsive.css`.

## App Android

La app de Android (Capacitor) vive en `app/` con su propio `package.json`: la web no depende de Capacitor.
Lleva dentro una copia de la web (`app/www/`, no se versiona) que monta `scripts/app-web.js` a partir de lo que
publica `pages.yml` (`scripts/lib/deploy.js`), sin estadísticas, con los enlaces a carpetas pasados a `index.html` y
con `app/web/app-native.js` (puerta para adultos en los enlaces externos y voz con el motor del sistema).
`tests/check-app.js` lo comprueba en `npm test`. Requisitos, comandos, firma y lista para Google Play:
**[`app/README.md`](app/README.md)**. Qué falta por llegar a la app desde la última versión publicada (etiqueta
`android-v<versionName>`): `npm run app:diff`; publicar otra: `npm run app:release -- <patch|minor|major>` (ver
«Publicar una versión nueva» en `app/README.md`). Si un cambio de la web añade un recurso externo, un servicio o datos que se
envían, revisa también la copia de la app y el apartado de la app en `privacidad.html` (`scripts/lib/legal.js`).
