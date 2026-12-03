# Revisor de Juegos ColeJuegos

Revisa un juego de ColeJuegos antes de hacer commit.

## Uso

```
/review-game {id}
```

Donde `{id}` es el identificador del juego (ej: `formas`, `animales`, `pizza`).

---

## Checklist de Revisión

### 1. Estructura del Archivo

- [ ] El archivo sigue la convención `js/games/{id}.game.js`
- [ ] Tiene el JSDoc header con @fileoverview, @description, @area, @courses, @engine
- [ ] Termina con `GameRegistry.add(NombreGame);`
- [ ] Existe el test correspondiente en `tests/games/{id}.test.js`
- [ ] Existe el HTML en `games/{id}.html`

### 2. Campos Obligatorios

- [ ] `id`: String único, minúsculas, sin espacios
- [ ] `title`: Título claro y atractivo
- [ ] `subtitle`: Descripción breve (una línea)
- [ ] `learn`: Qué aprende el estudiante
- [ ] `area`: Código de área válido (inf_de, inf_co, inf_ca, mat, len, eng, med, art, fis, val)
- [ ] `courses`: Array de cursos válidos (inf3-inf5, p1-p6)
- [ ] `duration`: Formato "X min"
- [ ] `level`: 1, 2 o 3
- [ ] `emoji`: Un solo emoji descriptivo
- [ ] `mode`: quiz, coins, sort, o move
- [ ] `instructions`: Array de 3 instrucciones
- [ ] `curriculum`: Objeto completo (ver abajo)
- [ ] `rounds`: Array con mínimo 5 rondas

### 3. Curriculum LOMLOE

- [ ] `etapa`: "Educación Infantil" o "Educación Primaria"
- [ ] `ciclo`: Formato correcto (ej: "Primer ciclo (1º-2º)")
- [ ] `area`: Nombre oficial del área
- [ ] `competencias`: Array con objetos {code, text}
- [ ] `criterios`: Array de strings
- [ ] `saberes`: Array de strings
- [ ] `clave`: Array de códigos (STEM, CCL, CP, CD, CPSAA, CC, CE, CCEC)
- [ ] `source`: URL válida de educagob

### 4. Rondas

- [ ] Cada ronda tiene `explanation` educativa
- [ ] Las explicaciones tienen entre 10-50 palabras
- [ ] Exactamente una opción correcta por ronda (quiz)
- [ ] Los bins referenciados existen (sort)
- [ ] Los precios son razonables (coins)
- [ ] Los tiempos son apropiados (move)

### 5. Lenguaje

- [ ] Formal pero accesible
- [ ] Sin diminutivos excesivos ("circulito" → "círculo")
- [ ] Sin expresiones exageradas ("¡Súper mega bien!" → "Muy bien.")
- [ ] Instrucciones en imperativo
- [ ] Explicaciones que enseñan el "por qué"

### 6. Coherencia con Motor

| Modo | Campos requeridos en rounds |
|------|----------------------------|
| quiz | `options[]` con una `correct: true` |
| coins | `price`, `item`, `emoji`, `explanation` |
| sort | `item`, `name`, `bin`, `explanation` |
| move | `title`, `detail`, `emoji`, `seconds` |

### 7. Tests

- [ ] El archivo `tests/games/{id}.test.js` existe
- [ ] Los tests cubren: registro, ID, modo, rondas, curriculum
- [ ] Ejecutar `tests/test-runner.html` → 100% pasan

---

## Proceso de Revisión

1. **Leer el archivo de juego** completo
2. **Verificar cada punto** del checklist
3. **Ejecutar tests** si es posible
4. **Reportar problemas** encontrados
5. **Sugerir mejoras** si las hay

---

## Ejemplo de Reporte

```
## Revisión: formas.game.js

✅ Estructura correcta
✅ Campos obligatorios completos
✅ Curriculum LOMLOE válido
⚠️ Ronda 3: explanation muy corta (8 palabras)
✅ Lenguaje formal-infantil
✅ Tests pasan

### Acciones sugeridas:
1. Expandir explanation de ronda 3 para incluir más contexto educativo
```

---

## Referencias

- **HARNESS.md**: Guía completa para agentes
- **BRANDBOOK.md**: Reglas de lenguaje (sección 13)
- **tests/test-framework.js**: API de testing
