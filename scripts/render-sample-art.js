/**
 * Draws the pictures the sample organisations use, and writes them to
 * assets/sample.
 *
 *   node scripts/render-sample-art.js
 *
 * The organisations in the prototype are made up, so their artwork is drawn
 * here from shapes. No photograph and no real organisation's logo is used.
 * These files go when the app reads branding and media from the API.
 */
const fs = require('node:fs');
const path = require('node:path');

const { paintPng } = require('./lib/png');

const WHITE = [255, 255, 255];
const NAVY = [20, 50, 79];
const NAVY_LIGHT = [27, 65, 104];
const GOLD = [244, 182, 63];

/** Whether a point is within half a line's width of a circle. */
const onRing = (x, y, centerX, centerY, radius, width) =>
  Math.abs(Math.hypot(x - centerX, y - centerY) - radius) <= width / 2;

/** Whether a point is within half a line's width of a rectangle's edge. */
const onRectangle = (x, y, left, top, right, bottom, width) => {
  const half = width / 2;
  const insideOuter = x >= left - half && x <= right + half && y >= top - half && y <= bottom + half;
  const insideInner = x > left + half && x < right - half && y > top + half && y < bottom - half;

  return insideOuter && !insideInner;
};

/** Whether a point is inside a polygon given as [x, y] corners. */
const insidePolygon = (x, y, corners) => {
  let inside = false;

  for (let index = 0, previous = corners.length - 1; index < corners.length; previous = index++) {
    const [x1, y1] = corners[index];
    const [x2, y2] = corners[previous];

    if (y1 > y !== y2 > y && x < ((x2 - x1) * (y - y1)) / (y2 - y1) + x1) {
      inside = !inside;
    }
  }

  return inside;
};

/** The distance from a point to the line between two others. */
const distanceToLine = (x, y, x1, y1, x2, y2) => {
  const lengthSquared = (x2 - x1) ** 2 + (y2 - y1) ** 2;
  const along = Math.min(1, Math.max(0, ((x - x1) * (x2 - x1) + (y - y1) * (y2 - y1)) / lengthSquared));

  return Math.hypot(x - (x1 + along * (x2 - x1)), y - (y1 + along * (y2 - y1)));
};

/** The corners of a regular polygon or, with an inner radius, a star. */
const cornersAround = (centerX, centerY, count, radius, innerRadius) => {
  const corners = [];
  const steps = innerRadius === undefined ? count : count * 2;

  for (let step = 0; step < steps; step++) {
    const angle = -Math.PI / 2 + (step * 2 * Math.PI) / steps;
    const distance = innerRadius !== undefined && step % 2 === 1 ? innerRadius : radius;

    corners.push([centerX + distance * Math.cos(angle), centerY + distance * Math.sin(angle)]);
  }

  return corners;
};

const mix = (from, to, amount) => from.map((channel, index) => channel + (to[index] - channel) * amount);

/** A football pitch from above, for the Harbour City Rovers banner. */
function pitch(x, y) {
  const line = 6;
  const marked =
    onRectangle(x, y, 50, 50, 1150, 550, line) ||
    (Math.abs(x - 600) <= line / 2 && y >= 50 && y <= 550) ||
    onRing(x, y, 600, 300, 100, line) ||
    Math.hypot(x - 600, y - 300) <= 9 ||
    onRectangle(x, y, 50, 140, 230, 460, line) ||
    onRectangle(x, y, 970, 140, 1150, 460, line) ||
    onRectangle(x, y, 50, 220, 110, 380, line) ||
    onRectangle(x, y, 1090, 220, 1150, 380, line) ||
    Math.hypot(x - 170, y - 300) <= 7 ||
    Math.hypot(x - 1030, y - 300) <= 7;

  if (marked) {
    return WHITE;
  }

  return Math.floor(x / 100) % 2 === 0 ? [47, 143, 78] : [41, 129, 70];
}

/** A gold star in a gold ring on navy, for the Harbour City Rovers logo. */
const star = cornersAround(256, 262, 5, 118, 50);

function crest(x, y) {
  if (onRing(x, y, 256, 256, 186, 22) || insidePolygon(x, y, star)) {
    return GOLD;
  }

  return NAVY;
}

/** A headland, the sea, and a beach, for the Tallow Creek Council banner. */
function coast(x, y) {
  const horizon = 300;
  const headland = horizon - 96 * Math.exp(-(((x - 240) / 230) ** 2));
  const shallows = 392 + 12 * Math.sin(x / 70);
  const shore = 486 + 10 * Math.sin(x / 90 + 2);

  if (y >= shore) {
    return [236, 217, 168];
  }

  if (y >= shore - 9) {
    return WHITE;
  }

  if (y >= shallows) {
    return [42, 147, 166];
  }

  if (y >= horizon) {
    return [31, 122, 140];
  }

  if (y >= headland) {
    return [63, 127, 115];
  }

  if (Math.hypot(x - 930, y - 170) <= 64) {
    return [255, 210, 122];
  }

  return mix([176, 223, 233], [233, 246, 244], y / horizon);
}

/** A ball on the club's colours, for the picture inside the match-day nudge. */
const ballCenter = [600, 400];
const ballRadius = 190;
const ballPanel = cornersAround(ballCenter[0], ballCenter[1], 5, 74);

function matchDay(x, y) {
  const fromCenter = Math.hypot(x - ballCenter[0], y - ballCenter[1]);

  if (fromCenter <= ballRadius + 7) {
    const seam =
      fromCenter >= ballRadius - 7 ||
      insidePolygon(x, y, ballPanel) ||
      ballPanel.some(([cornerX, cornerY]) => {
        const reach = ballRadius / 74;
        const rimX = ballCenter[0] + (cornerX - ballCenter[0]) * reach;
        const rimY = ballCenter[1] + (cornerY - ballCenter[1]) * reach;

        return distanceToLine(x, y, cornerX, cornerY, rimX, rimY) <= 6;
      });

    return seam ? NAVY : [248, 250, 252];
  }

  const band = Math.floor((x + y) / 130) % 4;

  if (band === 3) {
    return GOLD;
  }

  return band === 1 ? NAVY_LIGHT : NAVY;
}

const ART = {
  'rovers-banner.png': { width: 1200, height: 600, colorAt: pitch },
  'rovers-logo.png': { width: 512, height: 512, colorAt: crest },
  'council-banner.png': { width: 1200, height: 600, colorAt: coast },
  'match-day.png': { width: 1200, height: 800, colorAt: matchDay },
};

function main() {
  const directory = path.resolve(__dirname, '../assets/sample');

  fs.mkdirSync(directory, { recursive: true });

  for (const [name, { width, height, colorAt }] of Object.entries(ART)) {
    fs.writeFileSync(path.join(directory, name), paintPng(width, height, colorAt));
    console.log(`Wrote assets/sample/${name}`);
  }
}

main();
