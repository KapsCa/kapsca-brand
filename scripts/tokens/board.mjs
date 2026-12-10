// Tablero visual del kit: se genera, no se dibuja. Un cambio de token lo regenera en el mismo commit.

import { contrast, flatten, rgbToOklch } from './color.mjs';
import { previewBlock, PREVIEW_HEIGHT } from './preview.mjs';

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

const SWATCH_W = 232;
const SWATCH_H = 74;
const GAP = 12;
const PAD = 32;

function swatchGrid(entries, cols, x0, y0) {
  let out = '';
  entries.forEach((entry, i) => {
    const col = i % cols;
    const row = Math.floor(i / cols);
    const x = x0 + col * (SWATCH_W + GAP);
    const y = y0 + row * (SWATCH_H + GAP);
    const label = entry.name.replace(/^color-/, '');
    // La tinta legible se elige contra el color del propio swatch, no contra el tema.
    const readable = contrast('#FFFFFF', entry.value) >= contrast('#0D0E12', entry.value) ? '#FFFFFF' : '#0D0E12';
    out += `
    <g transform="translate(${x} ${y})">
      <rect width="${SWATCH_W}" height="${SWATCH_H}" rx="8" fill="${entry.value}" stroke="${entry.line}" stroke-width="1"/>
      <text x="12" y="22" font-family="ui-sans-serif, Segoe UI, Roboto, sans-serif" font-size="11" fill="${readable}" font-weight="600">${esc(label)}</text>
      <text x="12" y="38" font-family="ui-monospace, Consolas, monospace" font-size="11" fill="${readable}">${esc(entry.value)}</text>
      <text x="12" y="54" font-family="ui-monospace, Consolas, monospace" font-size="10" fill="${readable}" opacity="0.85">${esc(`oklch ${entry.l.toFixed(2)} ${entry.c.toFixed(2)} ${entry.h.toFixed(0)}`)}</text>
      <text x="12" y="68" font-family="ui-sans-serif, Segoe UI, Roboto, sans-serif" font-size="10" fill="${readable}" opacity="0.85">${esc(`${entry.ratio} sobre canvas`)}</text>
    </g>`;
  });
  return out;
}

function typographyBlock(styles, x0, y0, ink, muted, mono) {
  let out = '';
  let y = y0;
  for (const s of styles) {
    const family = s.value.fontFamily.join(', ');
    const size = parseFloat(s.value.fontSize);
    y += Math.round(size * 1.35) + 14;
    out += `
    <text x="${x0}" y="${y}" font-family="${esc(family)}" font-size="${size}" font-weight="${s.value.fontWeight}" letter-spacing="${esc(s.value.letterSpacing)}" fill="${ink}">La marca se lee a 13 px</text>
    <text x="${x0 + 520}" y="${y}" font-family="${esc(mono)}" font-size="10" fill="${muted}">${esc(`${s.name} · ${s.value.fontSize} · ${s.value.lineHeight} · ${s.value.fontWeight}`)}</text>`;
  }
  return { svg: out, height: y - y0 + 20 };
}

export function boardSvg(dark, light) {
  const val = (map, path) => map.get(path)?.value;

  const modeBoard = (map, meta) => {
    const entries = [];
    for (const [path, entry] of map) {
      if (!path.startsWith('color.') || path.startsWith('color.raw.')) continue;
      if (!/^#[0-9A-Fa-f]{6,8}$/.test(entry.value)) continue;
      const flat = entry.value.length === 9 ? flatten(entry.value, meta.canvas) : entry.value;
      const o = rgbToOklch(flat);
      entries.push({
        name: path.replace(/^color\./, '').replace(/\./g, '-'),
        value: entry.value,
        ink: meta.ink,
        inkAlt: meta.inkAlt,
        line: meta.line,
        l: o.l,
        c: o.c,
        h: o.h,
        ratio: `${contrast(entry.value, meta.canvas).toFixed(2)}:1`,
      });
    }
    entries.sort((a, b) => a.name.localeCompare(b.name));

    const cols = 5;
    const rows = Math.ceil(entries.length / cols);
    const swatchesH = rows * (SWATCH_H + GAP);

    const typeBlock = typographyBlock(
      [...map.values()].filter((t) => t.path.startsWith('typography.')).map((t) => ({ name: t.path.replace('typography.', ''), value: t.value })),
      PAD,
      PAD + 96 + swatchesH + 56,
      meta.ink,
      meta.muted,
      meta.mono,
    );

    const spaceY = PAD + 96 + swatchesH + 56 + typeBlock.height + 40;
    let spaceSvg = `<text x="${PAD}" y="${spaceY}" font-family="${esc(meta.ui)}" font-size="12" font-weight="600" fill="${meta.muted}">ESPACIO (base 4)</text>`;
    const spaces = [...map.values()].filter((t) => t.path.startsWith('space.')).sort((a, b) => parseFloat(a.value) - parseFloat(b.value));
    let sx = PAD;
    for (const t of spaces) {
      const w = Math.max(parseFloat(t.value), 2);
      spaceSvg += `
      <rect x="${sx}" y="${spaceY + 14}" width="${w}" height="16" rx="2" fill="${meta.brandFill}"/>
      <text x="${sx}" y="${spaceY + 48}" font-family="${esc(meta.mono)}" font-size="10" fill="${meta.muted}">${esc(t.path.split('.').pop())}</text>`;
      sx += Math.max(w, 10) + 16;
    }

    const radY = spaceY + 76;
    let radSvg = `<text x="${PAD}" y="${radY}" font-family="${esc(meta.ui)}" font-size="12" font-weight="600" fill="${meta.muted}">RADIOS</text>`;
    let rx0 = PAD;
    for (const t of [...map.values()].filter((t) => t.path.startsWith('radius.'))) {
      const r = Math.min(parseFloat(t.value), 24);
      radSvg += `
      <rect x="${rx0}" y="${radY + 14}" width="64" height="48" rx="${r}" fill="${meta.raised}" stroke="${meta.line}"/>
      <text x="${rx0}" y="${radY + 76}" font-family="${esc(meta.mono)}" font-size="10" fill="${meta.muted}">${esc(t.path.split('.').pop())} ${esc(t.value)}</text>`;
      rx0 += 80;
    }

    const elevY = radY + 104;
    let elevSvg = `<text x="${PAD}" y="${elevY}" font-family="${esc(meta.ui)}" font-size="12" font-weight="600" fill="${meta.muted}">ELEVACIÓN (superficie, no sombra)</text>`;
    const elevations = ['e0', 'e1', 'e2', 'e3'];
    const elevFill = { e0: meta.canvas, e1: meta.surface, e2: meta.raised, e3: meta.raised };
    const elevNote = { e0: 'sin sombra', e1: 'tarjetas', e2: 'popovers', e3: 'diálogos' };
    elevSvg += elevations
      .map((e, i) => {
        return `
      <rect x="${PAD + i * 190}" y="${elevY + 14}" width="170" height="72" rx="12" fill="${elevFill[e]}" stroke="${meta.line}" filter="url(#${meta.filterId})"/>
      <text x="${PAD + i * 190 + 14}" y="${elevY + 40}" font-family="${esc(meta.ui)}" font-size="12" fill="${meta.ink}">${esc(e)}</text>
      <text x="${PAD + i * 190 + 14}" y="${elevY + 58}" font-family="${esc(meta.mono)}" font-size="10" fill="${meta.muted}">${esc(elevNote[e])}</text>`;
      })
      .join('');

    const motionY = elevY + 124;
    let motionSvg = `<text x="${PAD}" y="${motionY}" font-family="${esc(meta.ui)}" font-size="12" font-weight="600" fill="${meta.muted}">MOVIMIENTO</text>`;
    let mx = PAD;
    for (const t of [...map.values()].filter((t) => t.path.startsWith('motion.duration.'))) {
      const w = Math.round(parseFloat(t.value) / 4);
      motionSvg += `
      <rect x="${mx}" y="${motionY + 14}" width="${w}" height="12" rx="6" fill="${meta.brandFill}"/>
      <text x="${mx}" y="${motionY + 44}" font-family="${esc(meta.mono)}" font-size="10" fill="${meta.muted}">${esc(t.path.split('.').pop())} ${esc(t.value)}</text>`;
      mx += Math.max(w, 40) + 20;
    }

    const specY = motionY + 76;
    const cardShadow = `filter="url(#${meta.filterId})"`;
    const specimenSvg = `
  <text x="${PAD}" y="${specY}" font-family="${esc(meta.ui)}" font-size="12" font-weight="600" fill="${meta.muted}">COMPONENTES</text>
  <g transform="translate(${PAD} ${specY + 16})">
    <rect width="120" height="40" rx="8" fill="${meta.brandFill}"/>
    <text x="60" y="25" text-anchor="middle" font-family="${esc(meta.ui)}" font-size="13" font-weight="500" fill="${meta.onAccent}">Acción</text>
    <rect x="140" width="120" height="40" rx="8" fill="none" stroke="${meta.lineInteractive}"/>
    <text x="200" y="25" text-anchor="middle" font-family="${esc(meta.ui)}" font-size="13" fill="${meta.ink}">Secundario</text>
    <rect x="280" width="120" height="40" rx="8" fill="${meta.accentFill}"/>
    <text x="340" y="25" text-anchor="middle" font-family="${esc(meta.ui)}" font-size="13" font-weight="500" fill="${meta.onAccent}">Borrar</text>
    <rect x="424" y="-2" width="196" height="44" rx="10" fill="none" stroke="${meta.focus}" stroke-width="2"/>
    <rect x="428" width="188" height="40" rx="8" fill="${meta.surface}" stroke="${meta.lineInteractive}"/>
    <text x="442" y="25" font-family="${esc(meta.ui)}" font-size="13" fill="${meta.muted}">Buscar…</text>
    <rect x="648" width="150" height="84" rx="12" fill="${meta.surface}" stroke="${meta.line}" ${cardShadow}/>
    <text x="664" y="28" font-family="${esc(meta.ui)}" font-size="13" font-weight="600" fill="${meta.ink}">Tarjeta</text>
    <text x="664" y="48" font-family="${esc(meta.ui)}" font-size="12" fill="${meta.muted}">con elevación e1</text>
    <rect x="822" width="64" height="22" rx="999" fill="${meta.raised}"/>
    <text x="854" y="15" text-anchor="middle" font-family="${esc(meta.ui)}" font-size="11" font-weight="600" fill="${meta.ink}">Beta</text>
    <rect x="900" y="0" width="96" height="22" rx="999" fill="none" stroke="${meta.dangerText}"/>
    <text x="948" y="15" text-anchor="middle" font-family="${esc(meta.ui)}" font-size="11" font-weight="600" fill="${meta.dangerText}">Error</text>
  </g>`;

    const matrixY = specY + 132;
    const pairCols = [
      ['canvas', 'color.surface.canvas'],
      ['panel', 'color.surface.panel'],
      ['raised', 'color.surface.raised'],
    ].filter(([, p]) => map.get(p));
    const pairRows = [
      ['ink', 'color.text.strong', 4.5],
      ['ink-muted', 'color.text.muted', 4.5],
      ['brand', 'color.brand.base', 4.5],
      ['brand-strong', 'color.brand.strong', 4.5],
      ['danger-text', 'color.state.danger-text', 4.5],
      ['line-interactive', 'color.border.interactive', 3],
      ['focus', 'color.state.focus', 3],
    ].filter(([, p]) => map.get(p));
    const cellW = 132;
    let matrixSvg = `
  <text x="${PAD}" y="${matrixY}" font-family="${esc(meta.ui)}" font-size="12" font-weight="600" fill="${meta.muted}">CONTRASTE POR PAR (mínimo: texto 4.5 · no texto 3)</text>`;
    pairCols.forEach(([label], i) => {
      matrixSvg += `
  <text x="${PAD + 180 + i * cellW}" y="${matrixY + 18}" font-family="${esc(meta.mono)}" font-size="10" fill="${meta.muted}">${esc(label)}</text>`;
    });
    pairRows.forEach(([label, path, min], row) => {
      const y = matrixY + 40 + row * 20;
      matrixSvg += `
  <text x="${PAD}" y="${y}" font-family="${esc(meta.mono)}" font-size="11" fill="${meta.ink}">${esc(label)}</text>`;
      pairCols.forEach(([, backing], i) => {
        const bg = map.get(backing).value;
        const ratio = contrast(flatten(map.get(path).value, bg), bg);
        const ok = ratio >= min;
        matrixSvg += `
  <rect x="${PAD + 180 + i * cellW}" y="${y - 11}" width="64" height="16" rx="3" fill="${ok ? meta.okFill : meta.dangerFill}" fill-opacity="0.22"/>
  <text x="${PAD + 186 + i * cellW}" y="${y}" font-family="${esc(meta.mono)}" font-size="10" fill="${ok ? meta.okInk : meta.dangerText}">${ratio.toFixed(2)} ${ok ? 'ok' : 'no'}</text>`;
      });
    });

    const previewY = matrixY + 40 + pairRows.length * 20 + 32;
    const previewSvg = previewBlock(meta, PAD, previewY + 16);
    const height = previewY + 16 + PREVIEW_HEIGHT + 24;
    const body = `
  <rect width="1600" height="${height}" fill="${meta.canvas}"/>
  <text x="${PAD}" y="${PAD + 26}" font-family="${esc(meta.display)}" font-size="32" font-weight="700" fill="${meta.ink}">${esc(meta.title)}</text>
  <text x="${PAD}" y="${PAD + 50}" font-family="${esc(meta.mono)}" font-size="11" fill="${meta.muted}">${esc(meta.subtitle)}</text>
  <text x="${PAD}" y="${PAD + 76}" font-family="${esc(meta.ui)}" font-size="12" font-weight="600" fill="${meta.muted}">ROLES DE COLOR · ${entries.length}</text>
  ${swatchGrid(entries, cols, PAD, PAD + 96)}
  <text x="${PAD}" y="${PAD + 96 + swatchesH + 32}" font-family="${esc(meta.ui)}" font-size="12" font-weight="600" fill="${meta.muted}">TIPOGRAFÍA</text>
  ${typeBlock.svg}
  ${spaceSvg}
  ${radSvg}
  ${elevSvg}
  ${motionSvg}
  ${specimenSvg}
  ${matrixSvg}
  ${previewSvg}`;
    return { body, height };
  };

  const darkBoard = modeBoard(dark, {
    title: 'KapsCa · dark',
    subtitle: `tema por defecto · campos medidos en WCAG 2.x · generado desde tokens/`,
    canvas: val(dark, 'color.surface.canvas'),
    ink: val(dark, 'color.text.strong'),
    inkAlt: val(dark, 'color.surface.canvas'),
    muted: val(dark, 'color.text.muted'),
    line: val(dark, 'color.border.decorative'),
    surface: val(dark, 'color.surface.panel'),
    raised: val(dark, 'color.surface.raised'),
    accentFill: val(dark, 'color.accent.base'),
    brandFill: val(dark, 'color.brand.base'),
    onAccent: val(dark, 'color.brand.on'),
    lineInteractive: val(dark, 'color.border.interactive'),
    focus: val(dark, 'color.state.focus'),
    dangerText: val(dark, 'color.state.danger-text'),
    dangerFill: val(dark, 'color.state.danger'),
    okFill: val(dark, 'color.state.success'),
    okInk: val(dark, 'color.state.success-text'),
    warningFill: val(dark, 'color.state.warning'),
    warningInk: val(dark, 'color.state.warning-text'),
    disabled: val(dark, 'color.state.disabled'),
    display: val(dark, 'font.family.display').join(', '),
    ui: val(dark, 'font.family.ui').join(', '),
    mono: val(dark, 'font.family.mono').join(', '),
    filterId: 'elev-dark',
  });

  const lightBoard = modeBoard(light, {
    title: 'KapsCa · light',
    subtitle: 'sólo con data-theme="light" explícito · nunca con prefers-color-scheme',
    canvas: val(light, 'color.surface.canvas'),
    ink: val(light, 'color.text.strong'),
    inkAlt: val(light, 'color.surface.canvas'),
    muted: val(light, 'color.text.muted'),
    line: val(light, 'color.border.decorative'),
    surface: val(light, 'color.surface.panel'),
    raised: val(light, 'color.surface.raised'),
    accentFill: val(light, 'color.accent.base'),
    brandFill: val(light, 'color.brand.base'),
    onAccent: val(light, 'color.brand.on'),
    lineInteractive: val(light, 'color.border.interactive'),
    focus: val(light, 'color.state.focus'),
    dangerText: val(light, 'color.state.danger-text'),
    dangerFill: val(light, 'color.state.danger'),
    okFill: val(light, 'color.state.success'),
    okInk: val(light, 'color.state.success-text'),
    warningFill: val(light, 'color.state.warning'),
    warningInk: val(light, 'color.state.warning-text'),
    disabled: val(light, 'color.state.disabled'),
    display: val(light, 'font.family.display').join(', '),
    ui: val(light, 'font.family.ui').join(', '),
    mono: val(light, 'font.family.mono').join(', '),
    filterId: 'elev-light',
  });

  const total = darkBoard.height + lightBoard.height;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="${total}" viewBox="0 0 1600 ${total}" role="img" aria-label="Tablero de design tokens KapsCa: roles de color con contraste medido, tipografía, espacio, radios, elevación y movimiento en los modos dark y light">
  <title>KapsCa design tokens</title>
  <desc>GENERATED by scripts/build-tokens.mjs from tokens/*.tokens.json. Do not edit by hand.</desc>
  <defs>
    <filter id="elev-dark" x="-20%" y="-20%" width="140%" height="160%">
      <feDropShadow dx="0" dy="8" stdDeviation="12" flood-color="#000000" flood-opacity="0.55"/>
    </filter>
    <filter id="elev-light" x="-20%" y="-20%" width="140%" height="160%">
      <feDropShadow dx="0" dy="8" stdDeviation="12" flood-color="#1B1420" flood-opacity="0.14"/>
    </filter>
  </defs>
  <g>${darkBoard.body}</g>
  <g transform="translate(0 ${darkBoard.height})">${lightBoard.body}</g>
</svg>
`;
}
