/*
 * This test is JavaScript because it runs the token script with Node, and the
 * app's TypeScript settings have no Node types.
 */
const { spawnSync } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const { nativeRadius, radius, resolveScheme, THEME } = require('../lib/theme/tokens');
const { OUTPUTS, convertColor } = require('../scripts/sync-tokens.js');
const nudgeTokens = require('../tokens/nudge.tokens.json');
const portalTheme = require('../tokens/portal-theme.json');

const root = path.resolve(__dirname, '..');
const script = path.join(root, 'scripts/sync-tokens.js');

/**
 * A stand-in for a nudge-web checkout, written from the snapshots in this
 * repository, so the check can be run against a portal that has not changed
 * and one that has.
 *
 * @param {{ theme?: (css: string) => string, tokens?: (json: string) => string, schema?: (json: string) => string }} change
 * @returns {string} the directory
 */
function writePortal(change) {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'nudge-web-'));
  const declarations = (/** @type {Record<string, { oklch: string }>} */ colors) =>
    Object.entries(colors)
      .map(([name, color]) => `    --${name}: ${color.oklch};`)
      .join('\n');
  const css = `:root {\n${declarations(portalTheme.light)}\n    --radius: ${portalTheme.radius};\n}\n\n.dark {\n${declarations(portalTheme.dark)}\n}\n`;
  const copy = (/** @type {string} */ name) =>
    fs.readFileSync(path.join(root, 'tokens', name), 'utf8');

  fs.mkdirSync(path.join(directory, 'resources/css'), { recursive: true });
  fs.mkdirSync(path.join(directory, 'resources/schemas'), { recursive: true });
  fs.writeFileSync(path.join(directory, 'resources/css/app.css'), (change.theme ?? String)(css));
  fs.writeFileSync(
    path.join(directory, 'resources/schemas/nudge.tokens.json'),
    (change.tokens ?? String)(copy('nudge.tokens.json'))
  );
  fs.writeFileSync(
    path.join(directory, 'resources/schemas/nudge.schema.json'),
    (change.schema ?? String)(copy('nudge.schema.json'))
  );

  return directory;
}

/** @param {string} portal */
function check(portal) {
  const result = spawnSync(process.execPath, [script, '--check'], {
    env: { ...process.env, NUDGE_WEB_DIR: portal },
    encoding: 'utf8',
  });

  return { status: result.status, output: `${result.stdout}${result.stderr}` };
}

describe('the colours the app draws with', () => {
  it.each(['light', 'dark'])('use the portal snapshot for every %s native colour', (scheme) => {
    for (const [name, color] of Object.entries(THEME[scheme])) {
      const key = name.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`);
      expect(color).toBe(portalTheme[scheme][key].hex);
    }
  });

  it('convert from oklch to the sRGB a phone can draw', () => {
    expect(convertColor('oklch(1 0 0)')).toMatchObject({
      hex: '#ffffff',
      rgb: '255 255 255',
      inGamut: true,
    });
    expect(convertColor('oklch(0 0 0)')).toMatchObject({ hex: '#000000', inGamut: true });
  });

  it('refuse a colour that is not written in oklch', () => {
    expect(() => convertColor('#005a5b')).toThrow('Only oklch');
  });

  it('keep the nudge primary colour the same as the portal’s', () => {
    expect(nudgeTokens.textColors.primary).toBe(portalTheme.light.primary.hex);
    expect(nudgeTokens.backgrounds.primary).toBe(portalTheme.light.primary.hex);
  });
});

describe('the native theme', () => {
  it('uses logical units for the portal radius', () => {
    expect(nativeRadius('0.5rem')).toBe(8);
    expect(nativeRadius('10px')).toBe(10);
    expect(radius.lg).toBe(nativeRadius(portalTheme.radius));
  });

  it.each(['', '-1px', '1em', '8', '25%'])('rejects an unsupported radius "%s"', (value) => {
    expect(() => nativeRadius(value)).toThrow('Unsupported portal radius');
  });

  it.each([
    ['system', 'dark', 'dark'],
    ['system', 'light', 'light'],
    ['system', null, 'light'],
    ['system', undefined, 'light'],
    ['light', 'dark', 'light'],
    ['dark', 'light', 'dark'],
  ])('resolves %s when the device reports %s', (appearance, system, expected) => {
    expect(resolveScheme(appearance, system)).toBe(expected);
  });
});

describe('the token check', () => {
  it('only produces the three JSON snapshots', () => {
    expect(Object.values(OUTPUTS).sort()).toEqual([
      'tokens/nudge.schema.json',
      'tokens/nudge.tokens.json',
      'tokens/portal-theme.json',
    ]);
  });

  it('passes while the portal matches the snapshots', () => {
    expect(check(writePortal({}))).toMatchObject({ status: 0 });
  });

  it('fails and names the file when a portal colour changes', () => {
    const portal = writePortal({
      theme: (css) => css.replace(portalTheme.light.primary.oklch, 'oklch(0.5 0.1 20)'),
    });

    const result = check(portal);

    expect(result.status).toBe(1);
    expect(result.output).toContain('tokens/portal-theme.json');
    expect(result.output).not.toContain('tokens/nudge.');
  });

  it('detects changes to the portal radius', () => {
    const portal = writePortal({ theme: (css) => css.replace(portalTheme.radius, '1.25rem') });
    const result = check(portal);
    expect(result.status).toBe(1);
    expect(result.output).toContain('tokens/portal-theme.json');
  });

  it('detects changes to the nudge schema', () => {
    const result = check(writePortal({ schema: (json) => `${json}\n` }));
    expect(result.status).toBe(1);
    expect(result.output).toContain('tokens/nudge.schema.json');
    expect(result.output).not.toContain('tokens/portal-theme.json');
  });

  it('fails and names the file when a nudge token changes', () => {
    const portal = writePortal({
      tokens: (json) => json.replace('"blockGap": 12', '"blockGap": 20'),
    });

    const result = check(portal);

    expect(result.status).toBe(1);
    expect(result.output).toContain('tokens/nudge.tokens.json');
    expect(result.output).not.toContain('tokens/portal-theme.json');
  });

  it('changes no file when it fails', () => {
    const before = fs.readFileSync(path.join(root, 'tokens/nudge.tokens.json'), 'utf8');

    check(writePortal({ tokens: (json) => json.replace('"blockGap": 12', '"blockGap": 20') }));

    expect(fs.readFileSync(path.join(root, 'tokens/nudge.tokens.json'), 'utf8')).toBe(before);
  });

  it('fails when the portal cannot be found', () => {
    const result = check(path.join(os.tmpdir(), 'no-nudge-web-here'));

    expect(result.status).toBe(1);
    expect(result.output).toContain('Set NUDGE_WEB_DIR');
  });
});
