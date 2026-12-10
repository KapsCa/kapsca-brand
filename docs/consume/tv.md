# TV y 10-foot UI

La TV no es un celular grande ni un desktop con control remoto: cambia la distancia, cambia el input y cambia
qué se puede leer. Aplica a TV web (navegador de smart TV), Android TV, tvOS y consolas o HTPC.

## Las tres diferencias que mandan

| Desktop | TV |
|---|---|
| Se lee a 60 cm | Se lee a 2–3 m: el texto necesita ~2× el tamaño y ~2× el contraste percibido |
| Mouse: hover y click preciso | D-pad: foco direccional, sin hover, sin drag, sin gestos |
| El ojo barre la pantalla | El ojo está fijo: una sola jerarquía por pantalla, poco texto |

## Escala tipográfica

El piso del kit para cuerpo de texto en desktop es `--text-body` (13 px). **En TV no alcanza.** Reglas:

- Cuerpo de texto a distancia: `--text-h2` (21 px) como mínimo, `--text-h1` (28 px) para el texto principal.
- Títulos de pantalla: `--text-display` (36 px) o `--text-display-xl` (48 px).
- `--text-caption`, `--text-eyebrow` y `--text-code` no se usan como texto de lectura en TV: sólo como metadata
  corta junto a un ícono, y con contraste de texto (4.5:1), no de no-texto.
- La serif del kit (display) sigue con la regla de siempre: nunca por debajo de 21 px.

El breakpoint `--breakpoint-tv` (1920 px) existe para esto: por encima, subí un paso la escala y bajá la
densidad (menos filas por pantalla, `--space-6` y `--space-8` donde en desktop va `--space-4`).

## Foco: el protagonista

En TV, el estado de foco **es** la interacción.

- Anillo en `--color-focus` de 4 px con `outline-offset: 3px`. El 2 px + 2 px del kit es el mínimo de
  escritorio; a 3 m no se ve.
- Un solo elemento con foco a la vez, siempre visible, con orden de D-pad predecible (izquierda→derecha,
  arriba→abajo) que coincida con el orden visual.
- Nunca `:hover` como único estado: en TV no existe. Todo lo que en desktop se revela con hover tiene que ser
  visible por defecto o accesible por foco.
- Área de toque/objetivo: `--size-touch-target` (44 px) es el piso absoluto; en TV apuntá a 48–56 px de alto
  por fila enfocable para que el foco no salte entre items demasiado juntos.

## Contraste sobre video

- Nada de texto directo sobre video: capa `--scrim` (el velo del kit) o una superficie opaca (`--color-surface`,
  `--color-surface-raised`) detrás del texto.
- **El vidrio no va en TV.** `--glass-surface` no existe en light y, sobre video en movimiento, ni siquiera en
  dark sostiene AA. Si el diseño pide vidrio, es una superficie opaca con `--shadow-e2` encima del video.
- Los roles de estado se leen a distancia: `--color-danger-text` y no `--color-accent` para texto de error.

## Safe area y overscan

Las TV recortan bordes. Dejá **5 % de margen** en los cuatro lados (o el `safe-area-inset` que exponga la
plataforma) para todo lo que porte información: títulos, acciones, foco. Un anillo de foco pegado al borde se
pierde en el recorte.

## Movimiento

- Transiciones de foco y de pantalla: `--duration-fast` a `--duration-base`. Nada de `--duration-ambient` en
  interfaz: en una pantalla grande y a distancia, el movimiento lento marea.
- Sólo `opacity` y `transform`, igual que en el resto del kit.
- Respetá la reducción de movimiento de la plataforma: en TV mucha gente la tiene activada.

## Qué no hacer

1. Texto de 13 px "porque en el mockup se veía bien".
2. Hover como único camino a una acción.
3. Vidrio o transparencias sobre video.
4. Grillas densas de 5–6 columnas con metadata en `caption`.
5. Foco que se mueve con animación larga o que se pierde fuera de la pantalla.
6. Scroll horizontal con D-pad sin indicador de posición.

## Checklist extra para TV

Además de la [checklist general](../../skills/kkaps-ds/references/checklist.md):

- [ ] Cuerpo de texto ≥ `--text-h2` (21 px) y títulos ≥ `--text-display` (36 px).
- [ ] Anillo de foco de 4 px, visible a 3 m, con orden de D-pad probado de punta a punta.
- [ ] 5 % de margen seguro en los cuatro lados.
- [ ] Texto sobre video con `--scrim` o superficie opaca; cero vidrio.
- [ ] Ninguna acción depende de hover, drag o gesto.
