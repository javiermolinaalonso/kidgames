# ColeJuegos para Android

App de Android hecha con [Capacitor](https://capacitorjs.com/) 7. Lleva dentro los archivos de la web
(no carga `https://colejuegos.es`), así que funciona **sin conexión**. iOS irá aparte, sobre esta misma base.

- appId: `es.colejuegos.app` · nombre: «ColeJuegos»
- `capacitor.config.json`: configuración de Capacitor (`webDir: www`).
- `android/`: proyecto de Android (se versiona). Lo propio de ColeJuegos:
  - `MainActivity.java`: botón «atrás» (ver abajo).
  - `app/build.gradle`: firma de la versión con `keystore.properties`.
  - `AndroidManifest.xml`: declara el motor de texto a voz del sistema (`<queries>`).
  - Icono y pantalla de carga: salen de `img/icon-512.png` e `img/icon-maskable-512.png`.
- `web/app-native.js`: ajustes que solo carga la app (se copia a `www/js/`).
- `www/`: copia de la web **generada**, fuera de git.
- `capturas/`: capturas del emulador.

## Requisitos

- Node 20 o superior.
- Android SDK (plataforma 35) y **JDK 17 o 21**. El JDK que trae Android Studio sirve; los JDK más nuevos
  (por ejemplo, el 25) no funcionan con esta versión de Gradle.
- Si no usas Android Studio, define `ANDROID_HOME` (la carpeta del SDK) y `JAVA_HOME` (el JDK) en la terminal.
  En macOS, el JDK de Android Studio está en `Android Studio.app/Contents/jbr/Contents/Home`.

## Comandos

Desde `app/`, la primera vez: `npm install`.

| Comando | Qué hace |
|---|---|
| `npm run www` | Ejecuta `npm run build` de la web y monta `www/` (`scripts/app-web.js`) |
| `npm run sync` | `www` + `npx cap sync android` (copia `www/` y los plugins al proyecto de Android) |
| `npm run open` | Abre el proyecto en Android Studio |
| `npm run apk:debug` | APK de depuración: `android/app/build/outputs/apk/debug/app-debug.apk` |
| `npm run aab:release` | AAB para Google Play: `android/app/build/outputs/bundle/release/app-release.aab` |
| `npm run diff` | Qué ha cambiado en la web desde la última versión publicada (igual que `npm run app:diff` en la raíz) |
| `npm run app:release -- patch` | Publica una versión nueva (ver «Publicar una versión nueva») |

Lo normal tras cambiar la web: `npm run sync && npm run apk:debug`.

## Qué cambia en la copia de la app

`scripts/app-web.js` copia lo mismo que publica `.github/workflows/pages.yml` (lee la lista de
`scripts/lib/deploy.js`, no hay una segunda lista a mano) y aplica estos ajustes solo en `www/`:

- **Sin analítica**: quita el script de GoatCounter. La app no envía nada (programa Familias de Google Play).
- **Fuera** `robots.txt`, `sitemap.xml`, la clave de IndexNow y `404.html`.
- **Enlaces a carpetas** (`cursos/3-primaria/`) → `cursos/3-primaria/index.html`: el servidor local de Capacitor
  responde la portada a cualquier ruta sin extensión. `app-native.js` hace lo mismo con las URL que se crean en JS.
- **Enlaces internos absolutos** (`https://colejuegos.es/...`) → relativos. Canonical y Open Graph no cambian.
- **Sin currículo oficial** (`scripts/lib/app-sanitize.js`): Google Play rechazó la app dos veces por la política de
  afirmaciones engañosas, porque trata las fichas LOMLOE como «información gubernamental». En la copia se quitan las
  fichas curriculares, el JSON-LD, las frases y enlaces sobre la LOMLOE, Educagob y el BOE, y los botones ⓘ de ficha;
  `curriculum` de cada `.game.js` queda vacío y `curriculum.js` solo conserva `pageCopy`. El pie lleva un aviso de app
  no oficial sin citar a ningún organismo. `app:web` para (y `tests/check-app.js` falla) si queda alguna referencia o
  si algún JavaScript de la copia no compila. La web no cambia.
- **Enlaces externos** (licencias, correo): no se quitan, porque la licencia de Twemoji obliga a atribuir. No se abren dentro de la app: al tocarlos sale una
  «puerta para adultos» (una multiplicación) y, si se acierta, se abren en el navegador del sistema (Capacitor lanza
  un Intent para cualquier URL de fuera).
- **Voz**: la webview de Android no tiene `speechSynthesis`; `app-native.js` lo imita con el plugin
  `@capacitor-community/text-to-speech`, que usa el motor de voz del sistema. Sin red, habla si el dispositivo
  tiene la voz en español descargada (lo normal en los móviles con Google).

`tests/check-app.js` (dentro de `npm test` de la web) monta la copia y comprueba que no hay analítica, que está
todo lo que se publica y que todos los enlaces y recursos locales existen, sin carpetas ni URL absolutas a la web.

### Botón «atrás»

Vuelve atrás en la webview; en la portada (o si no hay historial) sale de la app (`MainActivity.java`).

## Probar en el emulador

1. Android Studio → Device Manager → crea un dispositivo (por ejemplo, Medium Phone, API 35 o 36).
2. Arráncalo y, con `npm run apk:debug` hecho: `adb install -r android/app/build/outputs/apk/debug/app-debug.apk`
   (o `npm run open` y el botón Run de Android Studio).
3. Activa el **modo avión** y prueba: portada → curso → ficha → partida completa; las estrellas siguen al cerrar y
   abrir la app; el botón atrás vuelve y en la portada sale; un enlace a Educagob pide la pregunta para adultos.
4. Depurar la webview: en las versiones de depuración, `chrome://inspect` en Chrome del ordenador.

## Firma y publicación

**Nunca** subas al repositorio (es público) el keystore ni sus contraseñas. `.gitignore` ya excluye `*.jks`,
`*.keystore` y `keystore.properties`.

1. Crea la clave de subida una sola vez y guárdala fuera del repositorio (con copia de seguridad):

   ```sh
   keytool -genkeypair -v -keystore ~/claves/colejuegos-upload.jks -alias colejuegos \
     -keyalg RSA -keysize 2048 -validity 10000
   ```

2. Crea `app/android/keystore.properties` (fuera de git):

   ```properties
   storeFile=/ruta/absoluta/a/colejuegos-upload.jks
   storePassword=...
   keyAlias=colejuegos
   keyPassword=...
   ```

3. Cada versión se publica con `npm run app:release` (siguiente apartado), que sube `versionCode` y `versionName`.
   A mano: `npm run sync && npm run aab:release` → `android/app/build/outputs/bundle/release/app-release.aab`
   (sin `keystore.properties`, el AAB sale sin firmar; `app:release` en cambio para).
4. En Google Play, activa la firma de apps de Google Play: tu clave es solo de subida.

No hay CI de publicación: el AAB se genera y se sube a mano.

## Publicar una versión nueva

La app lleva el contenido dentro, así que los cambios de la web no llegan hasta que se publica otra versión.

**Etiquetas**: cada versión que se sube a Play lleva una etiqueta git anotada `android-v<versionName>`
(por ejemplo, `android-v1.0.1`). La crea `app:release`; no se crean a mano. La primera se creará con el primer
`app:release` real.

1. **`npm run app:diff`** (raíz; o `npm run diff` en `app/`): compara `HEAD` con la última etiqueta `android-v*`
   (`--ref=main` para otra rama; `--json` para scripts). Sin etiquetas, lista todo como primera versión. Muestra los
   juegos nuevos y retirados (`js/games/*.game.js`), los juegos con cambios (datos `data/games/*.json` con el
   nº de elementos antes → después, y lógica `.game.js`), los cambios comunes (motores, `js/`, `css/`, `img/`,
   `data/`, páginas, `app/web/`, `scripts/app-web.js` y el código nativo de `android/app/src/`), la versión actual y
   los días desde la etiqueta. No cuenta lo que no llega a la app: lo que no publica `pages.yml` (tests, docs,
   `.github/`, `HARNESS.md`...) ni las exclusiones de `scripts/app-web.js` (`robots.txt`, `sitemap.xml`...).
   **Recomendación**: «publicar» si es la primera versión, hay algún juego nuevo o retirado, cambia un motor o han
   pasado más de 30 días desde la etiqueta con algún cambio; si no, «sin cambios relevantes».
2. **`npm run app:release -- <patch|minor|major>`** (raíz o `app/`; primero con `--dry-run`, que lo enseña todo
   sin cambiar nada):
   - para, sin tocar nada, si falta `android/keystore.properties`, si no estás en `main` al día con `origin/main`,
     si hay cambios sin commit o si `npm test` falla;
   - sube `versionCode` (+1) y `versionName` en `android/app/build.gradle` y `version` en `package.json`;
   - `npm run sync` y `npm run aab:release` (si fallan, deshace el cambio de versión);
   - escribe las notas para Play Console en `release-notes/<versionName>.txt` (`<es-ES>…</es-ES>`, ≤ 500 caracteres);
   - hace commit y crea la etiqueta `android-v<versionName>` en local. **No hace push ni sube nada.**
3. En Play Console, crea la versión con el AAB (`android/app/build/outputs/bundle/release/app-release.aab`) y pega
   las notas de `release-notes/<versionName>.txt`.
4. `git push origin main --follow-tags`.

La lógica está en `scripts/lib/app-release.js` y la prueba `tests/check-app-release.js` (dentro de `npm test`).

## Lista para Google Play

- [ ] **Programa Familias**: público objetivo solo infantil, o mixto, según cómo se declare. Cumplir la
  [política de Familias](https://support.google.com/googleplay/android-developer/answer/9893335): sin anuncios,
  sin analítica ni SDK de terceros no certificados, enlaces externos tras una puerta para adultos (hecho).
- [ ] **Público objetivo por edad**: 5 y menos, 6-8 y 9-12 años (Infantil y Primaria).
- [ ] **Política de privacidad**: `https://colejuegos.es/privacidad.html`. Tiene un apartado de la app que dice
  que no recoge ni envía datos; revísalo si cambia la app.
- [ ] **Seguridad de los datos**: «No se recogen datos» y «No se comparten datos».
- [ ] **Clasificación de contenido** (cuestionario IARC): educativo, sin violencia ni interacción entre usuarios.
- [ ] **Anuncios**: «No contiene anuncios».
- [ ] **Ficha de la tienda**: nombre «ColeJuegos», descripción breve y completa, icono 512×512
  (`img/icon-512.png`), gráfico de funciones 1024×500 y capturas de teléfono (`capturas/`, mejor con más juegos)
  y de tablet de 7 y 10 pulgadas.
- [ ] Datos de contacto del desarrollador (correo) y categoría **Educación**.
