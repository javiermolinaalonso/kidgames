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
│   ├── core.js                      # Utilidades compartidas (Cole object)
│   ├── data/
│   │   ├── courses.js               # Definiciones de cursos
│   │   ├── areas.js                 # Áreas educativas
│   │   └── helpers.js               # Funciones visuales (SVG, HTML)
│   ├── engines/
│   │   ├── GameEngine.js            # Motor base abstracto
│   │   ├── QuizEngine.js            # Motor para preguntas
│   │   ├── CoinsEngine.js           # Motor para dinero
│   │   ├── SortEngine.js            # Motor para clasificación
│   │   └── MoveEngine.js            # Motor para movimiento
│   └── games/
│       ├── GameRegistry.js          # Registro central de juegos
│       └── {id}.game.js             # Un archivo por juego
├── games/                           # Organizado por nivel de edad
│   ├── i3/                          # Infantil 3 años
│   │   ├── formas.html
│   │   └── animales.html
│   ├── i4/                          # Infantil 4 años
│   │   ├── formas.html
│   │   ├── animales.html
│   │   └── reciclaje.html
│   ├── i5/                          # Infantil 5 años
│   │   ├── formas.html
│   │   ├── animales.html
│   │   ├── reciclaje.html
│   │   └── sonidos.html
│   ├── p1/                          # 1º Primaria
│   │   ├── mercado.html
│   │   ├── silabas.html
│   │   ├── english.html
│   │   ├── colores.html
│   │   └── move.html
│   ├── p2/                          # 2º Primaria (mismo contenido que p1)
│   ├── p3/                          # 3º Primaria
│   │   ├── habitats.html
│   │   ├── pizza.html
│   │   └── move.html
│   ├── p4/                          # 4º Primaria (mismo contenido que p3)
│   ├── p5/                          # 5º Primaria
│   │   ├── acentos.html
│   │   ├── valores.html
│   │   └── move.html
│   └── p6/                          # 6º Primaria (mismo contenido que p5)
├── tests/
│   ├── test-framework.js            # Mini framework de tests
│   ├── test-runner.html             # Runner en navegador
│   └── games/
│       └── {id}.test.js             # Tests por juego
├── juego.html                       # Retrocompatibilidad (URL con parámetros)
├── BRANDBOOK.md                     # Guía de estilo visual y lenguaje
└── HARNESS.md                       # Este documento
```

### URLs Limpias por Nivel

Los juegos están organizados por nivel de edad:
- `/games/i3/formas.html` - Infantil 3 años
- `/games/p1/mercado.html` - 1º Primaria
- `/games/p5/acentos.html` - 5º Primaria

Para retrocompatibilidad, `juego.html?id=formas&curso=inf3` sigue funcionando.

---

## Reglas de Desarrollo

### Al crear un nuevo juego:

1. **Crear archivo de juego**: `js/games/{id}.game.js`
   - Usar la plantilla estándar (ver abajo)
   - Registrar con `GameRegistry.add()`

2. **Crear HTML**: `games/{id}.html`
   - Cargar solo el motor necesario
   - URL limpia: `/games/{id}.html`

3. **Crear tests**: `tests/games/{id}.test.js`
   - Mínimo 10 assertions
   - Cubrir estructura, contenido y curriculum

4. **Verificar**:
   - Ejecutar tests en `tests/test-runner.html`
   - Probar manualmente en navegador
   - Revisar con `/review-game {id}`

### Checklist obligatorio para cada juego:

- [ ] ID único y descriptivo (minúsculas, sin espacios)
- [ ] Título claro y atractivo
- [ ] Mínimo 5 rondas variadas
- [ ] Cada ronda tiene `explanation` educativa
- [ ] Usa motor existente (quiz/coins/sort/move)
- [ ] Curriculum LOMLOE completo con:
  - [ ] `etapa` (Infantil/Primaria)
  - [ ] `ciclo` (1º, 2º o 3º)
  - [ ] `area` (nombre oficial)
  - [ ] `competencias` (array con code y text)
  - [ ] `criterios` (array de strings)
  - [ ] `saberes` (array de strings)
  - [ ] `clave` (competencias clave)
  - [ ] `source` (URL de Educagob)
- [ ] Lenguaje formal-infantil (ver BRANDBOOK)
- [ ] Instrucciones claras (3 pasos)
- [ ] Tests pasan al 100%

---

## Plantilla de Juego

```javascript
/**
 * @fileoverview Juego: [Título]
 * @description [Descripción breve]
 * @area [código_area] ([nombre del área])
 * @courses [lista de cursos]
 * @engine [Motor]Engine
 */

const NombreGame = {
  id: 'identificador',
  title: 'Título del Juego',
  subtitle: 'Subtítulo breve',
  learn: 'Qué aprende el estudiante.',
  area: 'codigo_area', // inf_de, inf_co, inf_ca, mat, len, eng, med, art, fis, val
  courses: ['p1', 'p2'], // inf3, inf4, inf5, p1-p6
  duration: '3 min',
  level: 1, // 1=fácil, 2=medio, 3=avanzado
  emoji: '🎯',
  mode: 'quiz', // quiz, coins, sort, move
  instructions: [
    'Instrucción 1 en imperativo.',
    'Instrucción 2 clara y breve.',
    'Instrucción 3 sobre reintentos.'
  ],
  curriculum: {
    etapa: 'Educación Primaria',
    ciclo: 'Primer ciclo (1º-2º)',
    area: 'Nombre oficial del área',
    competencias: [
      { code: 'CE1', text: 'Texto completo de la competencia...' }
    ],
    criterios: [
      '1.1. Criterio de evaluación...'
    ],
    saberes: [
      'A. Bloque de saberes básicos...'
    ],
    clave: ['STEM', 'CCL'],
    source: 'https://educagob.educacionfpydeportes.gob.es/...'
  },
  rounds: [
    {
      prompt: 'Pregunta clara',
      say: 'Versión para voz (opcional)',
      options: [
        { label: 'Opción A', correct: true },
        { label: 'Opción B' },
        { label: 'Opción C' }
      ],
      explanation: 'Explicación educativa breve.'
    }
    // ... más rondas (mínimo 5)
  ]
};

GameRegistry.add(NombreGame);
```

---

## Motores Disponibles

### QuizEngine
Para preguntas con múltiples opciones.
- 2 intentos máximo
- Opciones se barajan automáticamente
- Soporta: `options`, `syllables`, `colour`, `type`

### CoinsEngine
Para ejercicios de pago con dinero.
- Monedas de 1€ y 2€, billete de 5€
- Verificación de cantidad exacta

### SortEngine
Para clasificación en categorías.
- Requiere `bins[]` con contenedores
- Cada ronda tiene `item`, `name`, `bin`

### MoveEngine
Para pausas activas y ejercicio.
- Temporizador configurable
- Siempre otorga 3 estrellas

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
   - Abrir `tests/test-runner.html`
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

## Comandos Útiles

```bash
# Servir localmente
python -m http.server 8000

# Abrir tests
open tests/test-runner.html

# Revisar un juego específico (Claude Code)
/review-game {id}
```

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
