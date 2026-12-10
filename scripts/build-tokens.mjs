#!/usr/bin/env node
// CLI del kit: `node scripts/build-tokens.mjs` escribe, `--check` sólo verifica.

import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { buildTokens, CSS_VAR_NAMES } from './tokens/build.mjs';
import { cssNames } from './tokens/emit.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const check = process.argv.includes('--check');

try {
  const result = buildTokens({ root, write: !check });

  const emitted = cssNames(result.modes.dark, result.modes.light);
  const missing = CSS_VAR_NAMES.filter((n) => !emitted.includes(n));
  const extra = emitted.filter((n) => !CSS_VAR_NAMES.includes(n));
  if (missing.length || extra.length) {
    console.error('El contrato de CSS no coincide con lo emitido:');
    if (missing.length) console.error(`  faltan: ${missing.join(', ')}`);
    if (extra.length) console.error(`  sobran: ${extra.join(', ')}`);
    process.exit(1);
  }

  if (check) {
    if (result.changed.length) {
      console.error('Artefactos desfasados de la fuente. Regenerá con: npm run tokens:build');
      for (const f of result.changed) console.error(`  ${f}`);
      process.exit(1);
    }
    console.log(`ok · ${result.files.size} artefactos al día · ${result.roles} roles de color por modo`);
  } else {
    console.log(
      `generados ${result.changed.length}/${result.files.size} artefactos · ${result.roles} roles de color por modo`,
    );
  }
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
}
