// Carga y resolución de tokens en formato DTCG 2025.10.
// Un archivo por modo (`$extensions["com.kapsca.mode"]`) y archivos compartidos sin modo.
// El registro se indexa por modo: la misma ruta puede tener un valor distinto en dark y light.
// Los tokens semánticos son los mismos en todos los modos: sólo cambia a qué primitiva apuntan.

import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

export class TokenError extends Error {}

const MISSING = Symbol('missing');
const FILE_MODE_KEY = 'com.kapsca.mode';
const MODES = ['dark', 'light'];

const isPlainObject = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const isAlias = (v) => typeof v === 'string' && /^\{[^{}]+\}$/.test(v);
const aliasTarget = (v) => v.slice(1, -1);

/**
 * Registro del kit: `{ modes: { dark, light }, shared }`.
 * `shared` son los tokens sin modo (semánticos y escalas).
 */
export function emptyTokenSet() {
  return { modes: Object.fromEntries(MODES.map((m) => [m, new Map()])), shared: new Map() };
}

/** Lee todos los `*.tokens.json` de un directorio. */
export function loadTokens(dir) {
  const files = readdirSync(dir).filter((f) => f.endsWith('.tokens.json')).sort();
  if (files.length === 0) throw new TokenError(`sin archivos *.tokens.json en ${dir}`);
  const set = emptyTokenSet();
  for (const file of files) {
    const raw = JSON.parse(readFileSync(join(dir, file), 'utf8'));
    const mode = raw.$extensions?.[FILE_MODE_KEY] ?? null;
    if (mode !== null && !MODES.includes(mode)) throw new TokenError(`${file}: modo desconocido "${mode}"`);
    const bucket = mode === null ? set.shared : set.modes[mode];
    walk(raw, [], null, { file, bucket });
  }
  return set;
}

function walk(node, path, inheritedType, ctx) {
  const type = node.$type ?? inheritedType;
  if ('$value' in node) {
    if (path.length === 0) throw new TokenError(`${ctx.file}: $value en la raíz`);
    const key = path.join('.');
    if (ctx.bucket.has(key)) throw new TokenError(`${ctx.file}: token duplicado "${key}"`);
    ctx.bucket.set(key, {
      path: key,
      type,
      value: node.$value,
      description: node.$description,
      deprecated: node.$deprecated,
      file: ctx.file,
    });
    return;
  }
  for (const [key, child] of Object.entries(node)) {
    if (key.startsWith('$')) continue;
    if (!isPlainObject(child)) continue;
    walk(child, [...path, key], type, ctx);
  }
}

/**
 * Resuelve un modo. Los tokens que apuntan a una primitiva que ese modo no define se omiten:
 * no se inventan valores. Devuelve Map<path, entrada resuelta>.
 */
export function resolveMode(set, mode) {
  if (!MODES.includes(mode)) throw new TokenError(`modo inválido: ${mode}`);
  const own = set.modes[mode];
  const lookup = (path) => own.get(path) ?? set.shared.get(path);
  const cache = new Map();

  const resolve = (path, stack) => {
    if (cache.has(path)) return cache.get(path);
    if (stack.includes(path)) throw new TokenError(`${path}: alias circular (${[...stack, path].join(' → ')})`);
    const entry = lookup(path);
    if (!entry) return MISSING;

    const value = resolveValue(entry.value, [...stack, path], resolve);
    if (value === MISSING) return MISSING;
    const out = {
      path: entry.path,
      type: entry.type,
      value,
      description: entry.description,
      deprecated: entry.deprecated,
      file: entry.file,
      mode,
    };
    cache.set(path, out);
    return out;
  };

  const resolved = new Map();
  for (const path of [...own.keys(), ...set.shared.keys()]) {
    const value = resolve(path, []);
    if (value !== MISSING) resolved.set(path, value);
  }
  return resolved;
}

function resolveValue(value, stack, resolve) {
  if (isAlias(value)) {
    const target = resolve(aliasTarget(value), stack);
    return target === MISSING ? MISSING : target.value;
  }
  if (Array.isArray(value)) {
    const out = [];
    for (const item of value) {
      const v = resolveValue(item, stack, resolve);
      if (v === MISSING) return MISSING;
      out.push(v);
    }
    return out;
  }
  if (isPlainObject(value)) {
    const out = {};
    for (const [k, v] of Object.entries(value)) {
      const rv = resolveValue(v, stack, resolve);
      if (rv === MISSING) return MISSING;
      out[k] = rv;
    }
    return out;
  }
  return value;
}

/** Tokens compartidos (sin modo), sin resolver. */
export const sharedTokens = (set) => [...set.shared.values()];

/** Último tramo de una ruta. */
export const leaf = (path) => path.split('.').pop();

/** Set de todos los hex presentes en un modo resuelto (colores, sombras y vidrio). */
export function paletteOf(resolved) {
  const out = new Set();
  const visit = (v) => {
    if (typeof v === 'string') {
      for (const hex of v.match(/#[0-9A-Fa-f]{6,8}/g) ?? []) out.add(hex.toUpperCase());
    } else if (Array.isArray(v)) v.forEach(visit);
    else if (v && typeof v === 'object') Object.values(v).forEach(visit);
  };
  for (const [, entry] of resolved) visit(entry.value);
  return out;
}
