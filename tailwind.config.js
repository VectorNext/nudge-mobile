const { hairlineWidth } = require('nativewind/theme');

/**
 * The colours come from global.css, which scripts/sync-tokens.js writes from the
 * portal theme. Each one is three sRGB channels, so an alpha value can be added.
 *
 * @param {string} name
 */
const color = (name) => `rgb(var(--${name}) / <alpha-value>)`;

/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class',
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}'],
  presets: [require('nativewind/preset')],
  theme: {
    /*
     * Each weight is its own Inter file, loaded in lib/theme/fonts.ts. A weight
     * class picks the file, because a phone does not find a weight inside a
     * family the way a browser does. There is no font-sans class for that reason.
     */
    fontFamily: {
      normal: ['Inter_400Regular'],
      medium: ['Inter_500Medium'],
      semibold: ['Inter_600SemiBold'],
      bold: ['Inter_700Bold'],
    },
    fontWeight: {},
    extend: {
      colors: {
        border: color('border'),
        input: color('input'),
        ring: color('ring'),
        background: color('background'),
        foreground: color('foreground'),
        primary: {
          DEFAULT: color('primary'),
          foreground: color('primary-foreground'),
        },
        secondary: {
          DEFAULT: color('secondary'),
          foreground: color('secondary-foreground'),
        },
        destructive: {
          DEFAULT: color('destructive'),
          foreground: color('destructive-foreground'),
        },
        success: {
          DEFAULT: color('success'),
          foreground: color('success-foreground'),
        },
        muted: {
          DEFAULT: color('muted'),
          foreground: color('muted-foreground'),
        },
        accent: {
          DEFAULT: color('accent'),
          foreground: color('accent-foreground'),
        },
        popover: {
          DEFAULT: color('popover'),
          foreground: color('popover-foreground'),
        },
        card: {
          DEFAULT: color('card'),
          foreground: color('card-foreground'),
        },
      },
      borderRadius: {
        lg: 'var(--radius)',
        md: 'calc(var(--radius) - 2px)',
        sm: 'calc(var(--radius) - 4px)',
      },
      borderWidth: {
        hairline: hairlineWidth(),
      },
    },
  },
  future: {
    hoverOnlyWhenSupported: true,
  },
  plugins: [require('tailwindcss-animate')],
};
