# 🎒 ColeJuegos

**Juegos para aprender, curso a curso.**

Mockup de una aplicación web de juegos educativos para alumnado de **Educación Infantil (3, 4 y 5 años)** y **Educación Primaria (1º a 6º)**. Las fichas curriculares toman como referencia el currículo **LOMLOE** publicado por el Ministerio de Educación, Formación Profesional y Deportes en [Educagob](https://educagob.educacionfpydeportes.gob.es/curriculo/curriculo-lomloe/menu-curriculos-basicos.html).

El objetivo de esta primera fase es validar la experiencia: menús por curso, filtros por área, fichas de currículo y varios juegos jugables de ejemplo.

---

## Cómo abrirlo

No hay instalación, build ni dependencias externas. Es HTML, CSS y JavaScript "vanilla".

### Opción recomendada: servidor local

Desde la carpeta del proyecto:

```bash
python3 -m http.server 8000
```

Después abre:

```text
http://localhost:8000
```

También puedes usar cualquier otro servidor estático, por ejemplo `npx serve .`.

### Opción rápida: abrir el archivo

Puedes hacer doble clic en `index.html`. La mayoría de funciones funcionan desde `file://`, pero algunos navegadores restringen `localStorage` o la síntesis de voz en ese contexto. Para probar el progreso y el audio con garantías, usa el servidor local.

---

## Estructura

```text
primaria/
├── index.html · juegos.html · juego.html · contenido.html   Páginas (listas de scripts generadas)
├── cursos/<curso>/              Páginas generadas (npm run build): index.html del curso, <juego>.html
│                                con su ficha para buscadores y <área>/index.html por área
├── css/                         Sistema visual dividido: base/ layout/ pages/ game/ engines/ motion/
├── js/                          core, DataProvider, data/, engines/, games/ (ver HARNESS.md)
├── data/games/*.json            Contenido de cada juego
├── data/resources/              Imágenes y manifests
├── scripts/                     build, serve, new-engine, fetch-emoji
└── tests/                       npm test
```

Para desarrollar: `npm install`, `npm start` y `npm test`. Detalles en `HARNESS.md`.

---

## Cursos y juegos

| Juego | Cursos | Área | Motor | Qué trabaja |
| --- | --- | --- | --- | --- |
| 🔺 **Formas y colores** | Infantil 3, 4 y 5 años | Descubrimiento del entorno | Quiz | Formas, colores y atributos de objetos |
| 🐄 **¿Quién hace muuu?** | Infantil 3, 4 y 5 años | Descubrimiento del entorno | Quiz | Animales, sonidos y seres vivos |
| ♻️ **Patrulla del reciclaje** | Infantil 4 y 5 años | Descubrimiento del entorno | Clasificar | Residuos, contenedores y sostenibilidad |
| 🔤 **¿Con qué empieza?** | Infantil 5 años | Comunicación y representación | Quiz | Conciencia fonológica y letras iniciales |
| 🪙 **La compra de Lucas** | 1º y 2º de Primaria | Matemáticas | Monedas | Sistema monetario del euro (monedas y billete de 5 €) |
| 👏 **Detective de sílabas** | 1º y 2º de Primaria | Lengua castellana | Quiz | Conteo de sílabas y conciencia fonológica |
| 🎨 **Listen & Find: Colours** | 1º y 2º de Primaria | Lengua extranjera (Inglés) | Quiz | Colores en inglés y comprensión auditiva |
| 🖌️ **El taller de colores** | 1º y 2º de Primaria | Educación Artística | Quiz | Mezclas de color y lenguaje visual |
| 🌍 **¿Dónde vivo?** | 3º y 4º de Primaria | Conocimiento del Medio | Quiz | Ecosistemas y adaptación de los animales |
| 🍕 **Pizza de fracciones** | 3º y 4º de Primaria | Matemáticas | Quiz | Fracciones propias y representación gráfica |
| 🎯 **Cazador de acentos** | 5º y 6º de Primaria | Lengua castellana | Quiz | Palabras agudas, llanas y esdrújulas |
| 🤝 **Ponte en su lugar** | 5º y 6º de Primaria | Valores cívicos y éticos | Quiz | Empatía, convivencia, igualdad y cuidado del entorno |
| 🤸 **Pausa activa: ¡Muévete!** | 1º a 6º de Primaria | Educación Física | Movimiento | Actividad física, equilibrio, coordinación y vuelta a la calma |
| 🔤 **Sopa de letras** | 1º a 6º de Primaria | Lengua castellana | Sopa de letras | Reconocimiento de palabras escritas y vocabulario por temas |
| ✏️ **Crucigrama** | 1º a 6º de Primaria | Lengua castellana | Crucigrama | Vocabulario por temas, comprensión de definiciones y ortografía |
| 🔢 **2048: dobla y suma** | 1º a 6º de Primaria | Matemáticas | 2048 | Cálculo mental de dobles, potencias de 2 y estrategia |
| 🃏 **Memory de parejas** | Infantil 3 años a 6º de Primaria | Matemáticas | Memory | Atención, memoria visual y posición de objetos en el espacio |
| 🎨 **Colorear mandalas** | Infantil 3 años a 6º de Primaria | Educación Artística | Colorear | Color, forma y simetría radial; expresión creativa |
| 🧩 **Sudoku** | Infantil 5 años a 6º de Primaria | Matemáticas | Sudoku | Razonamiento lógico, estrategias de resolución y perseverancia |
| 🤖 **Robot programador: monedas** | Infantil 5 años a 3º de Primaria | Programación (pensamiento computacional de Matemáticas e Infantil) | Robot programable | Pensamiento computacional: secuencias de instrucciones, orientación y planificar el mejor camino |
| 🔁 **Robot programador: bucles** | 5º y 6º de Primaria | Programación (pensamiento computacional de Matemáticas) | Robot programable | Bucles: repetir instrucciones ×2, ×3 o ×4 para recoger las estrellas y llegar a la bandera con pocos movimientos |
| 📜 **¿Qué hace este programa?** | 5º y 6º de Primaria | Programación (pensamiento computacional de Matemáticas) | Quiz | Leer algoritmos en pseudocódigo (variables, bucles, condiciones) y encontrar la línea con el error |

### Motores de juego

- **Quiz**: pregunta con opciones, feedback inmediato, segundo intento y revelación de la respuesta correcta.
- **Monedas**: elige monedas de 1 € y 2 € o el billete de 5 € hasta pagar el precio exacto.
- **Crucigrama**: un crucigrama por partida con palabras de un tema; pistas con dibujos en 1º y 2º, dibujo y definición en 3º y definiciones de 4º a 6º. Se escribe con un teclado en pantalla y cada palabra se comprueba sola al llenarse.
- **Clasificar**: arrastra mentalmente cada residuo a su contenedor; se juega tocando el contenedor.
- **2048: dobla y suma**: desliza las fichas (botones, teclado o dedo) y junta las iguales hasta llegar a la meta del curso (del 32 en 1º al 512 en 5º-6º). Puede mostrar cada suma «8 + 8 = 16» y, en 1º-2º, leerla en voz alta. Mecánica del 2048 original de Gabriele Cirulli (MIT), implementada desde cero.
- **Movimiento**: retos de pausa activa con temporizador opcional y confirmación del reto.
- **Memory de parejas**: levanta cartas de dos en dos hasta encontrar todas las parejas; siempre son parejas de imágenes iguales. Al crecer hay más parejas, menos tiempo para ver las cartas al empezar y, desde 3º, barajas de imágenes parecidas (frutas, aves, vehículos, caras…). Las estrellas dependen de los intentos.
- **Sopa de letras**: arrastra desde la primera letra hasta la última (o toca ambas) para encontrar las palabras de un tema; la cuadrícula, el número de palabras y las direcciones crecen con el curso.
- **Colorear mandalas**: elige uno de 6 mandalas y píntalo con el bote de pintura (cada toque rellena una sección entera), con deshacer. No hay respuestas buenas ni malas; los mandalas se generan con simetría radial y tienen más secciones, y más finas, en cada curso.
- **Sudoku**: toca una casilla y elige el número que va ahí, sin repetir en fila, columna ni bloque; si repite, se señala con qué casilla choca. De 4×4 con dibujos en Infantil a 9×9 en 6º.
- **Robot programable**: escribe el programa entero con flechas (Infantil 5 años y 1º) o con avanza, retrocede y giros (2º y 3º) y pulsa «¡Adelante!» para ver al robot seguirlo casilla a casilla. No puede pasar dos veces por la misma casilla ni chocar con ladrillos, y hay un límite de movimientos. Las estrellas comparan lo recogido con el máximo posible de cada tablero, que se calcula solo; «Otra vez» repite el tablero sin restar. En 5º y 6º («bucles») cada ficha puede repetirse ×2, ×3 o ×4 contando como un solo movimiento, y el robot tiene que terminar en la bandera.
- **Mapa**: toca en el mapa lo que se nombra; si fallas, te dice qué has tocado y, al segundo fallo, se ilumina la respuesta. Se acerca con botones o con dos dedos. En el Mapa de España: comunidades en 3º, provincias de una comunidad en 4º, todas las provincias en 5º y ríos y cordilleras en 6º. El mapa sale de Natural Earth (dominio público).

Cada partida tiene entre 5 y 7 retos y dura aproximadamente 3–5 minutos.

### Catálogo público para familias (`contenido.html`)

La sección **Contenido** está pensada para que las familias vean de un vistazo qué ofrece la aplicación:

- Los **13 juegos disponibles**, agrupados por Infantil y Primaria, con cursos, duración, número de retos y una explicación breve de qué trabaja cada uno.
- La **cobertura por curso**, con enlace directo a la ludoteca de cada nivel.
- Las **15 propuestas en preparación**, marcadas como ideas o en diseño y claramente separadas de lo que ya se puede jugar.
- Acceso a la **ficha curricular** de cada juego desde la propia tarjeta.
- Botón **Imprimir o guardar en PDF**, con una versión de impresión limpia sin menús ni botones.

Los datos de las propuestas viven en `UPCOMING_GAMES`, dentro de `js/data/upcoming.js`. No son juegos jugables ni un compromiso de entrega: sirven para comunicar la hoja de ruta del mockup.

---

## Currículo LOMLOE

Cada juego incluye una **ficha curricular** accesible desde el botón **ⓘ** de la tarjeta o desde la cabecera del juego. La ficha muestra:

- Etapa y ciclo.
- Área.
- Competencias específicas.
- Criterios de evaluación.
- Saberes básicos.
- Competencias clave.
- Enlace a la página oficial de Educagob de la que se ha tomado la referencia.

La fuente general es el [menú de currículos básicos LOMLOE](https://educagob.educacionfpydeportes.gob.es/curriculo/curriculo-lomloe/menu-curriculos-basicos.html). Las fichas concretas enlazan a las páginas de criterios de evaluación de cada área y ciclo.

> **Nota:** este mockup resume y adapta el currículo para convertirlo en experiencia de juego. No sustituye la programación didáctica de un centro ni es material oficial del Ministerio.

---

## Funcionalidades del mockup

- Selector de etapa **Infantil / Primaria** y tarjetas por curso.
- Ludoteca con filtros por área y botón de **juego al azar**.
- 13 juegos de ejemplo y 4 motores reutilizables.
- Catálogo público para familias con juegos disponibles, cobertura por curso y próximas incorporaciones.
- Versión imprimible del catálogo para guardar en PDF o compartir.
- Progreso con **hasta 3 estrellas por juego**.
- Fichas curriculares LOMLOE en modal.
- **Voz** con `SpeechSynthesis` en español y en inglés (`es-ES` / `en-GB`).
- Efectos de sonido opcionales con Web Audio API.
- Botón de sonido persistente y disponible en todas las pantallas.
- Diseño responsive para móvil, tablet y escritorio.
- Confeti y mensajes de refuerzo al completar un juego.

### Progreso y privacidad

El progreso se guarda **solo en el navegador** con `localStorage`, bajo la clave:

```text
colejuegos.progress.v1
```

No hay registro, cuentas, anuncios, analítica ni envío de datos a ningún servidor. Si se borran los datos del navegador, se borra el progreso.

---

## Accesibilidad y diseño

- Colores con alto contraste y bordes definidos.
- Botones grandes, pensados para dedos pequeños.
- Foco visible en todos los controles interactivos.
- Estructura semántica con `header`, `main`, `nav`, `footer`, encabezados y listas.
- Modales con `role="dialog"`, `aria-modal`, cierre con `Esc` y foco atrapado.
- Mensajes de feedback con `role="status"`.
- Barra de progreso con `role="progressbar"` y valores accesibles.
- Botón de sonido con `aria-pressed` y etiqueta dinámica.
- Respeto a `prefers-reduced-motion`.
- La voz es opcional y se puede silenciar en cualquier momento.

---

## Limitaciones conocidas

- Es un **mockup**: no hay backend, autenticación, panel docente ni sincronización entre dispositivos.
- El progreso es local y no se comparte entre navegadores.
- La síntesis de voz depende de las voces instaladas en el sistema operativo y del navegador.
- Las fichas curriculares son resúmenes adaptados; para programar en el aula hay que consultar siempre el currículo oficial.
- La pausa activa usa criterios de Educación Física del primer ciclo como referencia adaptable; cada ciclo puede concretar sus propios criterios.
- Los juegos son ejemplos funcionales, no una batería completa de evaluación.

---

## Añadir o cambiar juegos

Cada juego son dos archivos: `js/games/{id}.game.js` (metadatos y ficha curricular) y `data/games/{dataSource}.json` (rondas).

1. Crea ambos siguiendo un juego existente y usa un motor registrado (`quiz`, `coins`, `sort`, `move`, `match`).
2. Las imágenes van como tokens `{img:categoria/id}`; para nuevas, `scripts/fetch-emoji.sh`.
3. Ejecuta `npm run build` (genera las páginas por curso) y `npm test`.
4. Comprueba que el `source` de la ficha apunta a la página oficial correspondiente.
5. Para anunciar un juego futuro sin implementarlo, añádelo a `UPCOMING_GAMES` con `title`, `subtitle`, `learn`, `area`, `courses`, `duration`, `emoji` y `status`.

No hace falta tocar el HTML ni el CSS para añadir una ronda de un modo existente.
