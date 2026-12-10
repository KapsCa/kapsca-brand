# Brand guide — KapsCa (v2)

Reglas de aplicabilidad del kit. Medidas sobre los tokens de `tokens.json` (contraste WCAG y ΔE), no criterios de gusto.

## 1. Dónde vive cada versión

| Contexto | Asset | Motivo |
|---|---|---|
| README en GitHub (dark) | `kapsca-logo-principal-transparente.png` | SIN fondo horneado: el tile `#0D0E12` del PNG dark resalta feo contra el canvas de GitHub |
| README en GitHub (light) | `kapsca-logo-monocromo-negro.svg` | tinta única `#0D0E12`, escalable |
| Favicon web | `favicon.ico` + `<link rel="icon" type="image/svg+xml" href="kapsca-isotipo.svg">` | multi-size + vector moderno |
| Banner de repo | `kapsca-github-repo-banner-1280x640.png` | resolución exacta del preview de GitHub |
| Banner de perfil | `kapsca-profile-banner-1500x500.png` | resolución exacta del profile |
| Avatar / app icon | isotipo (`favicon-512x512.png`, `kapsca-isotipo-dark-avatar.png`) | íconos circulares de UI |
| Print / grande | SVGs | escala infinita |

*Nota vector: los SVG son un trazado fiel en geometría con degradados aproximados (coreΔ medio ~11 RGB). Para reproducir el degradado exacto del generador, usar los PNG.*

## 2. Escalera de lockups, espacio y tamaño

El kit no tiene un logo: tiene una escalera de cuatro versiones, y cada una tiene un destino real. Elegir la
versión por espacio disponible es la regla; escalar una sola versión hasta que el wordmark no se lea es el error.

| Tiers | Asset | Destino | Uso |
|---|---|---|---|
| 1. Lockup completo | `kapsca-logo-principal-transparente.png` (raster) y `kapsca-logo-principal.svg` (vector) | README, portadas, presentaciones, banner | cuando hay lugar para el conjunto marca + wordmark |
| 2. Marca principal | los mismos vectores en ancho reducido | headers de app, cabeceras angostas | cuando el lockup completo no entra con aire |
| 3. Isotipo solo | `kapsca-isotipo-transparente.png` (raster) y `kapsca-isotipo.svg` (vector) | avatares, iconos de app, redes | cuando no hay lugar para texto |
| 4. Micro | `favicon.ico` | pestaña, tile de 16-64 px | tiene set propio por tamaño: no se escala el isotipo |

**Unidad de espacio.** La unidad es el **ancho del isotipo** (`U`). El área de respeto es `0.25 U` en cada
lado, y en las versiones con wordmark también `0.25 U` por arriba y por abajo. Nada entra en ese rectángulo:
ni texto, ni bordes de tarjeta, ni el borde del tile.

**Tamaños mínimos** — por debajo, la marca se rompe o se lee sucia:

| Versión | Pantalla | Impresión |
|---|---|---|
| Lockup completo | 200 px de ancho | 40 mm |
| Marca principal | 120 px de ancho | 24 mm |
| Isotipo | 32 px | 8 mm |
| Micro | `favicon.ico` multi-tamaño | — |

**Test de aprobación antes de publicar**: probá la versión elegida en el header del README, en un avatar
circular, en un favicon de 16 px y en dark mode. Si falla en alguno de los cuatro, cambiala.

- NO rotar, NO recolorear, NO agregar sombras o contornos propios.
- La tinta monocroma válida es una sola: `#ECE9F2` (dark) o `#0D0E12` (light). El logo no se tinta de otros colores.
- La variante para dark mode es un dibujo deliberado (`-transparente` o el monocromo blanco), no un filtro CSS que invierte los colores.

## 3. Reglas de color (ambas prohibiciones han sido medidas)

1. `#A28FFF` (brand) sobre blanco = **2.66:1**. En modo claro, el violeta de marca NO sirve como texto: usar `#4A35B0` (8.65:1 sobre blanco, 8.32:1 sobre el canvas claro).
2. `#E5384F` (accent) sobre `#A28FFF` = **1.58:1**. NO poner rojo sobre violeta claro: se lee como mancha, no como acento.
3. Dark por defecto; light solo vía `data-theme` explícito, nunca `prefers-color-scheme` (una app dark-only cambió su paleta con el SO).

## 4. Consumo vendido

Cada repo lleva `assets/brand/` con:

- `banner.png` — banner de repo (1280×640)
- `kapsca-512.png` — isotipo transparente 512
- `kapsca-mono-white.svg` — monocromo blanco vector
- `kapsca-favicon.ico` — favicon multi-size

Ese set pesa ~370 KB y NO depende de este repo (copia). Los archivos completos/regenerados provienen del release del SOT.

## 5. Pipeline para repos nuevos

`repo-bootstrap` (installer `install-repo-standards.sh`, paso brand) copia el set desde la copia vendida en `dev-skills/repo-bootstrap/assets/kapsca-brand/`, el cual se actualiza desde el release del SOT.

> **Regla de fondo horneado**: el PNG `-dark` (fondo `#0D0E12` horneado) sólo para contextos que ya son de ese color (avatares, social preview, fondos propios). En READMEs de GitHub usar SIEMPRE el `-transparente` (dark) o el monocromo SVG (light).

## 6. Mal uso: cuatro que pasan de verdad

Cada uno está acá porque alguien lo intentó. La versión correcta va al lado.

| No | Por qué rompe | En su lugar |
|---|---|---|
| Rotar el isotipo 45° "para que sea más dinámico" | La marca deja de ser reconocible y el área de respeto se sale del rectángulo | Se rota el contexto, no el logo: cambiá de tier de la escalera |
| Recolorear el logo con el acento del proyecto | El logo no es tinta de sistema: su tinta válida es una sola (`#ECE9F2` / `#0D0E12`) | Monocromo blanco o negro, o el lockup transparente |
| Estirar el lockup para llenar un header angosto | Cambia la proporción del wordmark y se lee como error de tipeo | Bajá al tier 2 (marca principal) o al isotipo |
| Poner el logo sobre una foto o un gradiente cargado | Baja el contraste del mark y deja de leerse a tamaño chico | Fondo plano, o tile propio con el fondo horneado que corresponde |
| Meter el logo dentro de una tarjeta con borde | El borde se lee como parte del diseño de la marca | `0.25 U` de aire: el rectángulo de respeto queda libre |
