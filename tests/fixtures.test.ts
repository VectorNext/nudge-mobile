import { channels, media, nudges, organisations, questions } from '@/lib/api/demo/fixtures';
import { linkHost } from '@/lib/nudges/links';
import type { NudgeBlock, NudgeDocument } from '@/lib/nudges/types';
import { isIconKey } from '@/lib/icon-keys';
import schema from '@/tokens/nudge.schema.json';

import { validate } from './support/json-schema';

/** Every block in a document, at any depth, columns included. */
function allBlocks(blocks: NudgeBlock[]): { id: string; type: string; block: NudgeBlock | null }[] {
  return blocks.flatMap((block) => {
    const self = { id: block.id, type: block.type, block };

    if (block.type === 'group') {
      return [self, ...allBlocks(block.blocks)];
    }

    if (block.type === 'columns') {
      return [
        self,
        ...block.columns.flatMap((column) => [
          { id: column.id, type: column.type, block: null },
          ...allBlocks(column.blocks),
        ]),
      ];
    }

    return [self];
  });
}

const valid: NudgeDocument = {
  schema_version: 1,
  blocks: [{ id: 'b1', type: 'heading', level: 2, color: 'default', width: 'default', text: 'Hello' }],
};

/** A columns block of two columns. The first column holds the given blocks. */
const columns = (id: string, inFirstColumn: unknown[]) => ({
  id,
  type: 'columns',
  width: 'default',
  gap: 'sm',
  columns: [inFirstColumn, []].map((blocks, index) => ({
    id: `${id}-column-${index}`,
    type: 'column',
    background: 'none',
    radius: 'none',
    padding: 'none',
    blocks,
  })),
});

describe('the schema check the tests rely on', () => {
  it('passes a valid document', () => {
    expect(validate(schema, valid)).toEqual([]);
  });

  it.each([
    ['another schema version', { ...valid, schema_version: 2 }],
    ['no blocks', { ...valid, blocks: [] }],
    ['a block type that does not exist', { ...valid, blocks: [{ id: 'b1', type: 'html', html: '<b>x</b>' }] }],
    ['a property the block does not have', { ...valid, blocks: [{ ...valid.blocks[0], onClick: 'x' }] }],
    ['a missing property', { ...valid, blocks: [{ id: 'b1', type: 'heading', level: 2, text: 'Hello' }] }],
    ['a heading level of seven', { ...valid, blocks: [{ ...valid.blocks[0], level: 7 }] }],
    ['a colour that is not a token', { ...valid, blocks: [{ ...valid.blocks[0], color: '#ff0000' }] }],
    [
      'a link that is not https',
      {
        ...valid,
        blocks: [
          {
            id: 'b1',
            type: 'text',
            size: 'md',
            color: 'default',
            width: 'default',
            content: [{ text: 'x', href: 'http://example.com' }],
          },
        ],
      },
    ],
    ['columns inside a column', { ...valid, blocks: [columns('b1', [columns('b4', [])])] }],
  ])('fails %s', (_, document) => {
    expect(validate(schema, document)).not.toEqual([]);
  });

  it('passes two columns, so the case above fails for the nesting alone', () => {
    expect(validate(schema, { ...valid, blocks: [columns('b1', [])] })).toEqual([]);
  });
});

describe('the sample nudges', () => {
  it.each(nudges.map((nudge) => [nudge.title, nudge] as const))(
    '“%s” is a valid schema version 1 document',
    (_, nudge) => {
      expect(validate(schema, nudge.content)).toEqual([]);
    }
  );

  it('give every block in a document its own id', () => {
    for (const nudge of nudges) {
      const ids = allBlocks(nudge.content.blocks).map((block) => block.id);

      expect(new Set(ids).size).toBe(ids.length);
    }
  });

  it('name only pictures that are bundled', () => {
    const named = nudges.flatMap((nudge) =>
      allBlocks(nudge.content.blocks).flatMap(({ block }) =>
        block?.type === 'image' ? [block.media] : []
      )
    );

    expect(named.length).toBeGreaterThan(0);
    expect(named.filter((id) => !(id in media))).toEqual([]);
  });

  it('link only to addresses the app will open', () => {
    const links = nudges.flatMap((nudge) =>
      allBlocks(nudge.content.blocks).flatMap(({ block }) =>
        block?.type === 'text' ? block.content.flatMap((run) => (run.href ? [run.href] : [])) : []
      )
    );

    expect(links.length).toBeGreaterThan(0);
    expect(links.filter((href) => linkHost(href) === null)).toEqual([]);
  });

  it('between them use every kind of block', () => {
    const types = new Set(
      nudges.flatMap((nudge) => allBlocks(nudge.content.blocks).map((block) => block.type))
    );

    expect([...types].sort()).toEqual([
      'column',
      'columns',
      'group',
      'heading',
      'image',
      'separator',
      'text',
    ]);
  });

  it('belong to a channel in the sample data', () => {
    const known = new Set(channels.map((channel) => channel.id));

    expect(nudges.filter((nudge) => !known.has(nudge.channel))).toEqual([]);
  });
});

describe('the sample organisations and channels', () => {
  it('point only at things in the sample data', () => {
    const slugs = new Set(organisations.map((organisation) => organisation.slug));
    const channelIds = new Set(channels.map((channel) => channel.id));
    const questionIds = new Set(questions.map((question) => question.id));

    for (const channel of channels) {
      expect(slugs.has(channel.organisation)).toBe(true);
      expect(channel.relays.filter((id) => !channelIds.has(id))).toEqual([]);
      expect(channel.questions.filter((id) => !questionIds.has(id))).toEqual([]);
    }
  });

  it('relay only another organisation’s channel, one step away', () => {
    const byId = new Map(channels.map((channel) => [channel.id, channel]));

    for (const channel of channels) {
      for (const relayed of channel.relays) {
        expect(byId.get(relayed)?.organisation).not.toBe(channel.organisation);
        expect(byId.get(relayed)?.relays).toEqual([]);
      }
    }
  });

  it('use channel icons the app has', () => {
    expect(channels.filter((channel) => !isIconKey(channel.icon))).toEqual([]);
  });

  it('have one id for each channel, question, option, and nudge', () => {
    const ids = [
      ...channels.map((channel) => channel.id),
      ...questions.map((question) => question.id),
      ...questions.flatMap((question) => question.options.map((option) => option.id)),
      ...nudges.map((nudge) => nudge.id),
    ];

    expect(new Set(ids).size).toBe(ids.length);
  });
});
