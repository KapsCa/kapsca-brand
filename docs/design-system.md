# Design system — KapsCa (v2)

Este documento es la **capa de sistema** del kit de marca. No reemplaza nada: se apoya en los otros dos.

| Archivo | Responde |
|---|---|
| `tokens/*.tokens.json` | **La fuente.** DTCG 2025.10: primitivas por modo, semánticos con alias y escalas |
| `tokens.json` | Qué colores existen en cada modo (vista de compatibilidad, generada) |
| `brand-guide.md` | Qué asset se usa dónde y qué no se hace con el logo |
| `design-system.md` | **Cómo se construye una interfaz**: tipografía, espacio, radio, elevación, movimiento, componentes y estados |
| `consume/` | Cómo se consume el kit en cada plataforma |
| `token-versioning.md` | SemVer, deprecación y migraciones |
| `design-tokens.svg` | El tablero visual, generado desde los tokens |

Las medidas de este documento son **calculadas, no estimadas**: contraste WCAG 2.x por par sobre el canvas y sobre `surface` de cada tema. El script de verificación está al final.

---

## 1. Principios

1. **Violeta es marca, rojo es tensión.** `brand` (`#A28FFF`) señala lo accionable y lo elegido. `accent` (`#E5384F`) señala error, alerta y destrucción. Nunca se usan como sinónimos.
2. **Oscuro por defecto, claro por decisión.** El tema se elige con `data-theme` explícito, jamás con `prefers-color-scheme`.
3. **El sistema se lee a 13 px.** Toda decisión tipográfica y de color se juzga en el tamaño en que la gente realmente lee, no en la portada.
4. **Nada decorativo compite con el contenido.** Escenas, vidrio y movimiento viven al fondo y bajan de intensidad en el centro.
5. **Lo que se repite, se decide una vez.** Si un valor aparece en dos componentes, es un token o no existe.

---

## 2. Color

### 2.1 Roles (dark, el tema por defecto)

![Tablero de tokens: cada rol sobre su superficie con el contraste medido, la escala tipográfica, el espacio, los radios, la elevación, el movimiento y los especímenes de componentes](design-tokens.svg)

El tablero (`design-tokens.svg`) se genera desde los mismos tokens: no es un mockup y no se edita a mano.


| Rol | Token | Valor | Contraste medido | Uso |
|---|---|---|---|---|
| Fondo de app | `canvas` | `#0D0E12` | — | Todo lo que no es superficie |
| Panel / tarjeta | `surface` | `#160F26` | ink 15.48:1 | Contenedores de primer nivel |
| Superficie elevada | `surface-raised` | `#1C1646` | ink 13.97:1 | Filas seleccionadas, popovers, código |
| Marca | `brand` | `#A28FFF` | 7.27:1 sobre canvas | Texto de enlace, iconos activos, foco, botón primario |
| Marca fuerte | `brand-strong` | `#8A7AFF` | 5.79:1 | Hover del primario, énfasis secundario, `info` |
| Marca profunda | `brand-deep` | `#281268` | — | **Superficies**, nunca texto: rellenos y degradados |
| Tensión | `accent` | `#E5384F` | 4.60:1 canvas / 4.43:1 surface | Relleno de destructivo, iconos de error, bordes de alerta |
| Texto | `ink` | `#ECE9F2` | 16.08:1 | Texto principal |
| Texto secundario | `ink-muted` | `#9490AE` | 6.30:1 canvas / 6.07:1 surface | Labels, placeholders, metadatos |
| Línea decorativa | `line` | `#2D2650` | **1.38:1** | **Sólo** separadores y bordes no significativos |
| Línea interactiva | `line-interactive` | `#7772AC` | 4.23:1 surface / 3.82:1 raised | Bordes de input, checkbox, radio, tarjeta clickeable |
| Tinta sobre accent | `on-accent` | `#0D0E12` | 4.60:1 | Texto sobre un relleno `accent` |

### 2.2 Estados semánticos

| Estado | Dark | Contraste | Light | Contraste |
|---|---|---|---|---|
| `success` | `#4FD1A5` | 10.10:1 | `#1F7A5C` | 5.05:1 |
| `warning` | `#F0B94E` | 10.80:1 | `#8A5A00` | 5.70:1 |
| `info` | `#8A7AFF` | 5.79:1 | `#4A35B0` | 8.32:1 |
| `danger` (relleno) | `#E5384F` | 4.60:1 | `#C42B40` | 5.36:1 |
| `danger-text` (texto) | `#F3657A` | 6.15:1 | `#C42B40` | 5.36:1 |
| `focus` (anillo) | `#A28FFF` | 7.00:1 | `#4A35B0` | 8.32:1 |
| `disabled` | `#ECE9F261` | — | `#1B142061` | — |

### 2.3 Dos defectos del kit que este sistema corrige

1. **`line` no sirve para bordes interactivos.** `#2D2650` sobre `#0D0E12` da **1.38:1**, muy por debajo del 3:1 que exige WCAG 1.4.11 para límites de controles. Un input con borde `line` es invisible para mucha gente. Por eso existe **`line-interactive`** (`#7772AC`, 4.23:1 sobre surface): es el borde de todo lo que se puede tocar.
2. **`accent` como texto de error queda corto.** `#E5384F` sobre `surface` da **4.43:1**: no llega a AA para texto normal. Para texto de error se usa **`danger-text`** (`#F3657A`, 6.15:1 sobre surface). `accent` queda para rellenos e iconos, donde rige la regla de 3:1.

### 2.4 Reglas heredadas (verificadas, siguen vigentes)

- `#A28FFF` (brand) sobre blanco = **2.66:1**: en modo claro el violeta de marca **no** se usa como texto; se usa `#4A35B0` (8.32:1).
- `#E5384F` sobre `#A28FFF` = **1.58:1**: nunca rojo sobre violeta claro.


---

## 3. Tipografía

La marca no definía tipografía. Esta es la primera decisión del sistema: **híbrido editorial**.

| Familia | Rol | Stack |
|---|---|---|
| **Display (serif)** | Titulares, cifras de impacto, portadas | `"Times New Roman", Times, "Liberation Serif", serif` |
| **UI (sans)** | Todo el texto de interfaz | `ui-sans-serif, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif` |
| **Mono** | Código, tokens, hex, IDs, columnas numéricas | `"JetBrains Mono", ui-monospace, "Cascadia Code", Consolas, monospace` |

### 3.1 Por qué híbrido y no Times en todo

Times New Roman tiene un problema medido y otro estructural:

- **Medido:** a 13 px sobre `#0D0E12` los remates finos se adelgazan y el texto denso cansa; es una serif de impresión.
- **Estructural:** en Windows sólo existen **regular, bold e itálica**. No hay 500 ni 600, así que la jerarquía fina dentro de una interfaz no se puede construir con ella.

Como **voz de titulares** es una buena elección: pesa, autoriza y se distingue. Por eso: `display` en serif, `ui` en sans. Si algún día querés el gesto de Times con mejor rendimiento en pantalla, el reemplazo directo es **Newsreader** o **Source Serif 4** como webfont — misma escala, misma actitud, sin los problemas.

### 3.2 Escala

| Token | px | Interlínea | Tracking | Familia | Peso |
|---|---|---|---|---|---|
| `display-xl` | 48 | 1.05 | -0.02em | display | 400 / 700 |
| `display` | 36 | 1.10 | -0.015em | display | 400 / 700 |
| `h1` | 28 | 1.15 | -0.010em | display | 700 |
| `h2` | 21 | 1.25 | -0.005em | display | 700 |
| `h3` | 17 | 1.35 | 0 | ui | 600 |
| `body-lg` | 15 | 1.55 | 0 | ui | 400 |
| `body` | 13 | 1.55 | 0 | ui | 400 |
| `caption` | 12 | 1.45 | 0 | ui | 400 |
| `eyebrow` | 11 | 1.20 | 0.12em, mayúsculas | ui | 600 |
| `code` | 12 | 1.50 | 0 | mono | 400 / 500 |

**Reglas:**
- La serif nunca baja de **21 px**. Por debajo, sólo sans.
- Nada de bold sintético en la serif: si no hay bold real, no hay bold.
- El cuerpo de texto se mide en caracteres: **60–75** por línea. A 13 px eso es un contenedor de 520–680 px.
- Cifras en tablas y métricas: `mono`, para que las columnas alineen.

---

## 4. Espacio

Base **4 px**. Todo espacio es múltiplo de 4 salvo el hairline de 2.

`0 · 0.5=2 · 1=4 · 2=8 · 3=12 · 4=16 · 6=24 · 8=32 · 12=48 · 16=64 · 24=96`

| Dónde | Valor |
|---|---|
| Padding interno de control (botón, input) | 12 vertical / 16 horizontal |
| Gap entre elementos de un mismo grupo | 8 |
| Gap entre grupos | 16 o 24 |
| Padding de tarjeta | 16 (compacta) / 24 (cómoda) |
| Separación entre secciones | 48 |
| Margen de página | 24 (móvil) / 32–48 (escritorio) |

---

## 5. Radio y borde

`hairline 2 · sm 6 · md 8 · lg 12 · xl 16 · pill 999`

- Botones e inputs: `md` (8).
- Tarjetas y paneles: `lg` (12).
- Diálogos y hojas: `xl` (16).
- Badges y avatares: `pill`.
- Bordes siempre de 1 px; 1.5 px sólo en el indicador inferior de un tab activo.

---

## 6. Elevación

En oscuro la elevación **no** se lee por sombra: se lee por **superficie más clara**. La sombra es un refuerzo.

| Nivel | Superficie | Sombra (dark) | Uso |
|---|---|---|---|
| e0 | `canvas` | ninguna | Contenido plano |
| e1 | `surface` | `0 1px 2px #0D0E12CC, inset 0 1px 0 #FFFFFF08` | Tarjetas, filas |
| e2 | `surface-raised` | `0 8px 24px #00000059, inset 0 1px 0 #FFFFFF0A` | Popovers, menús, tooltips |
| e3 | `surface-raised` | `0 24px 64px #00000073` | Diálogos |

**Vidrio** (sólo sobre escena animada): `surface` al 62% + `backdrop-filter: blur(18px)` + borde `line`. Nunca sobre texto largo: la legibilidad cae con el movimiento detrás.

---

## 7. Movimiento

| Token | ms | Uso |
|---|---|---|
| `instant` | 90 | Feedback de presión, cambios de estado |
| `fast` | 160 | Hover, focus, tooltips |
| `base` | 240 | Apertura de menús y popovers |
| `slow` | 400 | Diálogos y transiciones de vista |
| `ambient` | 900 | Fondos y escenas (nunca interfaz) |

Curvas: `standard cubic-bezier(0.2, 0.8, 0.2, 1)` para casi todo; `decelerate` para entradas; `accelerate` para salidas; `spring cubic-bezier(0.34, 1.4, 0.36, 1)` sólo en elementos que "llegan".

**Reglas:**
- Ninguna respuesta de interfaz supera 400 ms.
- Sólo `opacity` y `transform`. Nunca `width`, `height`, `top`, `left`.
- Con `prefers-reduced-motion: reduce`: todo baja a `opacity` en 90 ms y la escena de fondo queda inmóvil.
- El movimiento de fondo no reacciona a la lectura: no hay parallax que siga al cursor en superficies con texto.

---

## 8. Componentes

Todos los componentes se definen por tokens. Si un valor no está acá, no se inventa en el componente.

### 8.1 Botón

| Variante | Fondo | Texto | Borde | Uso |
|---|---|---|---|---|
| Primario | `brand` | `canvas` (8.50:1) | — | La acción principal, una por vista |
| Secundario | transparente | `ink` | `line-interactive` | Acción alternativa |
| Fantasma | transparente | `ink-muted` → `ink` en hover | — | Acciones terciarias, iconos |
| Destructivo | `accent` | `on-accent` (4.60:1) | — | Borrar, revocar, salir sin guardar |

Alturas: 32 (compacto) / 40 (estándar) / 48 (táctil). Padding 12/16. Radio `md`. Gap interno 8. Icono 16 px.
Estados: hover (primario → `brand-strong`), active (translateY 1 px), disabled (`disabled`, sin eventos), focus (ver 8.7).

### 8.2 Input y Textarea

Fondo `surface` · borde `line-interactive` · texto `ink` · placeholder `ink-muted` (5.56:1) · radio `md` · padding 12/16.
Focus: borde `brand` + anillo. Error: borde `accent` + mensaje en `danger-text` **con texto**, nunca sólo color.
Nunca usar el borde `line` en un input: 1.39:1 lo hace invisible.

### 8.3 Tarjeta

Fondo `surface` · borde `line` · radio `lg` · padding 16/24 · elevación e1.
Si la tarjeta entera es clickeable, el borde pasa a `line-interactive` y suma hover con `surface-raised`.

### 8.4 Badge

`pill`, `caption`, padding 2/8.
- Neutro: fondo `surface-raised`, texto `ink`.
- Marca: fondo transparente, borde `brand`, texto `brand` (8.21:1 sobre surface).
- Estado: fondo transparente, borde y texto del semántico correspondiente.

### 8.5 Navegación

Item: altura 32, radio `md`, texto `body` en `ink-muted`.
Activo: fondo `surface-raised`, texto `ink`, indicador de 2 px en `brand` (izquierda en vertical, abajo en horizontal).
Hover: texto `ink`, sin fondo.

### 8.6 Tabla

Encabezado: `eyebrow` en `ink-muted`, borde inferior `line-interactive`.
Filas: borde inferior `line` (decorativo), hover `surface`, seleccionada `surface-raised`.
Números y tokens en `mono` y alineados a la derecha.

### 8.7 Foco (transversal)

Anillo de **2 px en `focus`** con **2 px de separación** (`outline-offset: 2px`). En superficies claras, mismo anillo en `#4A35B0`.
El foco **siempre** es visible con teclado y nunca se elimina con `outline: none` sin reemplazo. Área mínima de toque: 44×44.

### 8.8 Diálogo y aviso

Diálogo: `surface-raised`, radio `xl`, elevación e3, scrim `overlay` (72%), ancho máximo 560.
Aviso (toast): `surface-raised`, borde `line-interactive`, icono del semántico, texto `ink`, cierre con `ink-muted`.

### 8.9 Código

Fondo `canvas` dentro de una superficie, borde `line`, radio `sm`, `mono` 12 px, texto `brand`. El bloque copiable muestra el valor en `ink` y el botón en `ink-muted`.

---

## 9. Estados semánticos: cómo se comunican

El color **nunca** es el único portador de significado. Todo estado lleva texto o icono además del color.

| Estado | Color | Además |
|---|---|---|
| Éxito | `success` | Texto en pasado ("Guardado") |
| Advertencia | `warning` | Icono y consecuencia ("Se pierde el borrador") |
| Info | `info` | Sin acción requerida |
| Error | `danger` + `danger-text` | Qué pasó **y** qué hacer |
| Deshabilitado | `disabled` | Motivo visible o tooltip |

---

## 10. Anti-patrones

1. `line` como borde de un control (1.39:1).
2. `accent` como color de texto de error sobre `surface` (4.45:1): usar `danger-text`.
3. `brand-deep` como color de texto: no tiene contraste para texto, es superficie.
4. Serif por debajo de 21 px, o bold sintético sobre Times.
5. `prefers-color-scheme` para cambiar de tema.
6. Animar `width`/`height`, o cualquier respuesta de interfaz de más de 400 ms.
7. Rojo sobre violeta claro, o violeta de marca como texto en modo claro.
8. Rotar, recolorear o sombrear el logo; tintas distintas de `#ECE9F2` (dark) y `#0D0E12` (light).
9. Vidrio sobre texto largo.
10. Estado comunicado sólo por color.

---

## 11. Mapeo a aplicaciones

### 11.1 Gentle Shell (tema "Viaper", oscuro con escena)

| Slot de la app | Token |
|---|---|
| `bg` | `canvas` `#0D0E12` |
| `text` | `ink` `#ECE9F2` |
| `accent` | `brand` `#A28FFF` |
| `muted` | `ink-muted` `#9490AE` |
| `border` | `line` `#2D2650` (decorativo, lo que la app dibuja entre paneles) |
| `error` | `accent` `#E5384F` |
| `warning` | `warning` `#F0B94E` |
| `success` | `success` `#4FD1A5` |
| `selectedBg` | `surface-raised` `#1C1646` |
| `userMessageBg` | `surface` `#160F26` |

Paleta de la escena (mar y noche), derivada del kit:

| Elemento | Color |
|---|---|
| Cielo | `canvas` → `surface` → `scene.sky-top` `#151140` |
| Banco de luz en el horizonte | `scene.horizon-light` `#554EBC` |
| Agua profunda | `canvas` |
| Luna | `scene.moon` = `brand` `#A28FFF` |
| Casco del barco | `surface` |
| Vela | `surface-raised` |
| Banderín y ojo del monstruo | `accent` |
| Iceberg | `surface-raised` + borde `brand` |

La app exige texto ≥4.5:1 sobre su vidrio y eleva sola cualquier color que no llegue: `ink` da 16.08:1, así que el tema no sufre correcciones.

### 11.2 Web

`data-theme="dark"` (por defecto) o `data-theme="light"` en el elemento raíz. Los tokens se consumen como custom properties: `--canvas`, `--surface`, `--brand`, `--ink`… y los grupos nuevos con prefijo (`--space-4`, `--radius-md`, `--duration-fast`, `--ease-standard`).

---

## 12. Verificación

El contraste de este documento se calcula con luminancia relativa, no a ojo. Para revalidar después de cambiar un valor:

```bash
node -e '
const hex=h=>{h=h.replace("#","");return [0,2,4].map(i=>parseInt(h.substr(i,2),16)/255)};
const lin=c=>c<=0.04045?c/12.92:Math.pow((c+0.055)/1.055,2.4);
const L=h=>{const [r,g,b]=hex(h).map(lin);return 0.2126*r+0.7152*g+0.0722*b};
const cr=(a,b)=>{const l1=L(a),l2=L(b),hi=Math.max(l1,l2),lo=Math.min(l1,l2);return ((hi+0.05)/(lo+0.05)).toFixed(2)};
console.log("danger-text/surface", cr("#F3657A","#160F26"));
console.log("line-interactive/surface", cr("#7772AC","#160F26"));
console.log("ink/canvas", cr("#ECE9F2","#0D0E12"));'
```

Criterios: **texto ≥4.5:1** (≥3:1 si es ≥21 px o bold ≥17 px), **límites de control y iconos con significado ≥3:1**, y ningún estado comunicado sólo por color.

Desde la 2.0.0 esto ya no depende de que alguien se acuerde de correr el bloque de arriba: `npm test`
verifica los pares auditados con tolerancia 0.05, el techo AA de cada rol en ambos modos, que ningún alias
se rompa y que la prosa no cite un color que el kit ya no tiene. `npm run tokens:check` falla si un artefacto
versionado se desfasó de `tokens/`. Los dos corren en CI en cada push y en cada pull request.

---

## 13. Consumo en cualquier plataforma

El contrato es el mismo en cualquier destino: **roles semánticos, no valores**. Una app que consume
`color.brand.base` sobrevive a un cambio de paleta; una que consume un hex, no.

1. **Roles.** Los que están en `§2.1` y `§2.2`. Son iguales en todos los modos: sólo cambia la primitiva a la que apuntan.
2. **Modos.** Dark es el defecto. Light se activa con `data-theme="light"` explícito, nunca con `prefers-color-scheme`.
3. **Roles que no existen en un modo** no se inventan: `brand-deep` sólo existe en dark y `surface-sunken` sólo en light. Si un componente necesita un relleno oscuro en light, se usa `surface-raised`, no una versión aclarada a mano.
4. **Garantías.** Texto ≥4.5:1 y límites de control e iconos con significado ≥3:1 sobre `canvas`, `surface` y `surface-raised`. Está verificado en CI, no es una intención.

| Destino | Artefacto | Guía |
|---|---|---|
| Web (CSS, React, Vue, Svelte) | `docs/tokens.css` | [`consume/web.md`](consume/web.md) |
| Web con Tailwind v4 | `dist/tokens/tokens.tailwind.css` | [`consume/web.md`](consume/web.md) |
| Flutter | `dist/tokens/tokens.dart` | [`consume/mobile.md`](consume/mobile.md) |
| React Native | `dist/tokens/tokens.ts` | [`consume/mobile.md`](consume/mobile.md) |
| Android nativo | `dist/tokens/android/values*/tokens.xml` | [`consume/mobile.md`](consume/mobile.md) |
| iOS | `dist/tokens/Tokens.swift` | [`consume/mobile.md`](consume/mobile.md) |
| TV / 10-foot UI | lo mismo que su runtime + reglas de distancia | [`consume/tv.md`](consume/tv.md) |
| Figma, Tokens Studio, Penpot | `dist/tokens/dtcg/tokens.{dark,light}.json` | [`consume/design-tools.md`](consume/design-tools.md) |
| Cualquier otro runtime | `docs/tokens.oklch.json` o el CSS como diccionario | [`consume/README.md`](consume/README.md) |

## 14. Contrato de preset por proyecto

El kit es de marca personal: cada proyecto puede tener carácter propio sin dejar de ser KapsCa. La línea es
esta, y no se negocia por comodidad.

| Zona | Qué incluye |
|---|---|
| **Bloqueada** | roles semánticos y sus nombres, escalas de espacio, tipografía y radio, motion, garantías de contraste, la regla de no inventar hex, dark por defecto con light explícito |
| **Libre** | acento secundario del proyecto (derivado en OKLCH del tono de marca, con contraste verificado), escena o arte de fondo, tipografía display opcional si el proyecto la justifica, densidad |

**Cuando hace falta un valor que no existe**, el camino es agregar el token en `tokens/`, correr
`npm run tokens:build` y `npm test`: nunca hardcodear un valor en el componente. Un valor repetido dos veces
es un token o no existe.

## 15. Vidrio: dónde se puede usar y qué no garantiza

El vidrio (`--glass-surface`, `--glass-blur`, `--glass-border`) existe sólo sobre escena animada. Tres reglas:

1. **Nunca sobre texto largo**: la legibilidad cae con el movimiento detrás. El vidrio va en paneles de chrome, no en el cuerpo de un documento.
2. **El contraste no es garantizable sobre cualquier fondo.** WCAG mide pares opacos; un panel con alfa sobre un escritorio arbitrario no tiene un par fijo. La garantía AA del kit se sostiene con superficies opacas o con opacidad al 100 %.
3. **El vidrio sólo existe en dark.** En light no hay `glass-surface` ni `glass-blur`: si un proyecto light necesita un panel elevado, usa `surface-raised` con `shadow-e2`.

## 16. Versionado y deprecación

Los tokens son una API. Un token no se borra: se deprime con `$deprecated` y un reemplazo, se mantiene
usable durante **dos minors** y se elimina sólo en un major. Si un proyecto tiene que tocar código, config o
archivos de diseño para adoptar un release, ese release es breaking y lleva nota de migración.

La política completa, con la tabla de SemVer y las migraciones registradas, vive en
[`token-versioning.md`](token-versioning.md).
