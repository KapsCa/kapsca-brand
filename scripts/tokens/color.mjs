// Color del kit: hex, composición con alfa, contraste WCAG 2.x y OKLCH.
// Sin dependencias: son fórmulas cerradas, no hace falta una librería.

const clamp01 = (n) => Math.min(1, Math.max(0, n));

export function parseHex(input) {
  const m = /^#?([0-9a-f]{3,8})$/i.exec(String(input).trim());
  if (!m) throw new Error(`color inválido: ${input}`);
  let h = m[1];
  if (h.length === 3) h = h.split('').map((c) => c + c).join('');
  if (h.length === 4) h = h.split('').map((c) => c + c).join('');
  if (h.length !== 6 && h.length !== 8) throw new Error(`color inválido: ${input}`);
  return {
    r: parseInt(h.slice(0, 2), 16),
    g: parseInt(h.slice(2, 4), 16),
    b: parseInt(h.slice(4, 6), 16),
    a: h.length === 8 ? parseInt(h.slice(6, 8), 16) / 255 : 1,
  };
}

export const hasAlpha = (hex) => parseHex(hex).a < 1;

export function toHex({ r, g, b }) {
  const p = (n) => Math.round(clamp01(n / 255) * 255).toString(16).padStart(2, '0');
  return `#${p(r)}${p(g)}${p(b)}`.toUpperCase();
}

/** Compone un color con alfa sobre un respaldo opaco y devuelve un hex de 6 dígitos. */
export function flatten(fg, bg) {
  const f = parseHex(fg);
  const b = parseHex(bg);
  if (f.a >= 1) return toHex(f);
  // Con el respaldo también translúcido se compone sobre negro para no prometer de más.
  const base = b.a < 1 ? { r: 0, g: 0, b: 0 } : b;
  return toHex({
    r: f.r * f.a + base.r * (1 - f.a),
    g: f.g * f.a + base.g * (1 - f.a),
    b: f.b * f.a + base.b * (1 - f.a),
  });
}

const toLinear = (c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const toSrgb = (c) => (c <= 0.0031308 ? c * 12.92 : 1.055 * c ** (1 / 2.4) - 0.055);

export function relativeLuminance(hex) {
  const { r, g, b } = parseHex(hex);
  const [rl, gl, bl] = [r, g, b].map((c) => toLinear(c / 255));
  return 0.2126 * rl + 0.7152 * gl + 0.0722 * bl;
}

/** Contraste WCAG 2.x entre dos colores; si el primero tiene alfa, se compone sobre el segundo. */
export function contrast(a, b) {
  const fg = hasAlpha(a) ? flatten(a, b) : a;
  const l1 = relativeLuminance(fg);
  const l2 = relativeLuminance(b);
  const [hi, lo] = l1 >= l2 ? [l1, l2] : [l2, l1];
  return (hi + 0.05) / (lo + 0.05);
}

const fmt = (n) => Number(n.toFixed(3));

export function rgbToOklch(hex) {
  const { r, g, b } = parseHex(hex);
  const [rl, gl, bl] = [r, g, b].map((c) => toLinear(c / 255));
  const l = Math.cbrt(0.4122214708 * rl + 0.5363325363 * gl + 0.0514459929 * bl);
  const m = Math.cbrt(0.2119034982 * rl + 0.6806995451 * gl + 0.1073969566 * bl);
  const s = Math.cbrt(0.0883024619 * rl + 0.2817188376 * gl + 0.6299787005 * bl);
  const L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s;
  const A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const B = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  const c = Math.hypot(A, B);
  let h = (Math.atan2(B, A) * 180) / Math.PI;
  if (h < 0) h += 360;
  return { l: fmt(L), c: fmt(c), h: fmt(h) };
}

function oklchToLinear({ l, c, h }) {
  const hr = (h * Math.PI) / 180;
  const A = c * Math.cos(hr);
  const B = c * Math.sin(hr);
  const l_ = (l + 0.3963377774 * A + 0.2158037573 * B) ** 3;
  const m_ = (l - 0.1055613458 * A - 0.0638541728 * B) ** 3;
  const s_ = (l - 0.0894841775 * A - 1.291485548 * B) ** 3;
  return [
    4.0767416621 * l_ - 3.3077115913 * m_ + 0.2309699292 * s_,
    -1.2684380046 * l_ + 2.6097574011 * m_ - 0.3413193965 * s_,
    -0.0041960863 * l_ - 0.7034186147 * m_ + 1.707614701 * s_,
  ];
}

const inGamut = (rgb) => rgb.every((c) => c >= -1e-4 && c <= 1 + 1e-4);

/** Convierte OKLCH a sRGB y, si el color se sale del gamut, baja el croma hasta que entre. */
export function oklchToRgb({ l, c, h }) {
  let chroma = c;
  let linear = oklchToLinear({ l, c: chroma, h });
  if (!inGamut(linear)) {
    let lo = 0;
    let hi = chroma;
    for (let i = 0; i < 32; i += 1) {
      const mid = (lo + hi) / 2;
      if (inGamut(oklchToLinear({ l, c: mid, h }))) lo = mid;
      else hi = mid;
    }
    chroma = lo;
    linear = oklchToLinear({ l, c: chroma, h });
  }
  return {
    r: clamp01(toSrgb(clamp01(linear[0]))) * 255,
    g: clamp01(toSrgb(clamp01(linear[1]))) * 255,
    b: clamp01(toSrgb(clamp01(linear[2]))) * 255,
    gamutClipped: chroma !== c,
  };
}

export function oklchToHex({ l, c, h }) {
  return toHex(oklchToRgb({ l, c, h }));
}

export function formatOklch(hex) {
  const { l, c, h } = rgbToOklch(hex);
  return `oklch(${l} ${c} ${h})`;
}
