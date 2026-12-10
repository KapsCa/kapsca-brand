# Mobile

Misma tabla de roles que web, empaquetada para cada runtime. Si tu app es de TV, mirá también [`tv.md`](tv.md):
las reglas de distancia y foco cambian.

## Flutter

Artefacto: `dist/tokens/tokens.dart`.

```dart
import 'tokens.dart';

MaterialApp(
  theme: KapsCaTheme.light(),
  darkTheme: KapsCaTheme.dark(),
  themeMode: themeMode, // decisión guardada por la app, default: ThemeMode.dark
);
```

Acceso a los roles y a las escalas desde cualquier widget:

```dart
final colors = Theme.of(context).extension<KapsCaColors>()!;
final space = Theme.of(context).extension<KapsCaSpace>()!;
final radii = Theme.of(context).extension<KapsCaRadii>()!;
final motion = Theme.of(context).extension<KapsCaMotion>()!;

Container(
  padding: EdgeInsets.all(space.space4),
  decoration: BoxDecoration(
    color: colors.surfacePanel,
    borderRadius: BorderRadius.circular(radii.radiusLg),
  ),
  child: Text('Hola', style: KapsCaText.typographyBody),
);
```

- `KapsCaColors.dark` y `.light` son constantes listas. **Los roles que sólo existen en un modo son
  anulables** (`brandDeep` sólo dark, `surfaceSunken` sólo light): no los inventes en el otro modo, usá el rol
  que sí existe.
- `KapsCaText` trae los `TextStyle` del kit; el `ThemeData` ya cablea `displayLarge`…`bodySmall`.
- Área de toque mínima: `44` lógicos. En Flutter, `MaterialTapTargetSize.padded` y un `constraints` de
  `BoxConstraints(minWidth: 44, minHeight: 44)` resuelven el caso.
- El modo lo decide la app (ajuste persistido, default dark). No sigas `MediaQuery.platformBrightness` en
  silencio: es el equivalente móvil de `prefers-color-scheme`.

## React Native

Artefacto: `dist/tokens/tokens.ts`. Trae `themes.dark.color` y `themes.light.color` tipados, más `scales`.

```ts
import { themes, scales } from './tokens';

const palette = themes[mode].color; // 'dark' | 'light'
export const useTheme = () => ({
  color: palette,
  space: scales.space,
  radius: scales.radius,
  text: scales.typography,
});

<View style={{ backgroundColor: t.color.surfacePanel, padding: Number.parseFloat(t.space['4']) }} />
```

- `StyleSheet.create` una sola vez por modo, no en cada render.
- 44 puntos de área de toque: `minHeight: 44, minWidth: 44` en `Pressable`.
- Anillo de foco: en móvil táctil no hay hover, pero sí foco con teclado externo; usá
  `focus` de `--color-focus` equivalente (`t.color.stateFocus`) con borde de 2 px y offset interno.

## Android nativo

Artefactos: `dist/tokens/android/values/tokens.xml` (light) y `values-night/tokens.xml` (dark). Android ya
resuelve el modo por `values-night`; el nombre del recurso es estable: `kapsa_canvas`, `kapsa_surface`,
`kapsa_surface_raised`, `kapsa_ink`, `kapsa_line_interactive`, `kapsa_space_4`…

```xml
<TextView
    android:textColor="@color/kapsa_ink"
    android:background="@color/kapsa_surface"
    android:padding="@dimen/kapsa_space_4" />
```

- Los colores van en `#AARRGGBB` (los alfa del kit ya vienen convertidos).
- Para tvOS/Android TV usá los mismos recursos con las reglas de `tv.md` (foco y tamaños).

## iOS

Artefacto: `dist/tokens/Tokens.swift`.

```swift
import UIKit

label.textColor = KapsCaColor.textStrong
label.font = .systemFont(ofSize: 13) // escala tipográfica en docs/tokens.css (--text-*) y docs/tokens.json
view.backgroundColor = KapsCaColor.surfacePanel
view.layer.cornerRadius = KapsCaRadius.radiusLg
```

- `KapsCaColor.*` son `UIColor` dinámicos: resuelven light/dark según el trait collection. Un rol que sólo
  existe en un modo está marcado en el comentario y devuelve un único color.
- Si la app decide el tema, forzá `overrideUserInterfaceStyle` en la ventana; si no, respetá el sistema y
  ofrecé dark como default.
- Safe area y área de toque de 44 pt son de UIKit: no las recalcules.

## Lo que no cambia entre plataformas

Roles, garantías (texto 4.5:1, no-texto 3:1), modo dark por defecto, y la regla de no inventar un valor: si
falta, se agrega un token en `tokens/` y se regenera.
