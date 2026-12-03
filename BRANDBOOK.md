# ColeJuegos — Brandbook

Guía de estilo visual y de marca para agentes de IA y desarrolladores.

---

## 1. Identidad de Marca

### Nombre
**ColeJuegos** (una sola palabra, capital C y J)

### Logotipo
- Icono: Emoji 🎲 sobre fondo amarillo dorado (`--sun`)
- Forma: Cuadrado redondeado (15px radius), rotado -4°
- Borde: 2.5px sólido `--line`
- Sombra: `--shadow-sm`

### Eslogan
> "Aprende jugando, ríete aprendiendo"

### Personalidad
- **Cálida**: Colores suaves y acogedores
- **Lúdica**: Redondeada, con emojis, animaciones sutiles
- **Accesible**: Alto contraste, botones grandes, texto legible
- **Respetuosa**: Sin distracciones, sin anuncios, privacidad primero

### Público objetivo
Niños de 3-12 años (Educación Infantil y Primaria) y sus familias/educadores.

---

## 2. Paleta de Colores

### Colores Neutrales (Base)

| Token | Hex | Uso |
|-------|-----|-----|
| `--cream` | `#FFF7EA` | Fondo principal |
| `--cream-deep` | `#F6EBD7` | Fondo alternativo, estados inactivos |
| `--paper` | `#FFFDF8` | Superficies elevadas (tarjetas, botones) |
| `--ink` | `#28243D` | Texto principal, bordes |
| `--ink-soft` | `#665F7B` | Texto secundario |
| `--line` | `#28243D` | Bordes de componentes |

### Colores Vibrantes (Acento)

| Token | Hex | Uso principal |
|-------|-----|---------------|
| `--sun` | `#FFC93C` | Botones primarios, estrellas, éxito |
| `--coral` | `#FF6B6B` | Alertas, errores |
| `--blue` | `#3D8BFF` | Matemáticas, 1º Primaria |
| `--green` | `#18B99A` | Educación Física, 2º Primaria |
| `--violet` | `#6C5CE7` | Foco visible, Inglés, acentos importantes |
| `--pink` | `#FF7FA8` | Infantil 3 años, Valores |
| `--orange` | `#FF8A3D` | Artística, 5º Primaria |

### Colores Pastel (Fondos suaves)

| Token | Hex | Área asociada |
|-------|-----|---------------|
| `--mint` | `#DFF8F1` | Conocimiento del Medio, Ed. Física |
| `--sky` | `#E3F1FF` | Matemáticas |
| `--lilac` | `#ECE9FF` | Inglés |
| `--blush` | `#FFE4EE` | Lengua Castellana |
| `--butter` | `#FFF3CC` | Valores Cívicos |

### Reglas de Color

1. **Siempre usar alto contraste**: Texto oscuro (`--ink`) sobre fondos claros
2. **Único caso de texto blanco**: Sobre `--violet` (Inglés)
3. **Fondo de página**: Siempre `--cream` con patrón de puntos
4. **Superficies elevadas**: Usar `--paper` con borde `--line`

---

## 3. Tipografía

### Familias tipográficas

```css
/* Títulos y headings (redondeada, amigable) */
--font-display: ui-rounded, "SF Pro Rounded", "Hiragino Maru Gothic ProN",
  "Arial Rounded MT Bold", "Trebuchet MS", system-ui, sans-serif;

/* Cuerpo de texto (legible, estándar) */
--font-body: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto,
  "Helvetica Neue", Arial, sans-serif;
```

### Escala tipográfica

| Elemento | Tamaño | Peso | Familia |
|----------|--------|------|---------|
| H1 (Hero) | `clamp(2.45rem, 5.7vw, 4.35rem)` | 900 | Display |
| H1 | `2.1rem` | 900 | Display |
| H2 | `1.6rem` | 900 | Display |
| H3 | `1.25rem` | 800 | Display |
| Body | `1rem` (16px) | 400 | Body |
| Body lead | `1.14rem` | 400 | Body |
| Small / Eyebrow | `0.76rem` | 800 | Display |
| Button | `0.98rem` | 800 | Body |

### Propiedades de texto

- **Line-height body**: `1.55`
- **Line-height headings**: `1.12`
- **Letter-spacing headings**: `-0.02em`
- **Letter-spacing eyebrows**: `0.055em`
- **Text-wrap headings**: `balance`

---

## 4. Espaciado y Dimensiones

### Border Radius

| Token | Valor | Uso |
|-------|-------|-----|
| `--radius` | `26px` | Tarjetas grandes, modales |
| `--radius-sm` | `18px` | Tarjetas medianas |
| `--radius-xs` | `14px` | Elementos pequeños |
| `999px` | Pill | Botones, píldoras |

### Sombras

```css
--shadow: 6px 7px 0 rgba(40, 36, 61, .15);      /* Estándar */
--shadow-sm: 3px 4px 0 rgba(40, 36, 61, .14);   /* Pequeña */
--shadow-lg: 10px 12px 0 rgba(40, 36, 61, .16); /* Grande */
```

**Estilo de sombra**: Offset sólido (no difuminado), efecto "pop" 3D.

### Contenedor

```css
width: min(1120px, calc(100% - 40px));
margin-inline: auto;
```

### Bordes

- **Grosor estándar**: `2.5px solid var(--line)`
- **Grosor secundario**: `2px solid var(--line)`
- **Color**: Siempre `--line` (`#28243D`)

---

## 5. Componentes

### Botón (`.btn`)

```css
padding: 0.72rem 1.25rem;
border: 2.5px solid var(--line);
border-radius: 999px;
background: var(--paper);
font-weight: 800;
font-size: 0.98rem;
box-shadow: var(--shadow-sm);
```

**Variantes:**
- `.btn-primary`: Fondo `--sun`
- `.btn-ghost`: Fondo `--paper`
- `.btn-lg`: Padding `0.92rem 1.6rem`
- `.btn-icon`: 46x46px, border-radius 15px

**Estados:**
- **Hover**: `transform: translate(-1px, -2px)` + sombra mayor
- **Active**: `transform: translate(2px, 3px)` + sombra mínima
- **Disabled**: `opacity: 0.55`, sin transformaciones

### Píldora / Eyebrow (`.eyebrow`)

```css
padding: 0.32rem 0.8rem;
border: 2px solid var(--line);
border-radius: 999px;
background: var(--paper);
font-size: 0.76rem;
font-weight: 800;
text-transform: uppercase;
letter-spacing: 0.055em;
```

### Tarjeta de Juego (`.game-card`)

```css
padding: 1.1rem;
border: 2.5px solid var(--line);
border-radius: var(--radius-sm); /* 18px */
background: var(--paper);
box-shadow: var(--shadow-sm);
```

**Hover**: Escala `1.025`, sombra `--shadow`

### Estrellas (`.stars`)

- **Inactiva**: Color `#DED5C2`
- **Activa (`.is-on`)**: Color `--sun` con `text-shadow`
- **Tamaño normal**: `1rem`
- **Tamaño grande**: `2.6rem`

### Modal

```css
border-radius: var(--radius); /* 26px */
background: var(--paper);
box-shadow: var(--shadow-lg);
max-width: 540px;
```

---

## 6. Iconografía y Emojis

### Uso de Emojis

Los emojis son parte integral de la identidad visual:

| Contexto | Ejemplos |
|----------|----------|
| Cursos | 🧸 🐣 🦊 🚀 🌈 🦁 🪐 ⚡ 🎓 |
| Áreas | 🔎 💬 💛 🔢 📖 🇬🇧 🌍 🎨 🤸 🤝 |
| Juegos | 🔺 🐄 ♻️ 🔤 🪙 👏 🖌️ 🍕 🎯 |
| UI | ✓ ★ 🎲 🔊 🔇 |

### Reglas de Emojis

1. Un emoji por elemento identificador (curso, área, juego)
2. Usar emojis nativos del sistema, no imágenes
3. Tamaño proporcional al contexto (1rem - 2rem)
4. Siempre acompañados de texto (accesibilidad)

---

## 7. Patrón de Fondo

```css
background-color: var(--cream);
background-image: radial-gradient(
  circle at 1px 1px,
  rgba(40, 36, 61, .055) 1.4px,
  transparent 0
);
background-size: 24px 24px;
```

Patrón de puntos discreto que añade textura sin distraer.

---

## 8. Estados de Interacción

### Focus Visible

```css
outline: 3px solid var(--violet);
outline-offset: 3px;
border-radius: 8px;
```

### Selección de Texto

```css
::selection {
  background: var(--sun);
  color: var(--ink);
}
```

### Transiciones

Duración estándar: `0.15s - 0.18s`
Easing: `ease`

---

## 9. Colores por Curso

| Curso | Emoji | Color | Color Suave |
|-------|-------|-------|-------------|
| Infantil 3 años | 🧸 | `#FF7FA8` | `#FFE4EE` |
| Infantil 4 años | 🐣 | `#FFA62B` | `#FFF3CC` |
| Infantil 5 años | 🦊 | `#E0A800` | `#FFF3CC` |
| 1º Primaria | 🚀 | `#3D8BFF` | `#E3F1FF` |
| 2º Primaria | 🌈 | `#18B99A` | `#DFF8F1` |
| 3º Primaria | 🦁 | `#6C5CE7` | `#ECE9FF` |
| 4º Primaria | 🪐 | `#E84A8A` | `#FFE4EE` |
| 5º Primaria | ⚡ | `#F26B2A` | `#FFEADF` |
| 6º Primaria | 🎓 | `#159B57` | `#DFF7E9` |

---

## 10. Colores por Área Educativa

| Área | Emoji | Color | Pastel | Texto |
|------|-------|-------|--------|-------|
| Descubrimiento del Entorno | 🔎 | `#159B57` | `#DFF7E9` | Oscuro |
| Comunicación y Representación | 💬 | `#E84A8A` | `#FFE4EE` | Oscuro |
| Crecimiento en Armonía | 💛 | `#D18A00` | `#FFF3CC` | Oscuro |
| Matemáticas | 🔢 | `#3D8BFF` | `#E3F1FF` | Oscuro |
| Lengua Castellana | 📖 | `#E84A8A` | `#FFE4EE` | Oscuro |
| Lengua Extranjera (Inglés) | 🇬🇧 | `#6C5CE7` | `#ECE9FF` | **Blanco** |
| Conocimiento del Medio | 🌍 | `#159B57` | `#DFF7E9` | Oscuro |
| Educación Artística | 🎨 | `#F26B2A` | `#FFEADF` | Oscuro |
| Educación Física | 🤸 | `#18B99A` | `#DFF8F1` | Oscuro |
| Valores Cívicos y Éticos | 🤝 | `#B8860B` | `#FFF3CC` | Oscuro |

---

## 11. Accesibilidad

### Requisitos Obligatorios

1. **Contraste mínimo**: 4.5:1 para texto normal, 3:1 para texto grande
2. **Tamaño de toque**: Mínimo 44x44px para elementos interactivos
3. **Foco visible**: Siempre presente con `--violet`
4. **Estructura semántica**: Usar `<header>`, `<main>`, `<nav>`, headings ordenados
5. **ARIA**: Labels descriptivos, `role="dialog"` para modales

### Media Queries

```css
@media (prefers-reduced-motion: reduce) {
  /* Desactivar animaciones */
}
```

---

## 12. Guía para Agentes de IA

### Al crear nuevos componentes:

1. **Usar tokens CSS existentes** — nunca valores hexadecimales directos
2. **Mantener bordes de 2.5px** con `--line`
3. **Aplicar `--radius-sm` o `--radius`** para redondeo
4. **Incluir sombra `--shadow-sm`** en elementos elevados
5. **Usar `--font-display`** para títulos, `--font-body` para texto

### Al añadir nuevos juegos:

1. Asignar un emoji único y descriptivo
2. Usar el color del área educativa correspondiente
3. Mantener estructura de tarjeta existente
4. Incluir estrellas de progreso (3 máximo)

### Al modificar estilos:

1. No cambiar valores de tokens en `:root`
2. Crear variantes usando clases BEM (`.componente--variante`)
3. Mantener coherencia con estados hover/active existentes
4. Respetar transiciones de 0.15-0.18s con easing

### Tono de voz en textos:

- **Cercano**: Tutear al usuario ("Elige tu curso")
- **Positivo**: Celebrar logros ("¡Genial!")
- **Claro**: Instrucciones simples y directas
- **Sin condescendencia**: Respetar la inteligencia de los niños

---

## 13. Tono de Voz y Lenguaje

### Principios del lenguaje formal-infantil

ColeJuegos usa un registro **formal pero cercano**, apropiado para el contexto educativo español. El tono es amable y respetuoso, sin caer en la condescendencia ni en un vocabulario excesivamente infantilizado.

### Reglas de lenguaje

1. **Formal pero cercano**: Usar "usted" implícito, evitar tuteo excesivo
2. **Instrucciones claras**: Frases cortas, verbos en imperativo
3. **Explicaciones educativas**: Siempre explicar el "por qué"
4. **Sin condescendencia**: No infantilizar en exceso
5. **Vocabulario apropiado**: Usar términos correctos, no simplificar mal
6. **Celebraciones moderadas**: Felicitar sin exagerar

### Ejemplos de tono correcto

| Incorrecto | Correcto |
|------------|----------|
| "¡Genial, campeón!" | "Muy bien hecho." |
| "Vaaaale, inténtalo otra vez" | "Puedes intentarlo de nuevo." |
| "El circulito" | "El círculo" |
| "¡Súper mega bien!" | "¡Excelente!" |
| "Ups, fallaste" | "Casi. Prueba otra vez." |
| "¿Sabes cuál es?" | "¿Cuál es...?" |

### Estructura de feedback

**Respuesta correcta:**
```
"¡Muy bien! [Explicación educativa breve]."
```
Ejemplo: "¡Muy bien! El círculo es redondo, como una pelota."

**Respuesta incorrecta (primer intento):**
```
"Casi. [Pista o indicación]. Puedes intentarlo de nuevo."
```
Ejemplo: "Casi. Fíjate en el color del contenedor."

**Respuesta incorrecta (segundo intento):**
```
"La respuesta correcta es: [Explicación]."
```
Ejemplo: "La respuesta correcta es el cuadrado. Tiene cuatro lados iguales."

### Términos preferidos

| Evitar | Usar |
|--------|------|
| "Genial" | "Muy bien" |
| "Súper" | "Excelente" |
| "Fácil" | "Sencillo" |
| "Difícil" | "Requiere atención" |
| "Equivocarse" | "Intentarlo de nuevo" |
| "Fallar" | "Casi" |

### Instrucciones de juego

Las instrucciones deben ser:
- Numeradas (1, 2, 3...)
- En imperativo ("Toca", "Escucha", "Mira")
- Concisas (máximo 10 palabras por paso)
- Sin ambigüedades

Ejemplo correcto:
```
1. Escucha la pregunta.
2. Toca la opción correcta.
3. Si te equivocas, puedes volver a intentarlo.
```

---

## 14. Tokens CSS Completos

```css
:root {
  /* Neutrales */
  --cream: #FFF7EA;
  --cream-deep: #F6EBD7;
  --paper: #FFFDF8;
  --ink: #28243D;
  --ink-soft: #665F7B;
  --line: #28243D;

  /* Vibrantes */
  --sun: #FFC93C;
  --coral: #FF6B6B;
  --blue: #3D8BFF;
  --green: #18B99A;
  --violet: #6C5CE7;
  --pink: #FF7FA8;
  --orange: #FF8A3D;

  /* Pastel */
  --mint: #DFF8F1;
  --sky: #E3F1FF;
  --lilac: #ECE9FF;
  --blush: #FFE4EE;
  --butter: #FFF3CC;

  /* Sombras */
  --shadow: 6px 7px 0 rgba(40, 36, 61, .15);
  --shadow-sm: 3px 4px 0 rgba(40, 36, 61, .14);
  --shadow-lg: 10px 12px 0 rgba(40, 36, 61, .16);

  /* Radios */
  --radius: 26px;
  --radius-sm: 18px;
  --radius-xs: 14px;

  /* Tipografía */
  --font-display: ui-rounded, "SF Pro Rounded", "Hiragino Maru Gothic ProN",
    "Arial Rounded MT Bold", "Trebuchet MS", system-ui, sans-serif;
  --font-body: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto,
    "Helvetica Neue", Arial, sans-serif;
}
```

---

*Última actualización: Diciembre 2026*
