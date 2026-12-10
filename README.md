<a id="top"></a>

<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="dist/kapsca-logo-principal-transparente.png">
  <source media="(prefers-color-scheme: light)" srcset="dist/kapsca-logo-monocromo-negro.svg">
  <img src="dist/kapsca-logo-principal-transparente.png" alt="KapsCa" width="320">
</picture>

<h1>KapsCa Brand Kit</h1>

<p><strong>La fuente unica de la marca: logos, banners, favicons y una paleta con contraste medido.</strong></p>

<p>
<img alt="Version" src="https://img.shields.io/badge/Version-v1.0.0-E5384F?style=for-the-badge&labelColor=160F26" />
<img alt="Assets" src="https://img.shields.io/badge/Assets-22-8A7AFF?style=for-the-badge&labelColor=160F26" />
<img alt="Licencia" src="https://img.shields.io/badge/Licencia-propietaria-8A7AFF?style=for-the-badge&labelColor=160F26" />
</p>

<p>
<a href="#contenido"><strong>Contenido</strong></a> &bull;
<a href="#paleta"><strong>Paleta</strong></a> &bull;
<a href="#consumo"><strong>Consumo</strong></a> &bull;
<a href="#release"><strong>Release</strong></a>
</p>

</div>

---

<p>
Todo repositorio de KapsCa presenta la misma marca porque la toma de aca. El kit publica assets raster y
vectoriales en <code>dist/</code>, con un manifiesto SHA-256 verificado en CI en cada push, y una release
versionada cada vez que cambia. Los repositorios consumidores reciben una copia liviana: no dependen de
este repositorio para renderizar.
</p>

<img width="100%" alt="kapsca-brand publica una release; el bundle del pipeline la copia; cada repositorio lleva assets/brand/" src="docs/assets/sot-flow.svg" />

## Contenido

| Grupo | Archivos | Uso |
|---|---|---|
| Logotipo | `kapsca-logo-principal-transparente.png`, `kapsca-logo-principal-dark.png` | cara de la marca, con wordmark incluido (1024 px) |
| Isotipo | `kapsca-isotipo-transparente.png`, `kapsca-isotipo-dark-avatar.png` | avatares, iconos de app |
| Monocromos | `kapsca-logo-monocromo-blanco.png`, `-negro.png` y equivalentes del isotipo, en PNG y SVG | una sola tinta, fondos claros u oscuros |
| Favicons | `favicon.ico` (16 a 256) y `favicon-16/32/64/180/192/512.png` | navegador, manifest, user pic |
| Banners | `kapsca-github-repo-banner-1280x640.png`, `kapsca-profile-banner-1500x500.png` | encabezados de repositorio y de perfil |
| Vectores | `kapsca-isotipo.svg`, `kapsca-logo-*.svg` | escala sin perdida; degradados aproximados |
| Integridad | `manifest.sha256` | verificacion automatica en CI |

> Sobre los vectores: son un trazado fiel en geometria, con degradados reconstruidos. Para reproducir el
> degradado original exacto, usar los PNG.

## Paleta

Los tokens completos estan en `docs/tokens.json`. Los contrastes estan medidos (WCAG y delta E), no elegidos
a ojo.

| Token | Dark | Light | Rol |
|---|---|---|---|
| `canvas` | `#0D0E12` | `#FBFAFD` | fondo de pagina |
| `surface` | `#160F26` | `#FFFFFF` | panel y tarjeta |
| `surface-raised` | `#1C1646` | `#F2F0FA` | superficie elevada: filas, popovers, codigo |
| `brand` | `#A28FFF` | `#4A35B0` | violeta de marca: texto, iconos, enlaces |
| `brand-strong` | `#8A7AFF` | `#3E2B9B` | hover y estado activo |
| `accent` | `#E5384F` | `#C42B40` | tension: error, alerta, destructivo |
| `ink` | `#ECE9F2` | `#1B1420` | texto principal |
| `ink-muted` | `#9490AE` | `#585471` | texto secundario |
| `line` | `#2D2650` | `#E0DCF0` | separadores: nunca borde de control |

Dos reglas que surgieron de medir:

1. `#A28FFF` sobre blanco da 2.66:1. En modo claro el violeta de marca no sirve como texto: se usa `#4A35B0` (8.32:1).
2. `#E5384F` sobre `#A28FFF` da 1.58:1. El rojo nunca se apoya sobre el violeta claro.

Nota de version: la paleta vive ahora en la familia indigo/violeta-azul (matiz 244-258 grados). El kit v1
estaba en 276-297, del lado rosa del violeta. El movimiento medido es de ~20 dE en `brand` y ~31 dE en
`brand-strong`; ningun contraste quedo por debajo de su umbral.

## Design system

Los tokens dicen que colores existen. El sistema dice como se construye una interfaz con ellos:
tipografia, espacio, radios, elevacion, movimiento, componentes y estados.

| Archivo | Qué es |
|---|---|
| `docs/design-system.md` | El sistema completo: principios, escala tipográfica, componentes y anti-patrones |
| `tokens/` | La fuente DTCG: primitivas por modo, semánticos con alias y escalas |
| `docs/tokens.css` | Custom properties listas para consumir. **Generado** desde `tokens/`: no se edita a mano |
| `docs/design-tokens.svg` | El tablero visual del sistema, generado desde los mismos tokens |
| `docs/consume/` | Cómo se consume: web, mobile, TV, herramientas de diseño y cualquier runtime |
| `docs/preview.html` | Una pantalla de app armada sólo con los tokens, con cambio de tema ([preview](#preview)) |
| `docs/token-versioning.md` | SemVer, deprecación y migraciones |

Dos defectos del kit que el sistema corrige, medidos:

3. `line` (`#2D2650`) da **1.38:1** sobre `canvas`: sirve para separadores, nunca para el borde de un control. Para eso está `line-interactive` (`#7772AC`, 4.23:1 sobre `surface`).
4. `accent` como texto de error sobre `surface` da **4.43:1**: no llega a AA. Para texto está `danger-text` (`#F3657A`, 6.15:1).

Regla de composicion: el PNG `-dark` tiene el fondo `#0D0E12` horneado y solo va en contextos de ese color
(avatares, social preview, fondos propios). En un README de GitHub se usa el transparente, o el monocromo
para modo claro.

## Preview

`docs/preview.html` es una pantalla de app armada **sólo con los tokens**: sidebar, métricas, botones en sus
cuatro variantes, tabla con chips de estado, formulario con un error de verdad —texto que dice qué pasó y qué
hacer— y los bloques de vacío, cargando y error. Sin build, sin framework y sin un solo color escrito a mano:
linkea `tokens.css` y usa las custom properties.

Responde la pregunta que una tabla de tokens no contesta: **cómo se ve la marca cuando alguien construye una
pantalla con ella**. El tablero (`docs/design-tokens.svg`) y esta página son las dos vistas del mismo sistema;
el tablero es la referencia de valores, la página es la prueba de uso.

GitHub muestra el archivo como código, así que se abre en el navegador:

```bash
cd docs
python3 -m http.server 8080
# http://localhost:8080/preview.html
```

El botón de arriba a la derecha cambia entre dark y light: la elección se guarda y **no** sigue al sistema
operativo, como manda el contrato del kit.

## Consumo

Cada repositorio lleva un set liviano copiado en `assets/brand/`:

```
assets/brand/
├── banner.png              banner de repositorio (1280x640)
├── kapsca-512.png          isotipo transparente
├── kapsca-mono-white.svg   monocromo vectorial
└── kapsca-favicon.ico      favicon multi-tamano
```

El header de presentacion se inserta con el marcador `kapsca-brand`, de modo que actualizarlo sea
idempotente:

```html
<p align="center"><img src="assets/brand/banner.png" alt="KapsCa" width="100%"></p>
```

Los repositorios nuevos lo reciben automaticamente desde `repo-bootstrap`
([kkapsca-skills](https://github.com/KapsCa/kkapsca-skills)), que copia el bundle del pipeline.

<img width="100%" alt="Tablero de tokens KapsCa: roles de color con su contraste medido, escala tipografica, espacio, radios, elevacion, movimiento y especimenes de componentes, en dark y light" src="docs/design-tokens.svg" />

Ese tablero no se dibuja: lo genera `npm run tokens:build` desde `tokens/`. Si un valor cambia, cambia la imagen
en el mismo commit, y la CI falla si el versionado difiere de lo que produce el generador.

## Tokens

La fuente es **DTCG 2025.10** —el formato de design tokens que llegó a su primera versión estable en
octubre de 2025— y de ahí sale todo por generación: ningún artefacto se edita a mano. La CI corre el
contrato en cada push y falla si un rol pierde su contraste o si un archivo se desfasa.

| Artefacto | Para qué |
|---|---|
| `tokens/*.tokens.json` | la fuente: primitivas por modo, semánticos con alias, escalas |
| `docs/tokens.css` | custom properties (`:root`/dark y `[data-theme="light"]`) |
| `docs/design-tokens.svg` | tablero visual: swatches, contraste por par, tipografía, espacio, radios, elevación y motion |
| `dist/tokens/tokens.tailwind.css` | `@theme inline` para Tailwind v4 |
| `dist/tokens/tokens.ts` | roles y escalas tipadas |
| `dist/tokens/tokens.dart` | `ThemeData` + `ThemeExtension` para Flutter |
| `dist/tokens/Tokens.swift` | iOS y tvOS, con colores dinámicos |
| `dist/tokens/android/values*/tokens.xml` | Android, con `values-night` para dark |
| `dist/tokens/dtcg/tokens.{dark,light}.json` | DTCG para herramientas de diseño |
| `docs/tokens.oklch.json` | cada rol en OKLCH, para derivar acentos por proyecto |

```bash
npm run tokens:build   # regenera los artefactos
npm run tokens:check   # falla si el repo quedó desfasado
npm test               # contrato: alias, contraste AA, emisores y prosa
```

Consumo por plataforma, con web, mobile, TV y herramientas de diseño: [`docs/consume/`](docs/consume/).
Versionado y deprecación: [`docs/token-versioning.md`](docs/token-versioning.md).
La skill que aplica el kit a un proyecto nuevo es **Kkaps-DS** ([`skills/kkaps-ds/`](skills/kkaps-ds/)).

## Release

`release-please` calcula la version desde Conventional Commits. En cada release, el workflow `release-assets`
publica `kapsca-brand-dist.zip` con todo `dist/` adentro.

```bash
gh release download --repo KapsCa/kapsca-brand --pattern 'kapsca-brand-dist.zip'
```

`dist-integrity` verifica `manifest.sha256` en cada push y en cada pull request: si un asset cambia sin
actualizar el manifiesto, el check falla.

## Licencia

Marca y assets son propiedad de KapsCa. Las condiciones de uso estan en [LICENSE](LICENSE).
