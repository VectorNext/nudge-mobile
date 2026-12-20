/**
 * Copies the design tokens the app shares with nudge-web into this repository.
 *
 *   node scripts/sync-tokens.js          writes the three JSON snapshots
 *   node scripts/sync-tokens.js --check  fails when nudge-web has moved on
 *
 * The portal theme is written in oklch, which React Native cannot read, so each
 * colour is converted to sRGB here. The nudge tokens and the nudge schema are
 * copied as they are. The app bundles the snapshots and never reads nudge-web
 * at build time.
 */
const fs = require('node:fs');
const path = require('node:path');

const mobileRoot = path.resolve(__dirname, '..');

const SOURCES = {
  theme: 'resources/css/app.css',
  nudgeTokens: 'resources/schemas/nudge.tokens.json',
  nudgeSchema: 'resources/schemas/nudge.schema.json',
};

const OUTPUTS = {
  theme: 'tokens/portal-theme.json',
  nudgeTokens: 'tokens/nudge.tokens.json',
  nudgeSchema: 'tokens/nudge.schema.json',
};

/** How far outside sRGB a channel may fall before the colour is reported. */
const GAMUT_TOLERANCE = 0.002;

function webRoot() {
  return path.resolve(mobileRoot, process.env.NUDGE_WEB_DIR ?? '../nudge-web');
}

/**
 * @param {string} value for example "oklch(0.42 0.08 195)"
 * @returns {{ l: number, c: number, h: number } | null}
 */
function parseOklch(value) {
  const match = /^oklch\(\s*([\d.]+)(%?)\s+([\d.]+)\s+([\d.]+)\s*\)$/.exec(value.trim());

  if (!match) {
    return null;
  }

  const lightness = Number(match[1]);

  return {
    l: match[2] === '%' ? lightness / 100 : lightness,
    c: Number(match[3]),
    h: Number(match[4]),
  };
}

/**
 * Converts oklch to gamma-encoded sRGB channels between 0 and 1, before clamping.
 *
 * @param {{ l: number, c: number, h: number }} color
 * @returns {[number, number, number]}
 */
function oklchToSrgb({ l, c, h }) {
  const hue = (h * Math.PI) / 180;
  const a = c * Math.cos(hue);
  const b = c * Math.sin(hue);

  const long = (l + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const medium = (l - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const short = (l - 0.0894841775 * a - 1.291485548 * b) ** 3;

  const linear = [
    4.0767416621 * long - 3.3077115913 * medium + 0.2309699292 * short,
    -1.2684380046 * long + 2.6097574011 * medium - 0.3413193965 * short,
    -0.0041960863 * long - 0.7034186147 * medium + 1.707614701 * short,
  ];

  return /** @type {[number, number, number]} */ (
    linear.map((channel) =>
      channel <= 0.0031308 ? 12.92 * channel : 1.055 * channel ** (1 / 2.4) - 0.055
    )
  );
}

/**
 * @param {string} value an oklch() colour
 * @returns {{ oklch: string, hex: string, rgb: string, inGamut: boolean }}
 */
function convertColor(value) {
  const parsed = parseOklch(value);

  if (!parsed) {
    throw new Error(`Cannot read the colour "${value}". Only oklch(L C H) is supported.`);
  }

  const channels = oklchToSrgb(parsed);
  const inGamut = channels.every(
    (channel) => channel >= -GAMUT_TOLERANCE && channel <= 1 + GAMUT_TOLERANCE
  );
  const bytes = channels.map((channel) => Math.round(Math.min(1, Math.max(0, channel)) * 255));

  return {
    oklch: value.trim(),
    hex: `#${bytes.map((byte) => byte.toString(16).padStart(2, '0')).join('')}`,
    rgb: bytes.join(' '),
    inGamut,
  };
}

/**
 * Reads the custom properties declared in one rule of the portal stylesheet.
 *
 * @param {string} css
 * @param {string} selector ":root" or ".dark"
 * @returns {Record<string, string>}
 */
function readCustomProperties(css, selector) {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const rule = new RegExp(`(?:^|\\n)${escaped}\\s*\\{([^}]*)\\}`).exec(css);

  if (!rule) {
    throw new Error(`The portal stylesheet has no "${selector}" rule.`);
  }

  /** @type {Record<string, string>} */
  const properties = {};

  for (const declaration of rule[1].matchAll(/--([\w-]+)\s*:\s*([^;]+);/g)) {
    properties[declaration[1]] = declaration[2].trim();
  }

  return properties;
}

/**
 * @param {string} css the contents of nudge-web/resources/css/app.css
 */
function buildPortalTheme(css) {
  const light = readCustomProperties(css, ':root');
  const dark = readCustomProperties(css, '.dark');
  const { radius, ...lightColors } = light;

  if (!radius) {
    throw new Error('The portal stylesheet has no --radius.');
  }

  const convertAll = (/** @type {Record<string, string>} */ properties) =>
    Object.fromEntries(
      Object.entries(properties).map(([name, value]) => [name, convertColor(value)])
    );

  return {
    source: `nudge-web/${SOURCES.theme}`,
    radius,
    light: convertAll(lightColors),
    dark: convertAll(dark),
  };
}

/**
 * @param {string} root the nudge-web checkout
 * @returns {Record<keyof typeof OUTPUTS, string>}
 */
function buildOutputs(root) {
  const read = (/** @type {string} */ relative) => {
    const file = path.join(root, relative);

    if (!fs.existsSync(file)) {
      throw new Error(
        `Cannot find ${file}. Set NUDGE_WEB_DIR to the nudge-web checkout and run this again.`
      );
    }

    return fs.readFileSync(file, 'utf8');
  };

  const theme = buildPortalTheme(read(SOURCES.theme));

  return {
    theme: `${JSON.stringify(theme, null, 2)}\n`,
    nudgeTokens: read(SOURCES.nudgeTokens),
    nudgeSchema: read(SOURCES.nudgeSchema),
  };
}

function main() {
  const check = process.argv.includes('--check');
  const outputs = buildOutputs(webRoot());
  const drifted = [];

  for (const [key, contents] of Object.entries(outputs)) {
    const relative = OUTPUTS[/** @type {keyof typeof OUTPUTS} */ (key)];
    const file = path.join(mobileRoot, relative);
    const current = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : null;

    if (current === contents) {
      continue;
    }

    drifted.push(relative);

    if (!check) {
      fs.mkdirSync(path.dirname(file), { recursive: true });
      fs.writeFileSync(file, contents);
    }
  }

  const theme = JSON.parse(outputs.theme);
  const outOfGamut = ['light', 'dark'].flatMap((scheme) =>
    Object.entries(theme[scheme])
      .filter(([, color]) => !color.inGamut)
      .map(([name]) => `${scheme} --${name}`)
  );

  if (outOfGamut.length > 0) {
    console.warn(
      `Clamped to sRGB, so the app will not match the portal exactly: ${outOfGamut.join(', ')}`
    );
  }

  if (drifted.length === 0) {
    console.log('The tokens match nudge-web.');
    return;
  }

  if (check) {
    console.error(`Out of date with nudge-web: ${drifted.join(', ')}`);
    console.error('Run "npm run tokens:sync", then check what the change means for the app.');
    process.exitCode = 1;
    return;
  }

  console.log(`Updated ${drifted.join(', ')}`);
}

if (require.main === module) {
  try {
    main();
  } catch (error) {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
  }
}

module.exports = {
  OUTPUTS,
  buildPortalTheme,
  convertColor,
  oklchToSrgb,
  parseOklch,
  readCustomProperties,
};
