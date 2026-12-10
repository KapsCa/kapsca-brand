// Preview de uso: una pantalla de app compuesta con los tokens del modo.
// Va dentro del tablero para responder "¿cómo se ve la marca cuando alguien construye con esto?".

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

const W = 1536;
const H = 520;

const NAV = ['Panel', 'Sesiones', 'Assets', 'Ajustes'];
const CARDS = [
  { label: 'Activos', value: '128', delta: '▲ 12,4 %', ink: 'okInk' },
  { label: 'Cobertura AA', value: '98 %', delta: 'medido en CI', ink: 'okInk' },
  { label: 'Alertas', value: '3', delta: '▼ 1 sin resolver', ink: 'dangerText' },
];
const ROWS = [
  { name: 'Agenda Key', chip: 'Activo', fill: 'okFill', ink: 'okInk', amount: '1.240,00', date: '2026-12-09' },
  { name: 'Diosesmon', chip: 'Revisión', fill: 'warningFill', ink: 'warningInk', amount: '480,00', date: '2026-12-08' },
  { name: 'Vacaciones IMSS', chip: 'Vencido', fill: 'dangerFill', ink: 'dangerText', amount: '96,50', date: '2026-11-30' },
];

/**
 * @param {Record<string, string>} meta colores ya resueltos del modo
 * @param {(n: number) => number} x traslada una coordenada local a la del tablero
 * @param {(n: number) => number} y
 */
export function previewBlock(meta, x, y) {
  const c = (key) => meta[key];
  const nav = NAV.map((label, i) => {
    const top = 72 + i * 32;
    const active = i === 1;
    return `${active ? `<rect x="8" y="${top}" width="184" height="28" rx="6" fill="${c('raised')}"/><rect x="8" y="${top}" width="3" height="28" rx="2" fill="${c('brandFill')}"/>` : ''}
      <text x="24" y="${top + 19}" font-family="${esc(meta.ui)}" font-size="13" font-weight="${active ? 600 : 400}" fill="${active ? c('ink') : c('muted')}">${esc(label)}</text>`;
  }).join('');

  const cards = CARDS.map((card, i) => {
    const left = 228 + i * 412;
    return `<rect x="${left}" y="90" width="400" height="92" rx="12" fill="${c('surface')}" stroke="${c('line')}" filter="url(#${meta.filterId})"/>
      <text x="${left + 20}" y="114" font-family="${esc(meta.ui)}" font-size="11" letter-spacing="0.12em" font-weight="600" fill="${c('muted')}">${esc(card.label.toUpperCase())}</text>
      <text x="${left + 20}" y="152" font-family="${esc(meta.display)}" font-size="28" font-weight="700" fill="${c('ink')}">${esc(card.value)}</text>
      <text x="${left + 20}" y="172" font-family="${esc(meta.ui)}" font-size="12" font-weight="600" fill="${c(card.ink)}">${esc(card.delta)}</text>`;
  }).join('');

  const rows = ROWS.map((row, i) => {
    const top = 300 + i * 32;
    return `<text x="228" y="${top + 21}" font-family="${esc(meta.ui)}" font-size="13" fill="${c('ink')}">${esc(row.name)}</text>
      <rect x="760" y="${top + 7}" width="76" height="20" rx="999" fill="${c(row.fill)}" fill-opacity="0.18"/>
      <text x="798" y="${top + 21}" text-anchor="middle" font-family="${esc(meta.ui)}" font-size="11" font-weight="600" fill="${c(row.ink)}">${esc(row.chip)}</text>
      <text x="1300" y="${top + 21}" text-anchor="end" font-family="${esc(meta.mono)}" font-size="13" fill="${c('ink')}">${esc(row.amount)}</text>
      <text x="1508" y="${top + 21}" text-anchor="end" font-family="${esc(meta.mono)}" font-size="12" fill="${c('muted')}">${esc(row.date)}</text>
      <path d="M 228 ${top + 32} L 1508 ${top + 32}" stroke="${c('line')}" stroke-width="1"/>`;
  }).join('');

  return `<g transform="translate(${x} ${y})">
    <text x="0" y="-16" font-family="${esc(meta.ui)}" font-size="12" font-weight="600" fill="${c('muted')}">PREVIEW · as\u00ed se ve la marca en uso</text>
    <rect width="${W}" height="${H}" rx="14" fill="${c('canvas')}" stroke="${c('line')}"/>
    <rect width="200" height="${H}" rx="14" fill="${c('surface')}"/>
    <rect x="188" width="12" height="${H}" fill="${c('surface')}"/>
    <path d="M 200 14 L 200 ${H - 14}" stroke="${c('line')}" stroke-width="1"/>
    <circle cx="24" cy="28" r="6" fill="${c('brandFill')}"/>
    <text x="40" y="33" font-family="${esc(meta.ui)}" font-size="13" font-weight="600" fill="${c('ink')}">KapsCa</text>
    ${nav}
    <text x="24" y="${H - 44}" font-family="${esc(meta.mono)}" font-size="11" fill="${c('muted')}">kit 1.0.0</text>
    <text x="24" y="${H - 28}" font-family="${esc(meta.ui)}" font-size="11" fill="${c('muted')}">tokens generados</text>

    <text x="228" y="44" font-family="${esc(meta.display)}" font-size="21" font-weight="700" fill="${c('ink')}">Panel de marca</text>
    <text x="228" y="66" font-family="${esc(meta.ui)}" font-size="12" fill="${c('muted')}">Todo lo que ves sale de los tokens del kit.</text>

    <rect x="1160" y="24" width="240" height="36" rx="8" fill="${c('surface')}" stroke="${c('lineInteractive')}"/>
    <text x="1176" y="47" font-family="${esc(meta.ui)}" font-size="13" fill="${c('muted')}">Buscar…</text>
    <circle cx="1440" cy="42" r="18" fill="${c('raised')}"/>
    <text x="1440" y="47" text-anchor="middle" font-family="${esc(meta.ui)}" font-size="11" font-weight="600" fill="${c('muted')}">KK</text>

    ${cards}

    <rect x="224" y="196" width="128" height="48" rx="10" fill="none" stroke="${c('focus')}" stroke-width="2"/>
    <rect x="228" y="200" width="120" height="40" rx="8" fill="${c('brandFill')}"/>
    <text x="288" y="226" text-anchor="middle" font-family="${esc(meta.ui)}" font-size="13" font-weight="600" fill="${c('onAccent')}">Guardar</text>
    <rect x="360" y="200" width="140" height="40" rx="8" fill="none" stroke="${c('lineInteractive')}"/>
    <text x="430" y="226" text-anchor="middle" font-family="${esc(meta.ui)}" font-size="13" fill="${c('ink')}">Cancelar</text>
    <rect x="512" y="200" width="130" height="40" rx="8" fill="${c('accentFill')}"/>
    <text x="577" y="226" text-anchor="middle" font-family="${esc(meta.ui)}" font-size="13" font-weight="600" fill="${c('onAccent')}">Eliminar</text>
    <rect x="654" y="200" width="96" height="40" rx="8" fill="${c('surface')}" stroke="${c('line')}"/>
    <text x="702" y="226" text-anchor="middle" font-family="${esc(meta.ui)}" font-size="12" fill="${c('ink')}">Historial</text>
    <rect x="762" y="200" width="130" height="40" rx="8" fill="${c('disabled')}"/>
    <text x="827" y="226" text-anchor="middle" font-family="${esc(meta.ui)}" font-size="12" fill="${c('muted')}">Sin permiso</text>

    <text x="228" y="282" font-family="${esc(meta.ui)}" font-size="11" letter-spacing="0.12em" font-weight="600" fill="${c('muted')}">PROYECTO</text>
    <text x="760" y="282" font-family="${esc(meta.ui)}" font-size="11" letter-spacing="0.12em" font-weight="600" fill="${c('muted')}">ESTADO</text>
    <text x="1300" y="282" text-anchor="end" font-family="${esc(meta.ui)}" font-size="11" letter-spacing="0.12em" font-weight="600" fill="${c('muted')}">MONTO</text>
    <text x="1508" y="282" text-anchor="end" font-family="${esc(meta.ui)}" font-size="11" letter-spacing="0.12em" font-weight="600" fill="${c('muted')}">ACTUALIZADO</text>
    <path d="M 228 292 L 1508 292" stroke="${c('lineInteractive')}" stroke-width="1"/>
    ${rows}

    <path d="M 228 412 L 1508 412" stroke="${c('line')}" stroke-width="1"/>
    <text x="228" y="442" font-family="${esc(meta.ui)}" font-size="12" fill="${c('muted')}">Vacío, cargando y error llevan texto adem\u00e1s del color; el foco del bot\u00f3n primario se ve con teclado.</text>
    <rect x="228" y="454" width="150" height="34" rx="8" fill="none" stroke="${c('lineInteractive')}" stroke-dasharray="4 4"/>
    <text x="303" y="476" text-anchor="middle" font-family="${esc(meta.ui)}" font-size="12" fill="${c('muted')}">Sin proyectos</text>
    <rect x="394" y="454" width="150" height="34" rx="8" fill="none" stroke="${c('lineInteractive')}" stroke-dasharray="4 4"/>
    <text x="469" y="476" text-anchor="middle" font-family="${esc(meta.ui)}" font-size="12" fill="${c('muted')}">Cargando…</text>
    <rect x="560" y="454" width="150" height="34" rx="8" fill="none" stroke="${c('dangerText')}" stroke-dasharray="4 4"/>
    <text x="635" y="476" text-anchor="middle" font-family="${esc(meta.ui)}" font-size="12" fill="${c('dangerText')}">Error de red</text>
  </g>`;
}

export const PREVIEW_HEIGHT = H;
