# Consumo del kit KapsCa

El kit no se consume por valores: se consume por **roles**. Una app que usa `--color-brand` sobrevive a un
cambio de paleta; una que usa un hex, no. Este archivo es el contrato; después viene una guía por destino.

## El contrato

1. **Roles, no primitivas.** Se usan los roles semánticos (`color.surface.*`, `color.text.*`, `color.brand.*`,
   `color.state.*`, `color.border.*`). Las rutas `color.raw.*` son internas del generador.
2. **Modos.** Dark es el defecto. Light se activa con `data-theme="light"` explícito, nunca con
   `prefers-color-scheme`: una app dark-only no debe cambiar de paleta porque el sistema operativo cambió.
3. **Los roles que no existen en un modo no se inventan.** `--color-brand-deep`, `--scene-*`,
   `--glass-surface` y `--glass-blur` existen sólo en dark; `--color-surface-sunken` sólo en light. Si un
   componente necesita un relleno profundo en light, usa `--color-surface-raised`.
4. **Las garantías son parte del contrato.** El generador mide y falla el build cuando algún rol gateado baja
   de su umbral: los roles de texto sobre las tres superficies, los de no-texto sobre las suyas, y la tinta sobre
   marca y acento. La CI corre ese gate en cada push. El detalle por rol está en
   `docs/design-system.md` §2 y en `docs/design-tokens.svg`.

| Garantía | Qué cubre |
|---|---|
| Texto ≥4.5:1 | `--color-ink`, `--color-ink-muted`, `--color-brand`, `--color-brand-strong`, `--color-*-text`, `--color-on-accent` |
| No texto ≥3:1 | `--color-line-interactive`, `--color-focus`, `--color-accent` como relleno o icono, `--color-line-strong` sobre canvas y surface |
| Decorativo | `--color-line` (separadores), `--scrim`, `--color-disabled`, `--scene-*`, vidrio |
| Superficie | `--color-canvas`, `--color-surface`, `--color-surface-raised`, `--color-surface-sunken`, `--color-brand-deep` |

## Artefactos

Todos son **generados** desde `tokens/*.tokens.json`: llevan header `GENERATED ... Do not edit by hand`.

| Destino | Artefacto | Guía |
|---|---|---|
| Web (CSS, React, Vue, Svelte, Astro) | `docs/tokens.css` | [`web.md`](web.md) |
| Web con Tailwind v4 | `dist/tokens/tokens.tailwind.css` | [`web.md`](web.md) |
| Flutter | `dist/tokens/tokens.dart` | [`mobile.md`](mobile.md) |
| React Native | `dist/tokens/tokens.ts` | [`mobile.md`](mobile.md) |
| Android nativo | `dist/tokens/android/values/tokens.xml` + `values-night/tokens.xml` | [`mobile.md`](mobile.md) |
| iOS | `dist/tokens/Tokens.swift` | [`mobile.md`](mobile.md) |
| tvOS, Android TV, TV web | el artefacto de su runtime + las reglas de distancia | [`tv.md`](tv.md) |
| Figma, Tokens Studio, Penpot, Terrazzo | `dist/tokens/dtcg/tokens.dark.json` + `tokens.light.json` | [`design-tools.md`](design-tools.md) |
| Cualquier otro runtime | `docs/tokens.json` o `docs/tokens.oklch.json` como diccionario | este archivo |

## Cualquier runtime

Si tu lenguaje no está en la tabla, el kit igual te sirve: son datos, no una librería.

1. **Elegí el diccionario.** `docs/tokens.json` trae `dark` y `light` con un objeto plano de rol → valor.
   `docs/tokens.oklch.json` trae además la representación perceptual (`l`, `c`, `h`) por rol, útil si tu
   plataforma puede derivar tonos.
2. **Construí una tabla de roles en tu runtime.** Un mapa de nombre de rol → valor, cargado una vez al
   arrancar. El modo es un parámetro, no una constante: se elige una tabla u otra.
3. **Cableá los roles en un único punto de acceso** (un `Theme`, un `Environment`, un `ThemeExtension`) y
   prohibí en revisión que un componente lea un color suelto. Si el valor no está en la tabla, no existe.

```js
// ejemplo mínimo: cualquier lenguaje con un mapa sirve
const kit = require('./tokens.json');
const theme = (mode = 'dark') => ({ ...kit[mode], mode });
export const t = theme(process.env.KAPSCA_MODE);
// t.ink, t.surface, t.brand …
```

Lo que **no** cambia entre runtimes: roles, garantías, modos y el límite del vidrio.

## Vidrio

`--glass-surface` y `--glass-blur` existen sólo en dark y sólo sobre escena animada. Nunca sobre texto
largo, y nunca como excusa para bajar el contraste: WCAG mide pares opacos, así que la garantía AA se
sostiene con superficies opacas o con opacidad al 100 %.

## Verificación

```bash
npm run tokens:check   # falla si los artefactos versionados no coinciden con la fuente
npm test               # contrato: alias, contraste AA, emisores y prosa
```

En el proyecto consumidor no corre esta verificación: allí se verifica con la
[checklist de pantalla](../../skills/kkaps-ds/references/checklist.md) y con el chequeo de accesibilidad
propio del proyecto.
