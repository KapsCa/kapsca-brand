# Checklist de pantalla nueva

Cada ítem es verificable. Un ítem sin verificar es un ítem que falla.

## Verificación

- [ ] **Foco visible con teclado.** Recorrer toda la pantalla con Tab: cada control muestra el anillo de 2 px en `--color-focus` con `outline-offset: 2px`. Nunca `outline: none` sin reemplazo.
- [ ] **Área de toque 44 px.** Todo lo tocable mide ≥ `--size-touch-target` (44×44) en táctil y en control remoto (TV incluido).
- [ ] **Ningún estado comunicado sólo por color.** Éxito, advertencia, error y deshabilitado llevan texto o icono además del color. El error dice qué pasó **y** qué hacer.
- [ ] **Texto ≥4.5:1.** Principal en `--color-ink`, secundario en `--color-ink-muted`; texto de error en `--color-danger-text` (nunca `--color-accent` como texto).
- [ ] **Límites de control ≥3:1.** Borde de inputs, checkbox, radio y tarjetas clickeables en `--color-line-interactive`; nunca `--color-line` (decorativa, no llega a 3:1).
- [ ] **Serif nunca por debajo de 21 px.** La familia display (serif) sólo en titulares desde `h2` (21 px); cuerpo e interfaz en sans; sin bold sintético.
- [ ] **Motion ≤400 ms y sólo `opacity`/`transform`.** Respuestas de interfaz usan `--duration-instant` a `--duration-slow`; `--duration-ambient` (900 ms) sólo fondos. Con `prefers-reduced-motion: reduce`: todo a `--duration-instant` y escena inmóvil.
- [ ] **Tema por `data-theme` explícito.** La raíz declara `data-theme="dark"` o `data-theme="light"`; nunca `prefers-color-scheme`.
- [ ] **Vidrio nunca sobre texto largo.** `--glass-surface` + `--glass-blur` sólo sobre escena animada y detrás de contenido breve.

## Cierre

- [ ] `npm run tokens:check` en verde en `kapsca-brand` (si se tocaron `tokens/`).
- [ ] `docs/design-tokens.svg` regenerado y sin diferencias inesperadas (si cambiaron tokens).
- [ ] `npm test` en verde (incluye el test de prosa: no se citaron hexes inexistentes).
