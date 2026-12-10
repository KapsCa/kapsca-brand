# Roles de color — contrato de consumo

Los consumidores usan estos nombres de custom property (o su equivalente tipado en TS/Dart/Swift/Android).
La garantía es la que el generador calcula y la CI verifica (WCAG 2.x). Fuente viva de los valores medidos:
`docs/design-system.md` §2 y el tablero `docs/design-tokens.svg`.

## Tipos de garantía

- **Texto (≥4.5:1):** usable como texto de tamaño normal sobre las superficies del kit.
- **No texto (≥3:1):** rellenos, límites de control e iconos con significado.
- **Decorativo:** sin garantía; nunca delimita un control ni porta significado.
- **Superficie:** es el fondo; su garantía es que los roles de texto sobre ella cumplen AA.

## Tabla de roles

| Custom property | Rol | Garantía | Uso | Modo |
|---|---|---|---|---|
| `--color-canvas` | Fondo de app | Superficie | Todo lo que no es superficie | ambos |
| `--color-surface` | Panel / tarjeta | Superficie | Contenedores de primer nivel | ambos |
| `--color-surface-raised` | Superficie elevada | Superficie | Filas seleccionadas, popovers, código | ambos |
| `--color-surface-sunken` | Hueco | Superficie | Hueco dentro de un panel | **sólo light** |
| `--color-brand` | Marca | Texto ≥4.5:1 | Enlace, iconos activos, foco, botón primario | ambos |
| `--color-brand-strong` | Marca fuerte | Texto ≥4.5:1 | Hover del primario, énfasis secundario, `info` | ambos |
| `--color-brand-deep` | Marca profunda | Superficie | Rellenos y degradados; **nunca texto** | **sólo dark** |
| `--color-on-accent` | Tinta sobre acento | Texto ≥4.5:1 | Texto sobre un relleno de marca o de acento | ambos |
| `--color-accent` | Tensión | No texto ≥3:1 | Relleno destructivo, icono de error, borde de alerta; **nunca texto de error** | ambos |
| `--color-ink` | Texto principal | Texto ≥4.5:1 | Texto principal | ambos |
| `--color-ink-muted` | Texto secundario | Texto ≥4.5:1 | Labels, placeholders, metadatos | ambos |
| `--color-line` | Línea decorativa | Decorativo | Sólo separadores; **nunca el borde de un control** (no llega a 3:1) | ambos |
| `--color-line-strong` | Línea fuerte | No texto ≥3:1 sobre canvas y surface | Borde reforzado; verificar el par concreto (sobre `raised` baja de 3:1) | ambos |
| `--color-line-interactive` | Línea interactiva | No texto ≥3:1 | Borde de todo lo tocable: inputs, checkbox, radio, tarjeta clickeable | ambos |
| `--color-success` / `--color-success-text` | Éxito | No texto ≥3:1 / Texto ≥4.5:1 | Relleno e icono / texto de éxito | ambos |
| `--color-warning` / `--color-warning-text` | Advertencia | No texto ≥3:1 / Texto ≥4.5:1 | Relleno e icono / texto de advertencia | ambos |
| `--color-info` / `--color-info-text` | Info | No texto ≥3:1 / Texto ≥4.5:1 | Relleno e icono / texto informativo | ambos |
| `--color-danger` / `--color-danger-text` | Error | No texto ≥3:1 / Texto ≥4.5:1 | Relleno e icono / texto de error (el texto siempre en `danger-text`) | ambos |
| `--color-focus` | Foco | No texto ≥3:1 | Anillo de foco de 2 px con separación de 2 px | ambos |
| `--color-disabled` | Deshabilitado | Decorativo | Estado deshabilitado, siempre con motivo visible o tooltip | ambos |
| `--scrim` | Velo | Decorativo | Velo detrás de un diálogo | ambos |
| `--scene-sky-top` · `--scene-horizon-light` · `--scene-moon` | Escena | Decorativo | Fondo de escena; nunca texto ni límites de control | **sólo dark** |
| `--glass-surface` · `--glass-blur` | Vidrio | Decorativo | Superficie translúcida con blur, sólo sobre escena animada | **sólo dark** |
| `--glass-border` | Borde de vidrio | Decorativo | Borde del vidrio (= `--color-line`) | ambos |

## Reglas que salen de la tabla

1. **El valor de un rol cambia por modo.** Nunca cruces el valor de dark a light ni al revés: el violeta de dark sobre blanco no llega a 3:1. En light el rol `--color-brand` ya viene resuelto para texto.
2. **Texto de error es siempre `--color-danger-text`.** El relleno `--color-accent` no alcanza AA como texto sobre `surface`.
3. **Roles que sólo existen en un modo no se inventan en el otro:**
   - `--color-brand-deep` sólo dark (superficie, nunca texto).
   - `--color-surface-sunken` sólo light.
   - `--scene-*`, `--glass-surface` y `--glass-blur` sólo dark.
   - Relleno profundo en light → `--color-surface-raised`. Panel elevado en light → `--color-surface-raised` + `--shadow-e2`.

## Fuera de color

Escalas no color, idénticas en ambos modos: elevación `--shadow-e0..e3`, tipografía, espacio, radios,
breakpoints, motion y `--size-touch-target` (44 px). Detalle en `tokens/scales.tokens.json`.
