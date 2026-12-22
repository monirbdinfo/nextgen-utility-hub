/**
 * Helpers for the decorative header illustrations (inline SVG: no image request, hidden from
 * assistive technology). Each scene sits on the right of a 640 × 270 canvas, with a
 * hand-lettered headline on the left, in the style of the Age Calculator header.
 */

const NS = 'http://www.w3.org/2000/svg';

export type Attrs = Record<string, string | number>;

export function s(
  tag: string,
  attrs: Attrs = {},
  ...children: Array<SVGElement | string>
): SVGElement {
  const el = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, String(v));
  for (const c of children) el.append(c);
  return el;
}

export const HAND = "'Segoe Print', 'Bradley Hand', 'Comic Sans MS', 'Chalkboard SE', cursive";

/** Vertical gradient definition. */
export function grad(id: string, from: string, to: string, horizontal = false): SVGElement {
  return s(
    'linearGradient',
    { id, x1: 0, y1: 0, x2: horizontal ? 1 : 0, y2: horizontal ? 0 : 1 },
    s('stop', { offset: 0, 'stop-color': from }),
    s('stop', { offset: 1, 'stop-color': to }),
  );
}

/** Soft drop shadow filter. */
export function shadow(id: string): SVGElement {
  return s(
    'filter',
    { id, x: '-20%', y: '-20%', width: '140%', height: '150%' },
    s('feDropShadow', {
      dx: 0,
      dy: 8,
      stdDeviation: 8,
      'flood-color': '#1e3a8a',
      'flood-opacity': 0.18,
    }),
  );
}

/** A rounded label chip: white pill with coloured text. */
export function chip(x: number, y: number, w: number, text: string, color: string): SVGElement {
  return s(
    'g',
    {},
    s('rect', {
      x,
      y,
      width: w,
      height: 30,
      rx: 15,
      fill: '#ffffff',
      stroke: color,
      'stroke-width': 2,
    }),
    s(
      'text',
      {
        x: x + w / 2,
        y: y + 20,
        'text-anchor': 'middle',
        'font-size': 14,
        'font-weight': 700,
        fill: color,
        'font-family': 'system-ui, sans-serif',
      },
      text,
    ),
  );
}

/** Small sparkle star at (x, y). */
export function sparkle(x: number, y: number, r: number, color: string): SVGElement {
  const d = `M${x} ${y - r} L${x + r * 0.28} ${y - r * 0.28} L${x + r} ${y} L${x + r * 0.28} ${y + r * 0.28} L${x} ${y + r} L${x - r * 0.28} ${y + r * 0.28} L${x - r} ${y} L${x - r * 0.28} ${y - r * 0.28} Z`;
  return s('path', { d, fill: color });
}

/**
 * The canvas: glow, the three-line handwritten headline with its swoosh, then `scene`
 * (drawn over the right part, roughly x 250–630).
 */
export function heroCanvas(
  cls: string,
  lines: readonly [string, string, string],
  defs: SVGElement[],
  scene: SVGElement[],
): SVGElement {
  const svg = s('svg', {
    viewBox: '0 0 640 270',
    class: `sc-hero-art ${cls}`,
    'aria-hidden': 'true',
    focusable: 'false',
  });
  svg.append(s('defs', {}, ...defs));
  svg.append(s('ellipse', { cx: 440, cy: 145, rx: 200, ry: 118, class: 'sc-glow' }));
  svg.append(
    s(
      'g',
      { class: 'sc-hand', transform: 'rotate(-8 110 110)', 'font-family': HAND },
      s('text', { x: 14, y: 72, 'font-size': 29 }, lines[0]),
      s('text', { x: 30, y: 110, 'font-size': 29 }, lines[1]),
      s('text', { x: 14, y: 148, 'font-size': 26 }, lines[2]),
      s('path', { d: 'M26 172 C 86 150, 166 150, 232 146', class: 'sc-swoosh' }),
    ),
  );
  svg.append(...scene);
  return svg;
}
