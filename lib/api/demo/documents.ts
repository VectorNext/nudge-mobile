import type {
  ColumnBlock,
  ColumnChildBlock,
  ColumnsBlock,
  GroupBlock,
  HeadingBlock,
  HeadingLevel,
  ImageBlock,
  NudgeBlock,
  NudgeDocument,
  SeparatorBlock,
  TextBlock,
  TextRun,
} from '@/lib/nudges/types';

/**
 * Short ways to write a sample nudge document. Each call gives the block the
 * next id in its document, and the defaults the portal's editor starts a
 * block with.
 */
export type DocumentBuilder = {
  heading: (
    level: HeadingLevel,
    text: string,
    options?: Partial<Pick<HeadingBlock, 'color' | 'width' | 'align'>>
  ) => HeadingBlock;
  text: (
    content: (string | TextRun)[],
    options?: Partial<Pick<TextBlock, 'size' | 'color' | 'width' | 'align'>>
  ) => TextBlock;
  separator: (options?: Partial<Pick<SeparatorBlock, 'background' | 'margin'>>) => SeparatorBlock;
  image: (
    media: string,
    options?: Partial<Omit<ImageBlock, 'id' | 'type' | 'media'>>
  ) => ImageBlock;
  group: (
    blocks: NudgeBlock[],
    options?: Partial<Omit<GroupBlock, 'id' | 'type' | 'blocks'>>
  ) => GroupBlock;
  columns: (
    columns: ColumnBlock[],
    options?: Partial<Omit<ColumnsBlock, 'id' | 'type' | 'columns'>>
  ) => ColumnsBlock;
  column: (
    blocks: ColumnChildBlock[],
    options?: Partial<Omit<ColumnBlock, 'id' | 'type' | 'blocks'>>
  ) => ColumnBlock;
};

export function nudgeDocument(build: (block: DocumentBuilder) => NudgeBlock[]): NudgeDocument {
  let count = 0;
  const id = () => `b${++count}`;

  const builder: DocumentBuilder = {
    heading: (level, text, options) => ({
      id: id(),
      type: 'heading',
      level,
      color: 'default',
      width: 'default',
      text,
      ...options,
    }),
    text: (content, options) => ({
      id: id(),
      type: 'text',
      size: 'md',
      color: 'default',
      width: 'default',
      content: content.map((run) => (typeof run === 'string' ? { text: run } : run)),
      ...options,
    }),
    separator: (options) => ({
      id: id(),
      type: 'separator',
      background: 'muted',
      margin: 'sm',
      ...options,
    }),
    image: (media, options) => ({
      id: id(),
      type: 'image',
      media,
      width: 'default',
      aspect: 'none',
      radius: 'none',
      description: '',
      decorative: false,
      ...options,
    }),
    group: (blocks, options) => ({
      id: id(),
      type: 'group',
      background: 'muted',
      minHeight: 'auto',
      width: 'default',
      radius: 'md',
      ...options,
      blocks,
    }),
    columns: (columns, options) => ({
      id: id(),
      type: 'columns',
      width: 'default',
      gap: 'sm',
      ...options,
      columns,
    }),
    column: (blocks, options) => ({
      id: id(),
      type: 'column',
      background: 'none',
      radius: 'none',
      padding: 'none',
      ...options,
      blocks,
    }),
  };

  return { schema_version: 1, blocks: build(builder) };
}
