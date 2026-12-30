import { createContext, useContext, useState } from 'react';
import { Image, Text, useWindowDimensions, View } from 'react-native';

import type { NudgeMedia } from '@/lib/api/types';
import {
  blockFrameStyle,
  canvasStyle,
  columnsStyle,
  columnStyle,
  groupStyle,
  headingStyle,
  imageFrameStyle,
  imageStyle,
  nudgeTokens,
  paragraphStyle,
  runFontFamily,
  spacing,
  backgroundColor,
  textColor,
} from '@/lib/nudges/layout';
import { linkHost, openNudgeLink } from '@/lib/nudges/links';
import type {
  ColumnBlock,
  ColumnsBlock,
  GroupBlock,
  HeadingBlock,
  ImageBlock,
  NudgeBlock,
  NudgeDocument,
  SeparatorBlock,
  TextBlock,
} from '@/lib/nudges/types';

/**
 * What a block takes from the container it is in: the text colour a `none`
 * resolves to, and the side padding a full-width block reaches across.
 */
type Surroundings = {
  color: string;
  inlinePad: number;
};

const SurroundingsContext = createContext<Surroundings>({
  color: nudgeTokens.textColors.default,
  inlinePad: nudgeTokens.canvas.padding,
});

const MediaContext = createContext<Record<string, NudgeMedia>>({});

/**
 * Draws a nudge document with native views.
 *
 * It follows nudge-web's nudge-renderer.tsx block for block, and takes every
 * size and colour from the token snapshot, so a nudge looks here as it does
 * in the portal's preview. The colours are the author's and do not change
 * with the app's theme.
 *
 * It handles `schema_version: 1`. A block type this build does not know is
 * left out.
 */
export function NudgeRenderer({
  content,
  media,
}: {
  content: NudgeDocument;
  media: Record<string, NudgeMedia>;
}) {
  return (
    <MediaContext.Provider value={media}>
      <View style={canvasStyle}>
        <Blocks blocks={content.blocks} />
      </View>
    </MediaContext.Provider>
  );
}

function Blocks({ blocks }: { blocks: NudgeBlock[] }) {
  const { inlinePad } = useContext(SurroundingsContext);

  return blocks.map((block) => (
    <View key={block.id} style={blockFrameStyle('width' in block ? block.width : undefined, inlinePad)}>
      <Block block={block} />
    </View>
  ));
}

function Block({ block }: { block: NudgeBlock }) {
  switch (block.type) {
    case 'heading':
      return <Heading block={block} />;
    case 'text':
      return <Paragraph block={block} />;
    case 'separator':
      return <Separator block={block} />;
    case 'image':
      return <Picture block={block} />;
    case 'group':
      return <Group block={block} />;
    case 'columns':
      return <Columns block={block} />;
    default:
      return null;
  }
}

/** Gives the blocks inside a container its text colour and its side padding. */
function Inside({
  color,
  inlinePad,
  children,
}: {
  color: string | undefined;
  inlinePad: number;
  children: React.ReactNode;
}) {
  const outside = useContext(SurroundingsContext);

  return (
    <SurroundingsContext.Provider value={{ color: color ?? outside.color, inlinePad }}>
      {children}
    </SurroundingsContext.Provider>
  );
}

/**
 * A screen reader announces a heading as a heading. React Native has no way
 * to give the level on a phone, so the level is not announced.
 */
function Heading({ block }: { block: HeadingBlock }) {
  const { color } = useContext(SurroundingsContext);

  return (
    <Text
      accessibilityRole="header"
      style={headingStyle(block.level, textColor(block.color) ?? color, block.align)}>
      {block.text}
    </Text>
  );
}

/**
 * A link is underlined, because its colour is the paragraph's. A screen
 * reader is told it is a link and where it goes.
 */
function Paragraph({ block }: { block: TextBlock }) {
  const { color } = useContext(SurroundingsContext);

  return (
    <Text style={paragraphStyle(block.size, textColor(block.color) ?? color, block.align)}>
      {block.content.map((run, index) => {
        const host = run.href === undefined ? null : linkHost(run.href);
        const fontFamily = runFontFamily(run.bold, run.italic);

        if (run.href === undefined || host === null) {
          return (
            <Text key={index} style={{ fontFamily }}>
              {run.text}
            </Text>
          );
        }

        const href = run.href;

        return (
          <Text
            key={index}
            accessibilityRole="link"
            accessibilityHint={`Opens ${host} in your browser`}
            onPress={() => openNudgeLink(href)}
            style={{ fontFamily, textDecorationLine: 'underline' }}>
            {run.text}
          </Text>
        );
      })}
    </Text>
  );
}

function Separator({ block }: { block: SeparatorBlock }) {
  return (
    <View aria-hidden style={{ paddingVertical: spacing(block.margin) }}>
      <View style={{ height: 1, backgroundColor: backgroundColor(block.background) }} />
    </View>
  );
}

/**
 * A picture found by its media id. A decorative image is hidden from a
 * screen reader. Any other image is announced with its description. A file
 * name is never read out in place of one.
 */
function Picture({ block }: { block: ImageBlock }) {
  const picture = useContext(MediaContext)[block.media];
  const decorative = block.decorative === true;
  const description = block.description?.trim() ?? '';
  const [failed, setFailed] = useState(false);

  if (picture === undefined || failed) {
    return (
      <View
        style={[
          imageFrameStyle(block),
          {
            minHeight: 96,
            alignItems: 'center',
            justifyContent: 'center',
            paddingHorizontal: 16,
            backgroundColor: nudgeTokens.backgrounds.muted,
          },
        ]}>
        <Text style={paragraphStyle('sm', nudgeTokens.textColors.default, 'center')}>
          Image unavailable
        </Text>
      </View>
    );
  }

  return (
    <View
      accessible={!decorative}
      accessibilityRole={decorative ? undefined : 'image'}
      accessibilityLabel={
        decorative
          ? undefined
          : description === ''
            ? 'Image. No description was provided.'
            : description
      }
      aria-hidden={decorative}
      style={imageFrameStyle(block)}>
      <Image
        accessible={false}
        source={picture.source}
        resizeMode="cover"
        style={imageStyle(block, picture)}
        onError={() => setFailed(true)}
      />
    </View>
  );
}

function Group({ block }: { block: GroupBlock }) {
  const { height } = useWindowDimensions();

  return (
    <View style={groupStyle(block, height)}>
      <Inside color={textColor(block.color)} inlinePad={nudgeTokens.group.padding}>
        <Blocks blocks={block.blocks} />
      </Inside>
    </View>
  );
}

function Columns({ block }: { block: ColumnsBlock }) {
  return (
    <View style={columnsStyle(block)}>
      <Inside color={textColor(block.color)} inlinePad={spacing(block.padding ?? 'none')}>
        {block.columns.map((column) => (
          <Column key={column.id} block={column} />
        ))}
      </Inside>
    </View>
  );
}

function Column({ block }: { block: ColumnBlock }) {
  return (
    <View style={columnStyle(block)}>
      <Inside color={textColor(block.color)} inlinePad={spacing(block.padding)}>
        <Blocks blocks={block.blocks} />
      </Inside>
    </View>
  );
}
