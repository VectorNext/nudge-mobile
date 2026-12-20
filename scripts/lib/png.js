const zlib = require('node:zlib');

/**
 * Writes a PNG file without an image library.
 *
 * @param {number} width
 * @param {number} height
 * @param {Buffer} rgba four bytes a pixel, row by row
 * @param {boolean} opaque Writes no alpha channel. The App Store rejects an icon that has one.
 * @returns {Buffer}
 */
function encodePng(width, height, rgba, opaque) {
  const chunk = (/** @type {string} */ type, /** @type {Buffer} */ data) => {
    const body = Buffer.concat([Buffer.from(type, 'ascii'), data]);
    const length = Buffer.alloc(4);
    const checksum = Buffer.alloc(4);

    length.writeUInt32BE(data.length);
    checksum.writeUInt32BE(zlib.crc32(body) >>> 0);

    return Buffer.concat([length, body, checksum]);
  };

  const header = Buffer.alloc(13);

  header.writeUInt32BE(width, 0);
  header.writeUInt32BE(height, 4);
  header[8] = 8; // bits per channel
  header[9] = opaque ? 2 : 6; // red, green, blue, and alpha unless opaque

  const channels = opaque ? 3 : 4;
  const stride = width * channels + 1; // each row starts with a filter byte, left at zero
  const rows = Buffer.alloc(stride * height);

  for (let row = 0; row < height; row++) {
    for (let column = 0; column < width; column++) {
      const from = (row * width + column) * 4;

      rgba.copy(rows, row * stride + 1 + column * channels, from, from + channels);
    }
  }

  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', header),
    chunk('IDAT', zlib.deflateSync(rows, { level: 9 })),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

/**
 * Paints an opaque image from a function that gives the colour at a point.
 * Each pixel is sampled nine times, which smooths every edge.
 *
 * @param {number} width
 * @param {number} height
 * @param {(x: number, y: number) => number[]} colorAt red, green, and blue from 0 to 255
 * @returns {Buffer} a PNG file
 */
function paintPng(width, height, colorAt) {
  const pixels = Buffer.alloc(width * height * 4);
  const offsets = [1 / 6, 1 / 2, 5 / 6];

  for (let row = 0; row < height; row++) {
    for (let column = 0; column < width; column++) {
      const sum = [0, 0, 0];

      for (const offsetY of offsets) {
        for (const offsetX of offsets) {
          const color = colorAt(column + offsetX, row + offsetY);

          sum[0] += color[0];
          sum[1] += color[1];
          sum[2] += color[2];
        }
      }

      const base = (row * width + column) * 4;

      pixels[base] = Math.round(sum[0] / 9);
      pixels[base + 1] = Math.round(sum[1] / 9);
      pixels[base + 2] = Math.round(sum[2] / 9);
      pixels[base + 3] = 255;
    }
  }

  return encodePng(width, height, pixels, true);
}

module.exports = { encodePng, paintPng };
