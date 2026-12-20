/**
 * Draws the app icon, the Android adaptive icon, the splash marks, and the
 * favicon from the Nudge mark, and writes them to assets/images.
 *
 *   node scripts/render-brand-assets.js
 *
 * The mark is the same path data as nudge-web's app-logo-icon.tsx and
 * favicon.svg. It is drawn here without an image library: each stroke is
 * flattened to short lines, and a pixel is filled by how far it is from the
 * nearest one.
 */
const fs = require('node:fs');
const path = require('node:path');

const { encodePng } = require('./lib/png');

const MARK_VIEWBOX = 24;
const MARK_STROKE_WIDTH = 2;
const MARK_PATHS = [
  'M22 14a8 8 0 0 1-8 8',
  'M18 11v-1a2 2 0 0 0-2-2a2 2 0 0 0-2 2',
  'M14 10V9a2 2 0 0 0-2-2a2 2 0 0 0-2 2v1',
  'M10 9.5V4a2 2 0 0 0-2-2a2 2 0 0 0-2 2v10',
  'M18 11a2 2 0 1 1 4 0v3a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.86-5.99-2.34l-3.6-3.6a2 2 0 0 1 2.83-2.82L7 15',
];

const TEAL = [0, 90, 91];
const TEAL_ON_DARK = [96, 204, 197];
const WHITE = [255, 255, 255];

/** How many numbers each path command takes. */
const ARITY = { M: 2, L: 2, H: 1, V: 1, A: 7, C: 6 };

/**
 * Turns SVG path data into line segments in the mark's own units.
 *
 * @param {string} data
 * @returns {number[][]} each entry is [x1, y1, x2, y2]
 */
function flattenPath(data) {
  const tokens = data.match(/[MLHVAC]|-?\d*\.?\d+/gi) ?? [];
  /** @type {number[][]} */
  const segments = [];
  let x = 0;
  let y = 0;
  let index = 0;

  const lineTo = (/** @type {number} */ nextX, /** @type {number} */ nextY) => {
    segments.push([x, y, nextX, nextY]);
    x = nextX;
    y = nextY;
  };

  while (index < tokens.length) {
    const command = tokens[index++];
    const upper = /** @type {keyof typeof ARITY} */ (command.toUpperCase());
    const relative = command !== upper;
    const arity = ARITY[upper];

    if (!arity) {
      throw new Error(`The path command "${command}" is not supported.`);
    }

    while (index < tokens.length && !/[a-z]/i.test(tokens[index])) {
      const values = tokens.slice(index, index + arity).map(Number);
      index += arity;

      const offsetX = relative ? x : 0;
      const offsetY = relative ? y : 0;

      if (upper === 'M') {
        x = values[0] + offsetX;
        y = values[1] + offsetY;
      } else if (upper === 'L') {
        lineTo(values[0] + offsetX, values[1] + offsetY);
      } else if (upper === 'H') {
        lineTo(values[0] + offsetX, y);
      } else if (upper === 'V') {
        lineTo(x, values[0] + offsetY);
      } else if (upper === 'C') {
        const start = [x, y];
        const points = [
          start,
          [values[0] + offsetX, values[1] + offsetY],
          [values[2] + offsetX, values[3] + offsetY],
          [values[4] + offsetX, values[5] + offsetY],
        ];

        for (let step = 1; step <= 32; step++) {
          const t = step / 32;
          const weights = [(1 - t) ** 3, 3 * (1 - t) ** 2 * t, 3 * (1 - t) * t ** 2, t ** 3];

          lineTo(
            points.reduce((sum, point, i) => sum + point[0] * weights[i], 0),
            points.reduce((sum, point, i) => sum + point[1] * weights[i], 0)
          );
        }
      } else {
        flattenArc(x, y, values, offsetX, offsetY).forEach(([nextX, nextY]) =>
          lineTo(nextX, nextY)
        );
      }
    }
  }

  return segments;
}

/**
 * The SVG endpoint arc as points, following the conversion in the SVG
 * specification. Every arc in the mark is a circle, so rotation is ignored.
 *
 * @param {number} x1
 * @param {number} y1
 * @param {number[]} values rx, ry, rotation, large-arc, sweep, x, y
 * @param {number} offsetX
 * @param {number} offsetY
 * @returns {number[][]}
 */
function flattenArc(x1, y1, values, offsetX, offsetY) {
  const [rx, ry, , largeArc, sweep] = values;
  const x2 = values[5] + offsetX;
  const y2 = values[6] + offsetY;
  const halfX = (x1 - x2) / 2;
  const halfY = (y1 - y2) / 2;

  const scale = Math.max(1, Math.sqrt(halfX ** 2 / rx ** 2 + halfY ** 2 / ry ** 2));
  const radiusX = rx * scale;
  const radiusY = ry * scale;

  const numerator = radiusX ** 2 * radiusY ** 2 - radiusX ** 2 * halfY ** 2 - radiusY ** 2 * halfX ** 2;
  const denominator = radiusX ** 2 * halfY ** 2 + radiusY ** 2 * halfX ** 2;
  const factor = (largeArc === sweep ? -1 : 1) * Math.sqrt(Math.max(0, numerator / denominator));

  const centreOffsetX = (factor * radiusX * halfY) / radiusY;
  const centreOffsetY = (-factor * radiusY * halfX) / radiusX;
  const centreX = centreOffsetX + (x1 + x2) / 2;
  const centreY = centreOffsetY + (y1 + y2) / 2;

  const startAngle = Math.atan2((halfY - centreOffsetY) / radiusY, (halfX - centreOffsetX) / radiusX);
  const endAngle = Math.atan2((-halfY - centreOffsetY) / radiusY, (-halfX - centreOffsetX) / radiusX);
  let delta = endAngle - startAngle;

  if (sweep === 1 && delta < 0) {
    delta += 2 * Math.PI;
  } else if (sweep === 0 && delta > 0) {
    delta -= 2 * Math.PI;
  }

  const steps = Math.max(8, Math.ceil(Math.abs(delta) / (Math.PI / 90)));
  /** @type {number[][]} */
  const points = [];

  for (let step = 1; step <= steps; step++) {
    const angle = startAngle + (delta * step) / steps;

    points.push([centreX + radiusX * Math.cos(angle), centreY + radiusY * Math.sin(angle)]);
  }

  return points;
}

/**
 * @param {{ size: number, markSize: number, mark: number[], background: number[] | null }} options
 *   `markSize` is the width of the mark's 24-unit box in pixels. A null
 *   background leaves the image transparent outside the mark.
 * @returns {Buffer} a PNG file
 */
function renderMark({ size, markSize, mark, background }) {
  const scale = markSize / MARK_VIEWBOX;
  const origin = (size - markSize) / 2;
  const halfStroke = (MARK_STROKE_WIDTH * scale) / 2;
  const reach = Math.ceil(halfStroke + 1);
  const distance = new Float32Array(size * size).fill(Infinity);

  for (const data of MARK_PATHS) {
    for (const segment of flattenPath(data)) {
      const [x1, y1, x2, y2] = segment.map((value) => origin + value * scale);
      const lengthSquared = (x2 - x1) ** 2 + (y2 - y1) ** 2;

      const left = Math.max(0, Math.floor(Math.min(x1, x2)) - reach);
      const right = Math.min(size - 1, Math.ceil(Math.max(x1, x2)) + reach);
      const top = Math.max(0, Math.floor(Math.min(y1, y2)) - reach);
      const bottom = Math.min(size - 1, Math.ceil(Math.max(y1, y2)) + reach);

      for (let row = top; row <= bottom; row++) {
        for (let column = left; column <= right; column++) {
          const pixelX = column + 0.5;
          const pixelY = row + 0.5;
          const along =
            lengthSquared === 0
              ? 0
              : Math.min(1, Math.max(0, ((pixelX - x1) * (x2 - x1) + (pixelY - y1) * (y2 - y1)) / lengthSquared));
          const away = Math.hypot(pixelX - (x1 + along * (x2 - x1)), pixelY - (y1 + along * (y2 - y1)));
          const offset = row * size + column;

          if (away < distance[offset]) {
            distance[offset] = away;
          }
        }
      }
    }
  }

  const pixels = Buffer.alloc(size * size * 4);

  for (let offset = 0; offset < size * size; offset++) {
    const coverage = Math.min(1, Math.max(0, halfStroke - distance[offset] + 0.5));
    const base = offset * 4;

    if (background) {
      for (let channel = 0; channel < 3; channel++) {
        pixels[base + channel] = Math.round(
          background[channel] + (mark[channel] - background[channel]) * coverage
        );
      }

      pixels[base + 3] = 255;
    } else {
      pixels[base] = mark[0];
      pixels[base + 1] = mark[1];
      pixels[base + 2] = mark[2];
      pixels[base + 3] = Math.round(coverage * 255);
    }
  }

  return encodePng(size, size, pixels, background !== null);
}

const ASSETS = {
  // iOS and the stores. No transparency is allowed.
  'icon.png': { size: 1024, markSize: 560, mark: WHITE, background: TEAL },
  // Android crops this to a circle or a squircle, so the mark stays in the middle two thirds.
  'adaptive-icon.png': { size: 1024, markSize: 420, mark: WHITE, background: null },
  'splash-icon.png': { size: 1024, markSize: 760, mark: TEAL, background: null },
  'splash-icon-dark.png': { size: 1024, markSize: 760, mark: TEAL_ON_DARK, background: null },
  'favicon.png': { size: 64, markSize: 44, mark: WHITE, background: TEAL },
};

function main() {
  const directory = path.resolve(__dirname, '../assets/images');

  fs.mkdirSync(directory, { recursive: true });

  for (const [name, options] of Object.entries(ASSETS)) {
    fs.writeFileSync(path.join(directory, name), renderMark(options));
    console.log(`Wrote assets/images/${name}`);
  }
}

if (require.main === module) {
  main();
}

module.exports = { MARK_PATHS, MARK_STROKE_WIDTH, MARK_VIEWBOX, flattenPath };
