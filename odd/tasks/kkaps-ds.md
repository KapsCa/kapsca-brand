# Kkaps-DS — kit de marca consumible en cualquier plataforma

Hace verdad la promesa del repo (tokens generados y verificados) y convierte el kit en algo que cualquier
proyecto nuevo puede consumir: web, mobile, TV o cualquier runtime. Incluye la skill `Kkaps-DS`.

Hoy `docs/tokens.css` dice "GENERATED" pero no existe generador, y la prosa quedó desfasada de los tokens
(`README.md` y `brand-guide.md` citan la paleta orchid anterior). Este feature cierra esa brecha con una
fuente de verdad única, salidas para todas las plataformas y CI que falla por drift.

## Specs

**S1 — Formato estándar y salidas multi-plataforma.**
El origen es DTCG 2025.10 (W3C CG Final Report, 28-oct-2025: `$type`, `$value`, alias `{...}`, espacios de
color CSS Color 4 incluido OKLCH, `$deprecated`). Un generador emite desde ahí los artefactos de consumo.
Cita del usuario, literal:
> "al hacer la guía de consumo no dejes solo flutter que sea algo para usar en cualquier proyecto, un web un movil una app de TV todo lo que se nos ocurra"

Salidas exigidas: CSS custom properties, Tailwind v4 (`@theme inline`), TypeScript, Dart (`ThemeExtension`),
Swift (iOS/tvOS), Android XML (`values` / `values-night`), DTCG combinado para herramientas de diseño.

**S2 — La skill se llama `Kkaps-DS`.** Cita literal:
> "que la skill se llama Kkaps-DS"

**S3 — Es un kit de marca personal.** Cita literal:
> "mi desing system es para que los próximos proyectos que cree sean todos con mi marca personal, mis colores mis logos etc"

**S4 — Nada se edita a mano.** Todo artefacto generado lleva header de "GENERATED ... do not edit" y la CI
falla si el archivo versionado difiere de lo que produce el generador.

**S5 — Contraste medido por rol y verificado.** WCAG 2.2 (texto ≥4.5:1, límites de control e iconos con
significado ≥3:1). El generador calcula y el build falla si un rol no alcanza su objetivo. APCA no es
normativo (WCAG 3 sigue Working Draft), así que el contrato es WCAG 2.x y APCA queda opcional.

**S6 — Guía de consumo agnóstica de plataforma.** `docs/consume/` con el contrato de roles primero y luego
una guía por destino: web, mobile (Flutter, React Native, Android, iOS), TV, herramientas de diseño y
"cualquier runtime". El contrato de roles es lo que hace posible lo demás.

**S7 — Escala de color perceptual.** La paleta se expone en OKLCH con `H`/`C` de marca constantes y
escalera de `L`, para derivar acentos por proyecto sin romper el ritmo perceptual. Los valores auditados se
conservan: el sistema calcula y verifica, no reemplaza a ciegas.

**S8 — Tablero visual generado.** `docs/design-tokens.svg` con swatches, contrastes por par, escala
tipográfica, espaciado, radios, elevación y especímenes de componentes. Generado desde los mismos tokens.

**S9 — Contrato de preset por proyecto.** Zonas bloqueadas (roles semánticos, escalas, radios, motion,
contraste) y zonas libres (acento secundario, escena/arte, display opcional, densidad).

**S10 — Marca completada.** Escalera de 4 lockups con destinos y umbrales, clearspace en unidad derivada del
isotipo, tamaños mínimos en px y mm, ≥4 ejemplos de mal uso.

**S11 — Versionado y deprecación.** SemVer para tokens; `$deprecated` + reemplazo + ventana de 2 minors;
remoción sólo en major; nota de migración cuando el consumidor tiene que tocar algo.

## Tasks

- **T1** — Fuente DTCG en `tokens/` (primitivas por modo, semánticos con alias, escalas) + `package.json` sin dependencias. `S1 S7`
- **T2** — Librería de soporte: color (hex/OKLCH/contraste), carga y resolución de alias DTCG, flatten. `S1 S5 S7`
- **T3** — Generador y emisores: CSS, Tailwind, TS, Dart, Swift, Android XML, DTCG combinado, legado `docs/tokens.json` + `tokens.extended.json`. `S1 S4`
- **T4** — Tablero SVG generado. `S8`
- **T5** — Tests con `node:test`: alias, contraste, gate AA, emisores y modo `--check`. `S5 S4`
- **T6** — CI `tokens.yml` (regenera, testea y falla por drift), acciones por SHA completo. `S4 S5`
- **T7** — `docs/consume/`: contrato + web + mobile + TV + design tools + cualquier runtime. `S6 S3`
- **T8** — Skill `Kkaps-DS` (SKILL.md + referencias + checklist) conectada a `repo-bootstrap`. `S2 S3`
- **T9** — Docs: README, design-system (consumo, preset, vidrio, versionado), brand-guide (lockups, clearspace, tamaños, mal uso) y política de deprecación. `S9 S10 S11`

## Log

**L1** — «Quiero que revises el desing system que hay en el repo de Gentle Shell Desktop, y lo contrastes con el que tenemos nosotros mismos en nuestro repo. Mira su estructura y dime qué le falta al nuestro»

**L2** — «Primero que hagas una investigación profunda en internet sobre teoría del color, como crear una marca propia. Desing systems y como hacer uno profesional. Existensia de una skills para crear temas. Una vez que termines la investigación y la compares contra ambas dime qué cambios añadirias al nuestro y porque. Cuando termines eso avísame»

**L3** — «Recuerda que mi desing system es para que los próximos proyectos que cree sean todos con mi marca personal, mis colores mis logos etc»

**L4** — «Muy bien pero al hacer la guía de consumo no dejes solo flutter que sea algo para usar en cualquier proyecto, un web un movil una app de TV todo lo que se nos ocurra. Y que la skill se llama Kkaps-DS» → autoriza la implementación con S1 y S2.

**E1** — Evidencia: `README.md:91` afirma que `docs/tokens.css` se genera desde los dos JSON; no había generador (`scripts/` sólo `host-path-scan.cjs`) ni workflow que lo verificara.

**E2** — Evidencia: `README.md` (§Design system) y `docs/brand-guide.md` §3 citan la paleta orchid (`#CE97EB`, `#7A2E9E`, `#3A2445`, `#7C6B86`), ausente de `docs/tokens.css` desde `#13`.

**E3** — Evidencia: contraste medido en CI es imposible hoy; `docs/design-system.md` §12 propone un `node -e` manual.

**D1** — Decisión: la auditoría de hexes ganada (`tokens.json` + `tokens.extended.json`) migra a fuente DTCG en `tokens/`, y los archivos viejos pasan a ser salidas generadas para no romper consumidores.

**D2** — Decisión: la variante de modo se expone como archivos DTCG por modo (válidos por sí mismos) en vez de depender del Resolver, que todavía no está en todas las herramientas.

**D3** — Decisión: `name` de la skill en minúsculas (`kkaps-ds`) porque el estándar de Agent Skills exige minúsculas, números y guiones; el nombre visible es **Kkaps-DS**. (S2 conserva el nombre pedido como nombre de producto.)

**D4** — Decisión de entrega: PR encadenados, cuatro slices. Slice 1 = la máquina de tokens (`39aec8f`); el conteo de líneas lo dominan los artefactos generados (SVG y salidas de plataforma), el código autorado ronda las 1.200 líneas. Slice 2 = CI (`ba5c920`). Slice 3 = docs (`52cdaa9`). Slice 4 = guías de consumo y skill.

## Evidencia

| Task | Evidencia |
|---|---|
| T1 | `tokens/primitives.{dark,light}.tokens.json`, `tokens/semantic.tokens.json`, `tokens/scales.tokens.json`, `package.json` — `39aec8f` |
| T2 | `scripts/tokens/color.mjs`, `scripts/tokens/dtcg.mjs` — `39aec8f` |
| T3 | `scripts/tokens/emit.mjs`, `scripts/tokens/build.mjs`, `scripts/build-tokens.mjs` — `39aec8f` |
| T4 | `scripts/tokens/board.mjs` → `docs/design-tokens.svg` — `39aec8f` |
| T5 | `scripts/tokens.test.mjs`: 12/12 en verde con `npm test` — `39aec8f` |
| T6 | `.github/workflows/tokens.yml` — `ba5c920` |
| T7 | `docs/consume/{README,web,mobile,tv,design-tools}.md` — `5d45c60` |
| T8 | `skills/kkaps-ds/{SKILL,references/roles,references/checklist}.md` — `8d33237` |
| T9 | `README.md`, `docs/design-system.md`, `docs/brand-guide.md`, `docs/token-versioning.md` — `52cdaa9` |

**D5** — Revisión nativa: el candidato completo excedía `lens_context_budget_exceeded`, así que se evaluó por slices. El slice de fuente quedó en riesgo medio y sin revisión debida; el slice de CI fue **aprobado** por las lentes risk y reliability, con tres hallazgos no bloqueantes (fork PR ejecutando scripts, `git diff --exit-code` que no ve untracked, runner mutable). Se corrigió el segundo y se documentaron el primero y el tercero.

**D6** — Verificación independiente (`flutter analyze` incluido) encontró diez defectos: dos APIs inventadas en `mobile.md`, un ratio mal rotulado, un asset inexistente en el brand-guide, el retiro no compensado de `tokens.extended.json`, el tablero sin especímenes ni matriz por par, headers faltantes, hexes orchid en `sot-flow.svg`, la afirmación del gate más amplia que el gate, y `duration-fast` ofrecido como utilidad de Tailwind. Todos corregidos en el commit de cierre.
