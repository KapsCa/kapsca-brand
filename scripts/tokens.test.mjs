// Contrato del kit. Estas reglas fallan si el sistema se desvía de lo que promete.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

import { contrast, flatten, rgbToOklch, oklchToHex } from '../scripts/tokens/color.mjs';
import { loadTokens, resolveMode, TokenError } from '../scripts/tokens/dtcg.mjs';
import { buildTokens, CSS_VAR_NAMES } from '../scripts/tokens/build.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');

const read = (p) => readFileSync(join(ROOT, p), 'utf8');

// ---------------------------------------------------------------- color

test('contraste: los valores auditados se reproducen con tolerancia 0.05', () => {
  const pairs = [
    ['#ECE9F2', '#0D0E12', 16.08],
    ['#ECE9F2', '#160F26', 15.48],
    ['#A28FFF', '#0D0E12', 7.27],
    ['#8A7AFF', '#0D0E12', 5.79],
    ['#9490AE', '#0D0E12', 6.3],
    ['#9490AE', '#160F26', 6.07],
    ['#E5384F', '#0D0E12', 4.6],
    ['#E5384F', '#160F26', 4.43],
    ['#F3657A', '#160F26', 6.15],
    ['#7772AC', '#160F26', 4.23],
    ['#2D2650', '#0D0E12', 1.38],
    ['#4A35B0', '#FBFAFD', 8.32],
  ];
  for (const [a, b, expected] of pairs) {
    assert.ok(
      Math.abs(contrast(a, b) - expected) <= 0.05,
      `${a} sobre ${b}: esperado ${expected}, obtenido ${contrast(a, b).toFixed(2)}`,
    );
  }
});

test('color con alfa se compone sobre su respaldo antes de medir', () => {
  assert.equal(flatten('#FFFFFF80', '#000000').toLowerCase(), '#808080');
  const blocked = contrast('#ECE9F261', '#160F26');
  assert.ok(blocked > 1 && blocked < 15.48, 'el rol disabled no puede medirse como opaco');
});

test('OKLCH ida y vuelta conserva el color dentro de 1/255 por canal', () => {
  for (const hex of ['#A28FFF', '#0D0E12', '#E5384F', '#FBFAFD', '#1F7A5C']) {
    const back = oklchToHex(rgbToOklch(hex));
    const d = [1, 3, 5].map((i) =>
      Math.abs(parseInt(hex.slice(i, i + 2), 16) - parseInt(back.slice(i, i + 2), 16)),
    );
    assert.ok(Math.max(...d) <= 1, `${hex} volvió como ${back}`);
  }
});

// ---------------------------------------------------------------- DTCG

test('las primitivas resuelven por modo y los alias apuntan siempre hacia abajo', () => {
  const files = loadTokens(join(ROOT, 'tokens'));
  const dark = resolveMode(files, 'dark');
  const light = resolveMode(files, 'light');
  assert.equal(dark.get('color.surface.canvas').value, '#0D0E12');
  assert.equal(light.get('color.surface.canvas').value, '#FBFAFD');
  assert.equal(dark.get('color.brand.base').value, '#A28FFF');
  assert.equal(light.get('color.brand.base').value, '#4A35B0');
  assert.equal(dark.get('color.border.interactive').value, '#7772AC');
  assert.equal(light.get('color.border.interactive').value, '#6E699C');
});

test('un rol que no existe en un modo se omite en ese modo, no se inventa', () => {
  const files = loadTokens(join(ROOT, 'tokens'));
  const dark = resolveMode(files, 'dark');
  const light = resolveMode(files, 'light');
  assert.equal(dark.get('color.surface.sunken'), undefined);
  assert.equal(light.get('color.brand.deep'), undefined);
  assert.equal(dark.get('color.glass.surface').value, '#180F1F9E');
  assert.equal(light.get('color.glass.surface'), undefined);
});

test('un alias roto o circular falla con el nombre del token', () => {
  const cyclic = {
    modes: { dark: new Map(), light: new Map() },
    shared: new Map([['a.b', { path: 'a.b', type: 'color', value: '{a.b}' }]]),
  };
  assert.throws(
    () => resolveMode(cyclic, 'dark'),
    (err) => err instanceof TokenError && /a\.b/.test(err.message),
  );
});

test('el techo de contraste por rol se respeta: AA en texto, 3:1 en límites de control', () => {
  const files = loadTokens(join(ROOT, 'tokens'));
  for (const mode of ['dark', 'light']) {
    const t = resolveMode(files, mode);
    const rgb = (p) => t.get(p).value;
    const backings = ['color.surface.canvas', 'color.surface.panel', 'color.surface.raised']
      .filter((p) => t.get(p));
    for (const role of ['color.text.strong', 'color.text.muted', 'color.brand.base']) {
      for (const backing of backings) {
        const ratio = contrast(flatten(rgb(role), rgb(backing)), rgb(backing));
        assert.ok(ratio >= 4.5, `${mode}: ${role} sobre ${backing} = ${ratio.toFixed(2)} < 4.5`);
      }
    }
    for (const backing of backings) {
      const ratio = contrast(rgb('color.border.interactive'), rgb(backing));
      assert.ok(ratio >= 3, `${mode}: color.border.interactive sobre ${backing} = ${ratio.toFixed(2)} < 3`);
    }
  }
});

// ---------------------------------------------------------------- emisores

test('los artefactos versionados son exactamente lo que produce el generador', () => {
  const { files } = buildTokens({ root: ROOT, write: false });
  const offenders = [];
  for (const [rel, content] of files) {
    const abs = join(ROOT, rel);
    if (!existsSync(abs)) {
      offenders.push(`${rel} (falta)`);
      continue;
    }
    if (read(rel) !== content) offenders.push(`${rel} (desfasado)`);
  }
  assert.deepEqual(offenders, [], `regenerá con: npm run tokens:build\n${offenders.join('\n')}`);
});

test('CSS: el set de custom properties es el documentado, ni más ni menos', () => {
  const { files } = buildTokens({ root: ROOT, write: false });
  const css = files.get('docs/tokens.css');
  const emitted = [...new Set([...css.matchAll(/^\s+--([a-z0-9.-]+):/gm)].map((m) => m[1]))].sort();
  assert.deepEqual(emitted, [...CSS_VAR_NAMES].sort());
  assert.ok(emitted.includes('space-0.5'), 'el hairline conserva su nombre histórico --space-0.5');
});

test('cada rol de color aparece en todas las salidas de plataforma', () => {
  const { files, modes } = buildTokens({ root: ROOT, write: false });
  const roles = [...modes.dark.keys()].filter((p) => p.startsWith('color.') && !p.startsWith('color.raw.'));
  const dart = files.get('dist/tokens/tokens.dart');
  const swift = files.get('dist/tokens/Tokens.swift');
  const ts = files.get('dist/tokens/tokens.ts');
  const xml = files.get('dist/tokens/android/values/tokens.xml');
  const camel = (p) => p.replace(/^color\./, '').replace(/[.-](\w)/g, (_, c) => c.toUpperCase()).replace(/^(\w)/, (c) => c.toLowerCase());
  const missing = [];
  for (const role of roles) {
    if (!ts.includes(`${camel(role)}:`)) missing.push(`ts ${camel(role)}`);
    if (!dart.includes(`${camel(role)}`)) missing.push(`dart ${camel(role)}`);
    if (!swift.includes(`${camel(role)}`)) missing.push(`swift ${camel(role)}`);
  }
  assert.deepEqual(missing, []);
  assert.ok(xml.includes('<color name="'), 'Android necesita <color> en values/');
});

test('--check sale distinto de cero cuando hay drift', () => {
  const { changed } = buildTokens({ root: ROOT, write: false, forceStale: true });
  assert.ok(changed.length > 0, '--check debe reportar los archivos desfasados');
});

// ---------------------------------------------------------------- prosa

test('la prosa no cita colores que el kit ya no tiene', () => {
  const { palette } = buildTokens({ root: ROOT, write: false });
  const known = new Set(palette);
  const docs = [
    'README.md',
    'docs/design-system.md',
    'docs/brand-guide.md',
    'docs/token-versioning.md',
    'docs/consume/README.md',
    'docs/consume/web.md',
    'docs/consume/mobile.md',
    'docs/consume/tv.md',
    'docs/consume/design-tools.md',
    'docs/assets/sot-flow.svg',
    'docs/preview.html',
    'skills/kkaps-ds/SKILL.md',
    'skills/kkaps-ds/references/roles.md',
    'skills/kkaps-ds/references/checklist.md',
  ];
  const offenders = [];
  for (const doc of docs) {
    if (!existsSync(join(ROOT, doc))) continue;
    for (const hex of read(doc).match(/#[0-9A-Fa-f]{6,8}/g) ?? []) {
      if (!known.has(hex.toUpperCase())) {
        offenders.push(`${doc}: ${hex}`);
      }
    }
  }
  assert.deepEqual(offenders, [], `hex que no existen en los tokens:\n${offenders.join('\n')}`);
});

test('todo artefacto generado lleva el marcador de GENERATED', () => {
  const { files } = buildTokens({ root: ROOT, write: false });
  const missing = [...files.keys()].filter((rel) => !files.get(rel).includes('GENERATED by scripts/build-tokens.mjs'));
  assert.deepEqual(missing, [], `sin marcador: ${missing.join(', ')}`);
});
