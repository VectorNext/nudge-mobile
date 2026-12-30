/**
 * The nudge document, `schema_version: 1`.
 *
 * These types follow tokens/nudge.schema.json, the snapshot of
 * nudge-web/resources/schemas/nudge.schema.json, and match
 * resources/js/types/nudge.ts there. When `npm run tokens:check` reports that
 * the schema changed, change these and the renderer together.
 */
export type TextRun = {
  text: string;
  bold?: boolean;
  italic?: boolean;
  href?: string;
};

export type TextColor = 'none' | 'default' | 'muted' | 'brand' | 'primary' | 'inverse';

export type TextAlign = 'left' | 'center' | 'right';

export type TextSize = 'sm' | 'md' | 'lg';

export type ContentWidth = 'compact' | 'default';

export type BlockWidth = ContentWidth | 'fullwidth';

export type GroupRadius = 'none' | 'xs' | 'sm' | 'md' | 'lg';

export type Spacing = 'none' | 'xs' | 'sm' | 'md' | 'lg';

export type HeadingLevel = 1 | 2 | 3 | 4 | 5 | 6;

export type GroupBackground = 'none' | 'default' | 'muted' | 'brand' | 'primary';

export type GroupMinHeight = 'auto' | 'half' | 'screen';

export type AspectRatio = 'none' | '1:1' | '4:5' | '4:3' | '3:2' | '16:9' | '3:1';

export type BorderWidth = 'none' | 'xs' | 'sm' | 'md' | 'lg';

export type HeadingBlock = {
  id: string;
  type: 'heading';
  level: HeadingLevel;
  color: TextColor;
  width: ContentWidth;
  align?: TextAlign;
  text: string;
};

export type TextBlock = {
  id: string;
  type: 'text';
  size: TextSize;
  color: TextColor;
  width: ContentWidth;
  align?: TextAlign;
  content: TextRun[];
};

export type SeparatorBlock = {
  id: string;
  type: 'separator';
  background: GroupBackground;
  margin: Spacing;
};

export type ImageBlock = {
  id: string;
  type: 'image';
  media: string;
  width: BlockWidth;
  aspect: AspectRatio;
  radius: GroupRadius;
  borderColor?: TextColor;
  borderWidth?: BorderWidth;
  description?: string;
  decorative?: boolean;
};

export type GroupBlock = {
  id: string;
  type: 'group';
  background: GroupBackground;
  color?: TextColor;
  minHeight: GroupMinHeight;
  width: BlockWidth;
  radius: GroupRadius;
  borderColor?: TextColor;
  borderWidth?: BorderWidth;
  blocks: NudgeBlock[];
};

/** A column holds any block except another columns block. */
export type ColumnChildBlock = HeadingBlock | TextBlock | SeparatorBlock | ImageBlock | GroupBlock;

export type ColumnBlock = {
  id: string;
  type: 'column';
  background: GroupBackground;
  color?: TextColor;
  radius: GroupRadius;
  padding: Spacing;
  borderColor?: TextColor;
  borderWidth?: BorderWidth;
  blocks: ColumnChildBlock[];
};

export type ColumnsBlock = {
  id: string;
  type: 'columns';
  width: BlockWidth;
  background?: GroupBackground;
  color?: TextColor;
  padding?: Spacing;
  gap: Spacing;
  borderColor?: TextColor;
  borderWidth?: BorderWidth;
  columns: ColumnBlock[];
};

export type NudgeBlock =
  | HeadingBlock
  | TextBlock
  | SeparatorBlock
  | ImageBlock
  | GroupBlock
  | ColumnsBlock;

export type NudgeDocument = {
  schema_version: 1;
  blocks: NudgeBlock[];
};
