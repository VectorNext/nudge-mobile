import type { ImageStyle, TextStyle, ViewStyle } from 'react-native';

import type {
  BlockWidth,
  BorderWidth,
  ColumnBlock,
  ColumnsBlock,
  GroupBackground,
  GroupBlock,
  HeadingLevel,
  ImageBlock,
  Spacing,
  TextAlign,
  TextColor,
  TextSize,
} from '@/lib/nudges/types';
import { FONT_FAMILY, fontFamilyForWeight } from '@/lib/theme/fonts';
import tokens from '@/tokens/nudge.tokens.json';

/**
 * The style of each block, worked out from tokens/nudge.tokens.json.
 *
 * This is the native half of nudge-web's
 * resources/js/components/nudges/editor/tokens.ts. Each function here has the
 * same name and the same rule as the one there. Where CSS and a phone differ,
 * the comment says how.
 *
 * Every colour is the author's, from the token file. None follows the app's
 * light or dark theme, so a nudge looks the same in both.
 */
export const nudgeTokens = tokens;

const headingLevels = tokens.heading as Record<
  string,
  { fontSize: number; lineHeight: number; fontWeight: number }
>;

export const canvasStyle: ViewStyle = {
  padding: tokens.canvas.padding,
  gap: tokens.canvas.blockGap,
  backgroundColor: tokens.backgrounds.default,
};

/**
 * Where a block sits across its container.
 *
 * `inlinePad` is the side padding of the container. A full-width block is
 * pulled out by that much on each side, so it reaches the container's edges.
 * CSS carries the number in `--nudge-inline-pad`. Here the renderer passes it.
 */
export function blockFrameStyle(width: BlockWidth | undefined, inlinePad: number): ViewStyle {
  if (width === 'fullwidth') {
    return { alignSelf: 'stretch', marginHorizontal: -inlinePad };
  }

  if (width === undefined || tokens.width[width] === 1) {
    return { alignSelf: 'stretch' };
  }

  return { width: `${tokens.width[width] * 100}%`, alignSelf: 'center' };
}

/** A colour name as a colour, or undefined for `none`, which takes the colour around it. */
export function textColor(color: TextColor | undefined): string | undefined {
  return color === undefined || color === 'none' ? undefined : tokens.textColors[color];
}

export function backgroundColor(background: GroupBackground | undefined): string | undefined {
  return background === undefined || background === 'none'
    ? undefined
    : tokens.backgrounds[background];
}

export const spacing = (value: Spacing): number => tokens.spacing[value];

function textAlign(align: TextAlign | undefined): TextAlign {
  return align === undefined ? 'left' : align;
}

/**
 * The size and the line height follow the phone's text size setting, because
 * React Native scales both. No height is fixed.
 */
export function headingStyle(
  level: HeadingLevel,
  color: string,
  align: TextAlign | undefined
): TextStyle {
  const scale = headingLevels[String(level)];

  return {
    color,
    textAlign: textAlign(align),
    fontFamily: fontFamilyForWeight(scale.fontWeight),
    fontSize: scale.fontSize,
    lineHeight: scale.lineHeight,
  };
}

export function paragraphStyle(
  size: TextSize,
  color: string,
  align: TextAlign | undefined
): TextStyle {
  const scale = tokens.paragraph[size];

  return {
    color,
    textAlign: textAlign(align),
    fontFamily: FONT_FAMILY.regular,
    fontSize: scale.fontSize,
    lineHeight: scale.lineHeight,
  };
}

/** The Inter file for a run. There is no medium italic, so bold and italic are the four choices. */
export function runFontFamily(bold: boolean | undefined, italic: boolean | undefined): string {
  if (bold) {
    return italic ? FONT_FAMILY.boldItalic : FONT_FAMILY.bold;
  }

  return italic ? FONT_FAMILY.italic : FONT_FAMILY.regular;
}

/** A border is drawn only when it has both a colour and a thickness. */
export function borderStyle(
  color: TextColor | undefined,
  width: BorderWidth | undefined
): ViewStyle {
  const borderColor = textColor(color);

  if (borderColor === undefined || width === undefined || width === 'none') {
    return {};
  }

  return { borderWidth: tokens.borderWidth[width], borderColor };
}

/**
 * The minimum height of a group, as a share of the screen.
 *
 * The portal's preview uses the height of the phone it draws, 874. The app
 * uses the height of the phone it is on, so "screen" fills this screen.
 */
export function groupMinHeight(
  minHeight: GroupBlock['minHeight'],
  screenHeight: number
): number | undefined {
  const fraction = tokens.group.minHeight[minHeight];

  return fraction === 0 ? undefined : screenHeight * fraction;
}

export function groupStyle(block: GroupBlock, screenHeight: number): ViewStyle {
  return {
    gap: tokens.canvas.blockGap,
    padding: tokens.group.padding,
    borderRadius: tokens.group.radius[block.radius],
    backgroundColor: backgroundColor(block.background),
    minHeight: groupMinHeight(block.minHeight, screenHeight),
    ...borderStyle(block.borderColor, block.borderWidth),
  };
}

/** Columns sit side by side at equal widths, on every screen. They never stack. */
export function columnsStyle(block: ColumnsBlock): ViewStyle {
  return {
    flexDirection: 'row',
    alignItems: 'stretch',
    gap: spacing(block.gap),
    padding: spacing(block.padding ?? 'none'),
    backgroundColor: backgroundColor(block.background),
    ...borderStyle(block.borderColor, block.borderWidth),
  };
}

export function columnStyle(block: ColumnBlock): ViewStyle {
  return {
    // Equal shares of the row, whatever each column holds.
    flexGrow: 1,
    flexShrink: 1,
    flexBasis: 0,
    minWidth: 0,
    gap: tokens.canvas.blockGap,
    padding: spacing(block.padding),
    borderRadius: tokens.group.radius[block.radius],
    backgroundColor: backgroundColor(block.background),
    ...borderStyle(block.borderColor, block.borderWidth),
  };
}

/** The frame has the chosen shape, border included, and clips the picture to its corners. */
export function imageFrameStyle(block: ImageBlock): ViewStyle {
  const ratio = tokens.aspectRatio[block.aspect];

  return {
    overflow: 'hidden',
    borderRadius: tokens.group.radius[block.radius],
    ...(typeof ratio === 'number' ? { aspectRatio: ratio } : {}),
    ...borderStyle(block.borderColor, block.borderWidth),
  };
}

/**
 * The picture fills a frame that has a shape, and is cropped to it. With an
 * aspect of `none` it keeps the shape of the file.
 */
export function imageStyle(
  block: ImageBlock,
  natural: { width: number; height: number }
): ImageStyle {
  return block.aspect === 'none'
    ? { width: '100%', aspectRatio: natural.width / natural.height }
    : { width: '100%', height: '100%' };
}
