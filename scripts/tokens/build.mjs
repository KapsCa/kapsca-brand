// Orquestador del kit: lee la fuente DTCG, verifica el contrato y escribe todos los artefactos.

import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

import { contrast, flatten } from './color.mjs';
import { loadTokens, paletteOf, resolveMode } from './dtcg.mjs';
import { boardSvg } from './board.mjs';
import {
  colorEntries,
  emitAndroidXml,
  emitCss,
  emitDart,
  emitDtcg,
  emitLegacyExtended,
  emitLegacyTokens,
  emitOklch,
  emitSwift,
  emitTailwind,
  emitTs,
} from './emit.mjs';

/**
 * Contrato público del CSS: estos nombres, ni más ni menos.
 * Si agregás un token expuesto, agregalo acá; el test compara en las dos direcciones.
 */
export const CSS_VAR_NAMES = [
  ...['disabled', 'focus', 'ink', 'ink-muted', 'line', 'line-interactive', 'line-strong', 'on-accent'].map(
    (n) => `color-${n}`,
  ),
  ...[
    'accent',
    'brand',
    'brand-deep',
    'brand-strong',
    'canvas',
    'danger',
    'danger-text',
    'info',
    'info-text',
    'success',
    'success-text',
    'surface',
    'surface-raised',
    'surface-sunken',
    'warning',
    'warning-text',
  ].map((n) => `color-${n}`),
  'scrim',
  'scene-sky-top',
  'scene-horizon-light',
  'scene-moon',
  'glass-surface',
  'glass-border',
  'glass-blur',
  'font-display',
  'font-ui',
  'font-mono',
  ...['display-xl', 'display', 'h1', 'h2', 'h3', 'body-lg', 'body', 'caption', 'eyebrow', 'code'].flatMap((s) => [
    `text-${s}`,
    `leading-${s}`,
    `tracking-${s}`,
  ]),
  'space-0.5',
  ...['0', '1', '2', '3', '4', '6', '8', '12', '16', '24'].map((n) => `space-${n}`),
  ...['hairline', 'sm', 'md', 'lg', 'xl', 'pill'].map((n) => `radius-${n}`),
  'border-hairline',
  'border-strong',
  'size-touch-target',
  ...['sm', 'md', 'lg', 'xl', 'tv'].map((n) => `breakpoint-${n}`),
  ...['instant', 'fast', 'base', 'slow', 'ambient'].map((n) => `duration-${n}`),
  ...['standard', 'decelerate', 'accelerate', 'spring'].map((n) => `ease-${n}`),
  ...['e0', 'e1', 'e2', 'e3'].map((n) => `shadow-${n}`),
].sort();

export const AA_TEXT = 4.5;
export const AA_UI = 3;

const TEXT_ROLES = [
  'color.text.strong',
  'color.text.muted',
  'color.brand.base',
  'color.brand.strong',
  'color.state.danger-text',
  'color.state.info-text',
  'color.state.success-text',
  'color.state.warning-text',
];
const BACKINGS = ['color.surface.canvas', 'color.surface.panel', 'color.surface.raised'];
/** Roles de no texto, cada uno con las superficies sobre las que su garantía aplica. */
const UI_ROLES = [
  ['color.focus', ['color.surface.canvas', 'color.surface.panel']],
  ['color.border.strong', ['color.surface.canvas', 'color.surface.panel']],
];

/** Falla si un rol no alcanza su umbral AA sobre alguna de sus superficies. */
export function assertAA(resolved, mode) {
  const problems = [];
  const backings = BACKINGS.filter((p) => resolved.get(p));
  for (const role of TEXT_ROLES) {
    const entry = resolved.get(role);
    if (!entry) continue;
    for (const backing of backings) {
      const bg = resolved.get(backing).value;
      const ratio = contrast(flatten(entry.value, bg), bg);
      if (ratio < AA_TEXT) problems.push(`${mode}: ${role} sobre ${backing} = ${ratio.toFixed(2)} < ${AA_TEXT}`);
    }
  }
  const border = resolved.get('color.border.interactive');
  if (border) {
    for (const backing of backings) {
      const bg = resolved.get(backing).value;
      const ratio = contrast(border.value, bg);
      if (ratio < AA_UI) problems.push(`${mode}: color.border.interactive sobre ${backing} = ${ratio.toFixed(2)} < ${AA_UI}`);
    }
  }
  for (const [role, surfaces] of UI_ROLES) {
    const entry = resolved.get(role);
    if (!entry) continue;
    for (const backing of surfaces) {
      if (!resolved.get(backing)) continue;
      const bg = resolved.get(backing).value;
      const ratio = contrast(entry.value, bg);
      if (ratio < AA_UI) problems.push(`${mode}: ${role} sobre ${backing} = ${ratio.toFixed(2)} < ${AA_UI}`);
    }
  }
  for (const [ink, fill] of [
    ['color.brand.on', 'color.brand.base'],
    ['color.brand.on', 'color.accent.base'],
  ]) {
    if (!resolved.get(ink) || !resolved.get(fill)) continue;
    const ratio = contrast(resolved.get(ink).value, resolved.get(fill).value);
    if (ratio < AA_TEXT) problems.push(`${mode}: ${ink} sobre ${fill} = ${ratio.toFixed(2)} < ${AA_TEXT}`);
  }
  if (problems.length) {
    throw new Error(`contraste fuera de contrato:\n- ${problems.join('\n- ')}`);
  }
}

export function buildTokens({ root, write = true, forceStale = false }) {
  const tokens = loadTokens(join(root, 'tokens'));
  const dark = resolveMode(tokens, 'dark');
  const light = resolveMode(tokens, 'light');
  assertAA(dark, 'dark');
  assertAA(light, 'light');

  const files = new Map();
  files.set('docs/tokens.css', emitCss(dark, light));
  files.set('docs/tokens.json', emitLegacyTokens(dark, light));
  files.set('docs/tokens.extended.json', emitLegacyExtended(dark, light));
  files.set('docs/tokens.oklch.json', emitOklch(dark, light));
  files.set('docs/design-tokens.svg', boardSvg(dark, light));
  files.set('dist/tokens/tokens.tailwind.css', emitTailwind(dark, light));
  files.set('dist/tokens/tokens.ts', emitTs(dark, light));
  files.set('dist/tokens/tokens.dart', emitDart(dark, light));
  files.set('dist/tokens/Tokens.swift', emitSwift(dark, light));
  for (const [path, content] of Object.entries(emitAndroidXml(light, dark))) files.set(path, content);
  files.set('dist/tokens/dtcg/tokens.dark.json', emitDtcg(dark, 'dark'));
  files.set('dist/tokens/dtcg/tokens.light.json', emitDtcg(light, 'light'));

  const changed = [];
  for (const [rel, content] of files) {
    const abs = join(root, rel);
    const current = existsSync(abs) ? readFileSync(abs, 'utf8') : null;
    if (forceStale || current !== content) {
      changed.push(rel);
      if (write && !forceStale) {
        mkdirSync(dirname(abs), { recursive: true });
        writeFileSync(abs, content);
      }
    }
  }

  return {
    files,
    modes: { dark, light },
    changed,
    palette: [...new Set([...paletteOf(dark), ...paletteOf(light)])],
    roles: colorEntries(dark).length,
  };
}
