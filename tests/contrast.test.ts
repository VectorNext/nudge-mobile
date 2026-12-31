import { nudges } from '@/lib/api/demo/fixtures';
import { backgroundColor, nudgeTokens, textColor } from '@/lib/nudges/layout';
import type { ColumnChildBlock, NudgeBlock } from '@/lib/nudges/types';
import portalTheme from '@/tokens/portal-theme.json';

import { contrast } from './support/contrast';

type ThemeColor = keyof typeof portalTheme.light;

/** Text needs 4.5 to 1. The edge of a control and a meaningful icon need 3 to 1. */
const TEXT = 4.5;
const NOT_TEXT = 3;

/**
 * The pairs the app draws, as [what is drawn, what is behind it, the least it needs].
 * A new pair in a component belongs here.
 */
const PAIRS: [ThemeColor, ThemeColor, number][] = [
  ['foreground', 'background', TEXT],
  ['foreground', 'card', TEXT],
  ['foreground', 'muted', TEXT],
  ['foreground', 'accent', TEXT],
  ['muted-foreground', 'background', TEXT],
  ['muted-foreground', 'card', TEXT],
  ['muted-foreground', 'muted', TEXT],
  ['primary', 'background', TEXT],
  ['primary', 'card', TEXT],
  ['primary', 'accent', TEXT],
  ['primary-foreground', 'primary', TEXT],
  ['secondary-foreground', 'secondary', TEXT],
  ['success-foreground', 'success', TEXT],
  ['popover-foreground', 'popover', TEXT],
  ['accent-foreground', 'accent', TEXT],
  // The keyboard focus outline on controls and reader menu items.
  ['ring', 'background', NOT_TEXT],
  ['ring', 'card', NOT_TEXT],
  ['ring', 'popover', NOT_TEXT],
  ['ring', 'accent', NOT_TEXT],
  // Red text is drawn on a card in an alert, and on a profile field error.
  ['destructive-foreground', 'card', TEXT],
  ['destructive-foreground', 'background', TEXT],
  // The edge of an input, a checkbox, a radio button, a filter, and an unchecked switch.
  ['muted-foreground', 'card', NOT_TEXT],
  ['muted-foreground', 'background', NOT_TEXT],
  ['primary', 'card', NOT_TEXT],
  ['primary', 'background', NOT_TEXT],
];

describe.each(['light', 'dark'] as const)('the %s theme', (scheme) => {
  const theme = portalTheme[scheme];

  it.each(PAIRS)('draws %s on %s at %d to 1 or more', (drawn, behind, least) => {
    expect(contrast(theme[drawn].hex, theme[behind].hex)).toBeGreaterThanOrEqual(least);
  });

  it('draws white on a destructive button at 4.5 to 1 or more', () => {
    expect(contrast('#ffffff', theme.destructive.hex)).toBeGreaterThanOrEqual(TEXT);
  });
});

/** Each heading and paragraph in a document, with the colours it ends up drawn in. */
function textPairs(
  blocks: (NudgeBlock | ColumnChildBlock)[],
  inherited: string,
  behind: string
): { id: string; color: string; behind: string }[] {
  return blocks.flatMap((block) => {
    if (block.type === 'heading' || block.type === 'text') {
      return [{ id: block.id, color: textColor(block.color) ?? inherited, behind }];
    }

    if (block.type === 'group') {
      return textPairs(
        block.blocks,
        textColor(block.color) ?? inherited,
        backgroundColor(block.background) ?? behind
      );
    }

    if (block.type === 'columns') {
      const color = textColor(block.color) ?? inherited;
      const background = backgroundColor(block.background) ?? behind;

      return block.columns.flatMap((column) =>
        textPairs(
          column.blocks,
          textColor(column.color) ?? color,
          backgroundColor(column.background) ?? background
        )
      );
    }

    return [];
  });
}

describe('the sample nudges', () => {
  it.each(nudges.map((nudge) => [nudge.title, nudge] as const))(
    '“%s” draws every heading and paragraph at 4.5 to 1 or more',
    (_, nudge) => {
      const pairs = textPairs(
        nudge.content.blocks,
        nudgeTokens.textColors.default,
        nudgeTokens.backgrounds.default
      );

      expect(pairs.length).toBeGreaterThan(0);
      expect(pairs.filter((pair) => contrast(pair.color, pair.behind) < TEXT)).toEqual([]);
    }
  );

  it('would be caught using muted text on a muted background, which is 4.35 to 1', () => {
    expect(contrast(nudgeTokens.textColors.muted, nudgeTokens.backgrounds.muted)).toBeLessThan(
      TEXT
    );
  });
});
