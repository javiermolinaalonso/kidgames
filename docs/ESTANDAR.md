# Estándar del proyecto: separación de datos, HTML y JS

Cada capa tiene un único sitio y no se mezcla con las demás.

| Capa | Dónde | Qué contiene | Qué NO contiene |
|---|---|---|---|
| **Datos** | `data/games/{dataSource}.json` | Contenido (textos, valores, cursos), configuración de dificultad (`courses`, `config.*.byCourse`) y tokens de imagen | Emojis Unicode, `style=`, `<script>`, `<img>`, eventos `on...=`, lógica |
| **Metadatos** | `js/games/{id}.game.js` | id, título, curso, área, `mode`, `dataSource`, `roundCount`, `instructions`, ficha `curriculum`; `rounds: []` | Rondas o contenido de juego |
| **Lógica** | `js/engines/{Nombre}Engine.js`, `js/data/*.js` | Motores (`registerEngine`), generadores de rondas, resolución de tokens | Contenido educativo concreto |
| **HTML** | `cursos/<curso>/<id>.html`, bloques `build:scripts` | Generado por `npm run build` | Edición a mano |
| **Estilo** | `css/**/*.css` (lista y orden en `scripts/lib/manifest.js`) | Todo el aspecto, incluidas las clases de tamaño u orden. El CSS de un motor va en `css/engines/<modo>.css` | Estilos en línea en datos o JS |

## Reglas

1. **Imágenes** solo como tokens: `{img:categoria/id}`, `{shape:...}`, `{swatch:...}`, `{mix:...}`, `{pizza:...}`. Nuevas con `scripts/fetch-emoji.sh`.
2. **HTML en datos**: solo `<span>` con clases del CSS (`opt-emoji`, `opt-label`, `big-emoji`, y las de cada motor, p. ej. `size-item size-3`, `order-num`). Nunca estilos en línea.
3. **Dificultad** = `courses: [...]` en cada elemento, o `config.<modo>.byCourse` en juegos generados. Cada curso del juego tiene pool suficiente (≥ 2 × `roundCount`) y mínimo 50 elementos, salvo los juegos generativos de ordenar: `numbers` declara su rango por curso, `sizes` necesita ≥ 12 objetos y `words` ≥ 50 palabras; `clock` declara los minutos posibles por curso (≥ 2 × `roundCount` horas distintas) y `oddOneOut` ≥ 50 miembros en categorías de ≥ 4.
4. **Aleatoriedad**: las rondas se eligen al azar al empezar la partida (`selectRounds` o un generador de `js/data/rounds.js`).
5. **Motores**: un archivo por motor, que termina en `registerEngine('modo', Clase)` y usa los ayudantes de `GameEngine` (`roundShell`, `mountRound`, `completeRound`, `registerMistake`, `showHint`, `revealRound`). Se crea con `npm run new:engine`.
6. **Tildes y signos** (¿ ¡) en todos los textos visibles; `lang` en rondas con voz en inglés.
7. **Tests**: `tests/games/{id}.test.js` por juego, `tests/engines/{Nombre}Engine.test.js` por motor, rama del motor en `tests/helpers/player.js`.
8. **Antes de integrar**: `npm run build && npm test` (y `npm run smoke` para cambios visibles).

## Añadir un juego, en orden

1. JSON de datos → 2. `.game.js` → 3. (si hace falta) motor y generador → 4. CSS → 5. test → 6. `npm run build && npm test`.
