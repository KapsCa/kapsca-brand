# Versionado y deprecación de tokens

Los tokens son una API. Esta es la política que sigue el kit para no romper proyectos que ya lo consumen.

## Qué es "público"

Es contrato público todo lo que un proyecto puede consumir:

- El nombre de cada rol semántico (`color.brand.base`, `space.4`, `radius.lg`, `motion.duration.fast`).
- El nombre de cada custom property (`--color-brand`, `--space-4`, `--radius-lg`, `--duration-fast`).
- Las salidas de plataforma y sus nombres de campo (`KapsCaColors.brandBase`, `KapsCaColor.brandBase`, `kapsa_brand`).
- La garantía de contraste asociada a cada rol (texto ≥4.5:1, límite de control e icono con significado ≥3:1).
- Los valores semánticos: un cambio de hex que mantiene el rol y su garantía **no** es breaking.

No es contrato: las rutas `color.raw.*`, los grupos de `base-contrast-reminder`, y cualquier cosa bajo `$extensions`.

## SemVer

| Cambio | Bump | Ejemplo |
|---|---|---|
| Corrección de documentación, o un valor erróneo que no cambia el significado | patch | `danger-text` tenía un hex mal tipeado |
| Token nuevo, alias nuevo, o marcar uno deprecado manteniéndolo usable | minor | agregar `color.surface.overlay` |
| Renombrar o eliminar un token público, cambiar su tipo, su unidad o su rol semántico | major | mover `line-interactive` a `border.interactive` |

**Regla de oro**: si un proyecto tiene que tocar código, configuración o archivos de diseño para adoptar el release, es breaking.

## Deprecación

Un token no se borra: se deprime primero.

1. Se agrega el reemplazo y se mantiene el token viejo funcionando con el mismo valor.
2. El token viejo se marca con `$deprecated` y un mensaje que dice qué usar en su lugar:
   ```json
   "line-interactive": {
     "$type": "color",
     "$value": "{color.border.interactive}",
     "$deprecated": "Usá color.border.interactive. Se elimina en el próximo major."
   }
   ```
3. La ventana mínima son **dos releases minor**. La remoción ocurre sólo en un major.
4. Cada deprecación lleva su nota de migración en este archivo y en `CHANGELOG.md`.

## Migraciones registradas

### 2.0.0 — la fuente pasa a DTCG

- La fuente de verdad es `tokens/*.tokens.json` (DTCG 2025.10). `docs/tokens.css`, `docs/tokens.json` y todo `dist/tokens/**` son **generados**: no se editan a mano.
- `docs/tokens.extended.json` se retiró. Sus grupos viven ahora en `tokens/scales.tokens.json` (tipografía, espacio, radio, bordes, tamaño, layout, movimiento) y `tokens/semantic.tokens.json` (estados y bordes). Quien lo leyera por herramienta debe pasar a `dist/tokens/dtcg/tokens.dark.json` o `tokens.light.json`.
- Las custom properties conservan nombre y valor: `--color-ink`, `--space-0.5`, `--shadow-e1` y el resto siguen existiendo igual.
- **Corrección de valor en light**: `--color-surface-raised` resolvía `#1C1646` (el valor de dark heredado por
  el cascade) y ahora resuelve `#F2F0FA`, el equivalente claro que el README ya documentaba. Los `--tracking-*`
  se normalizan (`0` → `0em`, `-0.010em` → `-0.01em`): mismo valor computado.
- Se agregan roles que antes sólo estaban en la prosa: `--border-hairline`, `--border-strong`, `--size-touch-target`, `--breakpoint-*`, `--glass-border`.

### 1.0.0 — paleta índigo

El desplazamiento de la familia orchid a la índigo cambió hex de marca. Fue breaking declarado (`feat(tokens)!`); los contrastes se recalcularon y ninguno quedó por debajo de su umbral. Los roles no cambiaron de nombre, así que un proyecto que consumía roles y no hex no tuvo que tocar nada.

## Cómo se verifica

```bash
npm run tokens:check   # falla si los artefactos versionados no coinciden con la fuente
npm test               # falla si un rol no alcanza su umbral AA, si un alias se rompe o si la prosa cita un color que ya no existe
```

La CI corre los dos en cada push y en cada pull request. Un release que cambia tokens sin pasar esos dos comandos no existe.
