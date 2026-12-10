# Herramientas de diseño

Los artefactos DTCG existen para que el kit entre en Figma, Penpot, Tokens Studio o Terrazzo sin traducción
manual. Son **salidas**: la fuente de verdad sigue siendo `tokens/*.tokens.json` en este repo.

## Qué hay

| Archivo | Contenido |
|---|---|
| `dist/tokens/dtcg/tokens.dark.json` | todos los roles y escalas resueltos para dark, en DTCG 2025.10 |
| `dist/tokens/dtcg/tokens.light.json` | lo mismo para light |
| `docs/tokens.oklch.json` | cada rol de color con hex y OKLCH (`l`, `c`, `h`) |

Un archivo por modo, y cada uno es DTCG válido por sí mismo: no hace falta el módulo Resolver (que todavía no
está en todas las herramientas). El modo se elige importando el archivo que corresponde.

Cada token trae `$type`, `$value` y `$description`. Los alias (`{color.raw.canvas}`) ya vienen resueltos en la
salida: lo que importás son valores finales, no una cadena de referencias.

## Importar

- **Tokens Studio (Figma)**: importá el JSON del modo. Los tipos `color`, `dimension`, `typography`, `shadow`,
  `duration` y `cubicBezier` se mapean directo; los grupos se convierten en sets.
- **Penpot**: acepta DTCG nativo; importá el archivo del modo y verificá que los `$type` no se hayan perdido.
- **Figma Variables**: los colores entran como variables de color; las escalas (`$type: dimension`) como
  variables numéricas. `typography` y `shadow` son composites: en Figma Variables van como estilos, no como
  variables.
- **Terrazzo**: es DTCG-nativo, así que lo puede leer como fuente y emitir código. Si lo usás, apuntalo a una
  copia del archivo generado y no a `tokens/` (la fuente la resolvemos nosotros).
- **Supernova / zeroheight / Knapsack**: soportan DTCG; importá el modo y revisá que los roles lleguen con su
  descripción, que es la que documenta el uso.

## La regla del ida y vuelta

**No se edita el diseño y se exporta.** El flujo es unidireccional:

```text
tokens/*.tokens.json  →  npm run tokens:build  →  dist/tokens/dtcg/*.json  →  herramienta de diseño
```

Si un valor falta o está mal, se corrige en `tokens/` y se regenera; el cambio entra a la herramienta en el
próximo build. Un hex tipeado a mano en Figma es un valor que el kit ya no conoce: la CI no lo verifica y el
próximo proyecto no lo hereda.

## Derivar variantes por proyecto

Para el acento propio de un proyecto, `docs/tokens.oklch.json` trae `l`, `c` y `h` de cada rol. La regla del
kit: mantener `h` y `c` de la marca y mover la escalera de `l`; después verificar contraste con la tabla de
`docs/design-system.md` §12 antes de incorporarlo. Lo que salga de ahí entra como token nuevo en `tokens/`
(ver [`token-versioning.md`](../token-versioning.md)), no como hex suelto en la herramienta.
