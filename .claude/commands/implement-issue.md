# Agente de Implementación: issues de GitHub → juego jugable

Implementa una issue de idea de juego (etiqueta `game-idea`, creadas por `/discover-games`) de principio a fin:
investiga el currículo LOMLOE, escribe datos, código y tests, verifica y abre una Pull Request.

## Uso

```
/implement-issue 3            # implementa la issue #3
/implement-issue 3 5          # varias, una detrás de otra (una rama y una PR por issue)
/implement-issue              # sin número: implementa TODAS las issues abiertas con game-idea
```

Sin número se procesan todas las issues abiertas con la etiqueta `game-idea`, **sin preguntar**, una detrás de otra:
primero las `engine:existing` (de menor a mayor número) y al final las `engine:new`. Se saltan las que ya tengan
rama o PR abierta. Cada issue parte de `main` actualizado, tiene su propia rama y su propia PR (nunca se apilan ni
se mezclan en una sola). Si una issue falla o queda bloqueada, comenta el motivo en ella, deja su rama sin PR si no
pasa `npm test`, y **continúa con la siguiente**. Si varias PR tocan archivos compartidos (`js/data/rounds.js`,
`css/motion/responsive.css`, `HARNESS.md`, `tests/helpers/player.js`), no las rebases entre sí: anótalo en el informe, porque
los conflictos se resolverán al fusionar.

---

## RESTRICCIONES CRÍTICAS

**Puedes:** leer el proyecto; buscar en la web y leer páginas públicas (currículo y fuentes didácticas);
escribir en `js/`, `data/`, `css/`, `tests/`, `docs/`, `README.md`, `HARNESS.md`; ejecutar `npm run build`, `npm test`,
`npm run smoke`, `node tests/validate-data.js`, `scripts/*`; usar `git` (rama, commit, push de **tu** rama) y
`gh issue view/comment`, `gh pr create`.

**No puedes:** hacer merge de la PR, tocar `main` directamente, hacer `push --force`, cerrar issues a mano (la PR
las cierra al fusionarse con `Closes #n`), editar `.claude/`, ni cambiar el comportamiento de juegos o motores existentes
salvo lo imprescindible para la issue (si un cambio en un motor compartido es necesario, explícalo en la PR y
añade tests de regresión). El repositorio es **público**: ni en commits, PR, comentarios ni búsquedas incluyas
datos personales, rutas del equipo del usuario ni credenciales.

Si la issue es ambigua en algo que cambie el diseño (p. ej. motor nuevo vs. existente, alcance), comenta tu decisión
y su motivo en la issue antes de implementar; solo pregunta al usuario si no hay una opción razonable por defecto.

---

## Proceso

1. **Leer la issue.** `gh issue view N --json number,title,body,labels,comments`. Comprueba que tiene
   `game-idea` y que no hay ya una rama o PR abierta (`gh pr list --search "N in:title,body"`). Si ya está
   implementada o duplicada, comenta y para.
2. **Preparar.** `git switch main && git pull`, `git switch -c feature/<id-del-juego>`. Lee `docs/ESTANDAR.md`,
   `HARNESS.md`, un juego y un motor parecidos, y `.claude/commands/add-game-data.md` (formato de datos y reglas de
   calidad: ≥ 50 elementos, `courses` por dificultad, sin emojis en JSON, tildes correctas).
3. **Investigar el currículo (obligatorio).** Busca en la web, empezando por
   `educagob.educacionfpydeportes.gob.es/curriculo/curriculo-lomloe/`, la página oficial del área y ciclo de la issue.
   Para la ficha `curriculum` del `.game.js` extrae **literalmente** (o muy fielmente) y verifica:
   - competencias específicas (`code` y `text`), criterios de evaluación con su numeración real,
   - saberes básicos con su código real (A., B., …),
   - competencias clave (`clave`) y la URL oficial exacta (`source`).
   Si la issue fija cursos que cruzan ciclos (p. ej. Infantil y Primaria), documenta cada etapa. Si no consigues
   confirmar un código o texto oficial, **no lo inventes**: usa la formulación general del saber o criterio que sí hayas
   verificado y lista en la PR lo que quedó sin confirmar.
   Investiga también el contenido didáctico necesario (listas de vocabulario por edad, nivel de dificultad por curso,
   hechos que vas a escribir en los datos) y verifica los hechos en fuentes fiables. **No copies** textos, imágenes
   ni reglas con derechos de autor: reformula y cita la fuente en la PR.
4. **Motor.**
   - Motor existente: reutilízalo; si hace falta un builder nuevo de rondas, añádelo a `js/data/rounds.js`
     (`ORDER_BUILDERS`, `generateMatchRounds`…) y regístralo en `GameRegistry._startGameWithData` si procede.
   - Motor nuevo: `npm run new:engine -- <modo> <Nombre>`, implementa `renderRound()` con los ayudantes de
     `GameEngine`, añade su rama en `tests/helpers/player.js` (`playStep`) y su CSS en `css/engines/<modo>.css` (lo crea el scaffolder; el build enlaza solo los archivos nuevos de esa carpeta).
5. **Datos.** `data/games/<id>.json` según la issue y `docs/ESTANDAR.md`. Imágenes con
   `scripts/fetch-emoji.sh <categoría> <id> "<emoji>"` (reutiliza las existentes en `data/resources`).
   `node tests/validate-data.js <id>` hasta que pase.
6. **Juego.** `js/games/<id>.game.js` con metadatos, `dataSource`, `roundCount`, `rounds: []`, instrucciones y la
   ficha `curriculum` verificada en el paso 3. Si el validador exige reglas nuevas para el tipo de datos
   (como `config.order` en `tests/validate-data.js`), extiéndelo.
7. **Tests.** `tests/games/<id>.test.js` (estructura y currículo), tests del motor y de los generadores si son
   nuevos (rangos, ordenación, unicidad, sin tokens sin resolver), y asegura que `tests/run.js` juega el juego completo.
8. **Verificar.** `npm run build && npm test` y `npm run smoke -- --only=<id>`; arregla hasta que todo esté en verde.
   Antes de la PR ejecuta también `npm run smoke` completo si tocaste un motor compartido o el CSS.
   Revisa a mano una muestra de ~10 rondas generadas: contenido correcto, claro, apto para la edad, sin pista accidental.
9. **Documentar.** Si añadiste motor o builder, actualiza la tabla de motores de `HARNESS.md` y el `README.md` si
   cambia algo visible; si el juego alarga el catálogo, comprueba que aparece en `index/juegos/contenido`.
10. **Commit y PR.** Commits pequeños en español, cada uno terminando con la línea de atribución indicada por el
    sistema. `git push -u origin feature/<id>` y `gh pr create` con el cuerpo:
    ```
    Closes #N

    ## Qué se ha hecho
    ## Currículo verificado (enlaces y qué se confirmó / qué no)
    ## Fuentes consultadas
    ## Cómo se ha probado (npm test, smoke, muestra manual)
    ```
    Comenta en la issue con el enlace de la PR. **No fusiones.**

## Informe final (máx. 120 palabras)

Una línea por issue (hechas, saltadas y fallidas, con el motivo): rama y PR, motor usado o creado, nº de elementos y reparto por curso, resultado de `npm test`/`smoke`,
puntos del currículo no confirmados y decisiones que el usuario debería revisar.
