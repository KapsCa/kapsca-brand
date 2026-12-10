# Web

El artefacto es `docs/tokens.css`: custom properties con dos bloques, `:root` (dark, el defecto) y
`[data-theme="light"]`. No necesitás build, ni JS, ni un framework.

## Enlazarlo

```html
<link rel="stylesheet" href="/tokens.css">
<html data-theme="dark">   <!-- o "light" por decisión explícita -->
```

```css
.card {
  background: var(--color-surface);
  border: 1px solid var(--color-line);      /* decorativo: sirve para separar, no para un control */
  border-radius: var(--radius-lg);
  padding: var(--space-4);
  color: var(--color-ink);
  box-shadow: var(--shadow-e1);
}

.card__meta { color: var(--color-ink-muted); font-size: var(--text-caption); }

.field {
  background: var(--color-surface);
  border: 1px solid var(--color-line-interactive);  /* borde de todo lo que se puede tocar */
  border-radius: var(--radius-md);
  padding: var(--space-3) var(--space-4);
  color: var(--color-ink);
}

.field:focus-visible {
  outline: 2px solid var(--color-focus);
  outline-offset: 2px;
}

@media (prefers-reduced-motion: reduce) {
  * { animation-duration: var(--duration-instant) !important; transition-duration: var(--duration-instant) !important; }
}
```

## Tailwind v4

Importá el CSS del kit **antes** del archivo de Tailwind, y mapeá el tema con `@theme inline` para no
duplicar valores (`dist/tokens/tokens.tailwind.css` ya lo trae generado):

```css
@import "tailwindcss";
@import "./tokens.css";          /* las custom properties */
@import "./tokens.tailwind.css"; /* @theme inline: --color-*, --font-*, --text-*, --radius-*, … */
```

Con eso quedan disponibles `bg-canvas`, `bg-surface`, `text-ink`, `text-ink-muted`, `border-line-interactive`,
`rounded-lg`, `shadow-e2`, `text-body`, `font-display`, `ease-standard`,
`breakpoint-tv:*`. Las duraciones y el resto de variables que Tailwind no tiene como namespace se usan
directo: `transition-duration: var(--duration-fast)`. El cambio de modo sigue saliendo de `data-theme`, no de
Tailwind.

```jsx
export function Button({ children }) {
  return (
    <button className="bg-brand text-on-accent rounded-md px-4 py-3 text-body font-medium
                       hover:bg-brand-strong focus-visible:outline focus-visible:outline-2
                       focus-visible:outline-offset-2 focus-visible:outline-focus">
      {children}
    </button>
  );
}
```

## Reglas que no se rompen

1. **Nada de `prefers-color-scheme` para el tema.** La decisión se persiste (localStorage, cookie, ajuste del
   usuario) y se aplica como `data-theme`. `prefers-reduced-motion` sí se respeta: es otra cosa.
2. **`--color-line` no es borde de control.** 1.38:1 en dark: es separador. Para inputs, checkbox, radio y
   tarjetas clickeables va `--color-line-interactive`.
3. **El error como texto es `--color-danger-text`.** `--color-accent` es relleno e icono: como texto sobre
   `surface` no llega a AA.
4. **Foco siempre visible.** Anillo de 2 px en `--color-focus` con `outline-offset: 2px`. Nunca
   `outline: none` sin reemplazo.
5. **Sólo se animan `opacity` y `transform`.** Nada de `width`, `height`, `top` ni `left`.
6. **Vidrio sólo en dark y sólo sobre escena.** `--glass-surface` no existe en light: usá `--color-surface-raised`
   con `--shadow-e2`.

## Modo claro

```js
const apply = (mode) => document.documentElement.setAttribute('data-theme', mode);
```

Light no es "dark invertido": `--color-brand` cambia de valor para poder ser texto (en light el violeta de
dark no llega a 3:1 sobre blanco). Nunca cruces valores entre modos a mano.
