---
name: kkaps-ds
description: "Trigger: proyecto nuevo, aplicar la marca KapsCa, armar un tema, tokens, design system, roles de color, contraste AA. Aplica el kit de marca Kkaps-DS a cualquier plataforma: intake, artefactos por destino, verificación y contrato de preset."
license: "Ver LICENSE del repo (marca propietaria de KapsCa)"
metadata:
  author: "KapsCa"
  version: "1.0"
---

# Kkaps-DS

> **Input:** proyecto nuevo o existente que debe verse con la marca personal KapsCa.
> **Output:** el proyecto consumiendo los roles del kit, con la verificación en verde.

Nombre visible **Kkaps-DS** (el `name` es `kkaps-ds`: minúsculas y guiones por el estándar de Agent Skills).

La fuente de verdad es `tokens/*.tokens.json` (DTCG 2025.10) en este repo (`kapsca-brand`). `npm run tokens:build` genera todos los artefactos; ningún archivo generado se edita a mano: llevan header `GENERATED ... Do not edit by hand` y la CI falla si el versionado difiere de lo que produce el generador.

## Activation Contract

Carga cuando:

- se arranca un proyecto nuevo (web, mobile, TV u otro runtime) y se pide la marca
- se pide aplicar la marca KapsCa, armar o cambiar un tema
- se pregunta por tokens, roles de color, contraste o el design system

No cargues para trabajo ajeno a la marca (lógica de negocio, features sin UI).

## Hard Rules

1. **Roles, nunca primitivas.** Se consumen los roles semánticos; las rutas `color.raw.*` no se usan directo.
2. **Nunca hardcodear un hex.** Si falta un valor, se propone token nuevo (sección "Valor que falta").
3. **Prohibido citar en prosa hexes que no estén en `docs/tokens.css`**: hay un test que lo verifica.
4. **Tema por `data-theme` explícito.** Dark es el modo por defecto; jamás `prefers-color-scheme`.
5. **Contrato WCAG 2.x:** texto ≥4.5:1, límites de control e iconos con significado ≥3:1. El generador calcula y el build falla si un rol no alcanza.
6. **Verificación obligatoria:** `npm run tokens:check` en este repo tras cualquier cambio en `tokens/`, más el checklist de pantalla (`references/checklist.md`).

## Intake mínimo

Tres respuestas. Si el usuario no contesta, aplicar defaults y decirlo.

| Pregunta | Opciones (default en negrita) |
|---|---|
| Tipo de proyecto | **web** · mobile · TV · otro |
| Modo por defecto | **dark** (claro es decisión, no default) |
| ¿Acento secundario propio? | **no** (queda el del kit) · sí, describirlo |

## Execution Steps

1. **Intake** (tabla de arriba).
2. **Aplicar el kit**: copiar los artefactos correctos según destino (tabla siguiente). Todo consumo apunta a roles.
3. **Verificar**: `npm run tokens:check` en este repo; en el proyecto, `references/checklist.md` pantalla por pantalla.
4. **Contrato de preset**: respetar zonas BLOQUEADAS y decidir las LIBRES.
5. En proyecto nuevo, correr la skill **repo-bootstrap** primero (andamiaje de repo, CI y seguridad); Kkaps-DS va encima como capa de marca.

### Artefactos por destino

| Destino | Artefacto de este repo | Cómo se consume |
|---|---|---|
| Web (CSS) | `docs/tokens.css` | custom properties; tema por `data-theme` |
| Tailwind v4 | `dist/tokens/tokens.tailwind.css` | `@theme inline`; importar después de `docs/tokens.css` |
| TypeScript | `dist/tokens/tokens.ts` | temas tipados por modo |
| Flutter / Dart | `dist/tokens/tokens.dart` | `ThemeExtension` por modo |
| iOS / tvOS | `dist/tokens/Tokens.swift` | extensiones por modo |
| Android | `dist/tokens/android/values/tokens.xml` + `values-night/tokens.xml` | recursos por modo |
| Herramientas de diseño | `dist/tokens/dtcg/tokens.dark.json` + `tokens.light.json` | DTCG por modo |

Guía de consumo por plataforma, con el contrato de roles primero: `docs/consume/README.md`.

## Contrato de preset

El kit es la marca; el proyecto personaliza dentro de límites.

**Zonas BLOQUEADAS** (no se cambian ni se extienden en el proyecto):

- Roles semánticos y sus garantías de contraste (AA).
- Escalas: tipografía, espacio, radios y bordes.
- Motion: techo 400 ms, sólo `opacity` y `transform`, curvas del kit.
- La regla de no inventar hex.

**Zonas LIBRES** (se deciden por proyecto, derivando del kit, nunca reemplazándolo):

- **Acento secundario:** derivar en OKLCH con H y C de marca constantes y escalera de L. Entra como token, no como hex suelto.
- **Escena / arte de fondo:** propio del proyecto, siempre detrás del contenido y bajando de intensidad en el centro.
- **Tipografía display:** opcional; si se usa la serif del kit, nunca por debajo de 21 px y sin bold sintético.
- **Densidad:** compacta o cómoda, siempre dentro de la escala de espacio.

## Valor que falta

Cuando el proyecto necesita un valor que el kit no tiene:

1. Proponé un token nuevo en `tokens/` (primitiva del modo, o semántico con alias; nombre y ruta coherentes con las existentes).
2. Regenerá y verificá: `npm run tokens:build` · `npm run tokens:check` · `npm test`.
3. Documentá el uso; el token entra al próximo release según `docs/token-versioning.md`.

Jamás lo escribas a mano en un componente, plantilla o artefacto generado.

## Decision Gates

| Escenario | Acción |
|---|---|
| Proyecto nuevo desde cero | repo-bootstrap primero, luego este kit |
| Duda sobre un rol o su garantía | `references/roles.md` |
| Pantalla nueva a construir | `references/checklist.md` |
| Se pide romper una zona BLOQUEADA | explicar el contrato y ofrecer la vía LIBRE equivalente |
| El valor no existe en el kit | "Valor que falta"; nunca hardcodeo |

## Output Contract

- Artefactos correctos aplicados por destino, consumiendo roles.
- `npm run tokens:check` en verde en este repo.
- Checklist de pantalla pasada, ítem por ítem (`references/checklist.md`).
- Si se propuso un token nuevo: propuesta, artefactos regenerados y verificación.

## References

- `references/roles.md` — tabla de roles con garantía de contraste, uso y modos.
- `references/checklist.md` — checklist verificable de pantalla nueva.
- `docs/design-system.md` — cómo se construye una interfaz (principios, color, tipografía, espacio, radio, elevación, motion, componentes).
- `docs/consume/README.md` — contrato de roles y guía de consumo por plataforma.
- `docs/token-versioning.md` — SemVer, deprecación y migraciones.
- `docs/design-tokens.svg` — tablero visual generado desde los tokens.
- `docs/brand-guide.md` — logo, lockups y mal uso de marca.
