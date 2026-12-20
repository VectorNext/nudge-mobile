import {
  backgroundColor,
  blockFrameStyle,
  borderStyle,
  columnStyle,
  groupMinHeight,
  headingStyle,
  imageFrameStyle,
  imageStyle,
  nudgeTokens,
  paragraphStyle,
  runFontFamily,
  textColor,
} from '@/lib/nudges/layout';
import { linkHost } from '@/lib/nudges/links';
import type { ImageBlock } from '@/lib/nudges/types';

const image = (options: Partial<ImageBlock> = {}): ImageBlock => ({
  id: 'b1',
  type: 'image',
  media: 'm1',
  width: 'default',
  aspect: 'none',
  radius: 'none',
  ...options,
});

describe('where a block sits', () => {
  it('fills its container by default', () => {
    expect(blockFrameStyle('default', 16)).toEqual({ alignSelf: 'stretch' });
    expect(blockFrameStyle(undefined, 16)).toEqual({ alignSelf: 'stretch' });
  });

  it('is three quarters wide and centred when compact', () => {
    expect(blockFrameStyle('compact', 16)).toEqual({ width: '75%', alignSelf: 'center' });
  });

  it('reaches across the padding of its container when full width', () => {
    expect(blockFrameStyle('fullwidth', 16)).toEqual({ alignSelf: 'stretch', marginHorizontal: -16 });
    expect(blockFrameStyle('fullwidth', 12)).toEqual({ alignSelf: 'stretch', marginHorizontal: -12 });
  });
});

describe('colours', () => {
  it('come from the token file', () => {
    expect(textColor('primary')).toBe(nudgeTokens.textColors.primary);
    expect(backgroundColor('muted')).toBe(nudgeTokens.backgrounds.muted);
  });

  it('are left to the container when the block says none', () => {
    expect(textColor('none')).toBeUndefined();
    expect(textColor(undefined)).toBeUndefined();
    expect(backgroundColor('none')).toBeUndefined();
  });
});

describe('a border', () => {
  it('is drawn with a colour and a thickness', () => {
    expect(borderStyle('primary', 'sm')).toEqual({
      borderWidth: 2,
      borderColor: nudgeTokens.textColors.primary,
    });
  });

  it.each([
    ['no colour', undefined, 'sm'],
    ['a colour of none', 'none', 'sm'],
    ['no thickness', 'primary', undefined],
    ['a thickness of none', 'primary', 'none'],
  ] as const)('is not drawn with %s', (_, color, width) => {
    expect(borderStyle(color, width)).toEqual({});
  });
});

describe('text', () => {
  it('draws a level 1 heading in Inter bold at the token size', () => {
    expect(headingStyle(1, '#171717', undefined)).toEqual({
      color: '#171717',
      textAlign: 'left',
      fontFamily: 'Inter_700Bold',
      fontSize: 32,
      lineHeight: 40,
    });
  });

  it('draws a level 3 heading in Inter semibold', () => {
    expect(headingStyle(3, '#171717', 'center')).toMatchObject({
      fontFamily: 'Inter_600SemiBold',
      fontSize: 22,
      textAlign: 'center',
    });
  });

  it('draws a paragraph at the token size for its setting', () => {
    expect(paragraphStyle('lg', '#737373', 'right')).toEqual({
      color: '#737373',
      textAlign: 'right',
      fontFamily: 'Inter_400Regular',
      fontSize: 18,
      lineHeight: 28,
    });
  });

  it('picks an Inter file for each mix of bold and italic', () => {
    expect([
      runFontFamily(undefined, undefined),
      runFontFamily(true, false),
      runFontFamily(false, true),
      runFontFamily(true, true),
    ]).toEqual(['Inter_400Regular', 'Inter_700Bold', 'Inter_400Regular_Italic', 'Inter_700Bold_Italic']);
  });
});

describe('containers', () => {
  it('give a group no minimum height when it is automatic', () => {
    expect(groupMinHeight('auto', 800)).toBeUndefined();
  });

  it('size a group against the height of this phone’s screen', () => {
    expect(groupMinHeight('half', 800)).toBe(400);
    expect(groupMinHeight('screen', 800)).toBe(800);
  });

  it('give each column an equal share of the row', () => {
    expect(
      columnStyle({ id: 'b1', type: 'column', background: 'none', radius: 'md', padding: 'lg', blocks: [] })
    ).toMatchObject({ flexGrow: 1, flexShrink: 1, flexBasis: 0, minWidth: 0, padding: 16, borderRadius: 12 });
  });
});

describe('an image', () => {
  it('keeps the shape of the file when no aspect is chosen', () => {
    expect(imageFrameStyle(image())).not.toHaveProperty('aspectRatio');
    expect(imageStyle(image(), { width: 1200, height: 800 })).toEqual({ width: '100%', aspectRatio: 1.5 });
  });

  it('fills a frame of the chosen shape', () => {
    expect(imageFrameStyle(image({ aspect: '16:9', radius: 'md' }))).toMatchObject({
      aspectRatio: nudgeTokens.aspectRatio['16:9'],
      borderRadius: 12,
      overflow: 'hidden',
    });
    expect(imageStyle(image({ aspect: '16:9' }), { width: 1200, height: 800 })).toEqual({
      width: '100%',
      height: '100%',
    });
  });
});

describe('a link in a nudge', () => {
  it('names the site an https link goes to', () => {
    expect(linkHost('https://example.com/harbour-park?x=1')).toBe('example.com');
  });

  it.each([
    ['plain http', 'http://example.com'],
    ['a sign-in before the host', 'https://nudge.example@evil.test/'],
    ['another scheme', 'javascript:alert(1)'],
    ['a phone number', 'tel:0400000000'],
    ['an address with no scheme', 'example.com'],
    ['a space before the scheme', ' https://example.com'],
  ])('will not open %s', (_, href) => {
    expect(linkHost(href)).toBeNull();
  });
});
