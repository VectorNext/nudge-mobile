import { CHANNELS, ROVERS_SLUG, SAMPLE_JOIN_LINK } from '@/lib/api/demo/fixtures';
import { joinTarget, parseJoinLink } from '@/lib/join-link';

const CHANNEL = CHANNELS.fixtures;

describe('reading a join link', () => {
  it('reads the organisation and the channel from the sample link', () => {
    expect(parseJoinLink(SAMPLE_JOIN_LINK)).toEqual({ organisation: ROVERS_SLUG, channel: CHANNEL });
  });

  it('reads a link in the app’s own scheme', () => {
    expect(parseJoinLink(`nudge://${ROVERS_SLUG}/join/${CHANNEL}`)).toEqual({
      organisation: ROVERS_SLUG,
      channel: CHANNEL,
    });
  });

  it('allows space around the link and one closing slash', () => {
    expect(parseJoinLink(`  ${SAMPLE_JOIN_LINK}/\n`)).not.toBeNull();
  });

  it.each([
    ['another host', `https://nudge.example.evil.test/${ROVERS_SLUG}/join/${CHANNEL}`],
    ['a host that only starts the same', `https://nudge.example@evil.test/${ROVERS_SLUG}/join/${CHANNEL}`],
    ['plain http', `http://nudge.example/${ROVERS_SLUG}/join/${CHANNEL}`],
    ['a port', `https://nudge.example:8443/${ROVERS_SLUG}/join/${CHANNEL}`],
    ['a query', `${SAMPLE_JOIN_LINK}?next=/settings`],
    ['a fragment', `${SAMPLE_JOIN_LINK}#top`],
    ['a longer path', `${SAMPLE_JOIN_LINK}/extra`],
    ['a path that climbs', `https://nudge.example/../join/${CHANNEL}`],
    ['a slug with capitals', `https://nudge.example/Harbour-City/join/${CHANNEL}`],
    ['a channel that is too short', `https://nudge.example/${ROVERS_SLUG}/join/01JNDG`],
    ['a channel with a letter a ULID never has', `https://nudge.example/${ROVERS_SLUG}/join/${'U'.repeat(26)}`],
    ['the organisation page', `https://nudge.example/${ROVERS_SLUG}`],
    ['another scheme', `javascript://${ROVERS_SLUG}/join/${CHANNEL}`],
    ['words', 'not a link'],
    ['nothing', ''],
  ])('refuses %s', (_, link) => {
    expect(parseJoinLink(link)).toBeNull();
  });
});

describe('a join target carried in a screen’s address', () => {
  it('is accepted when both parts have the right shape', () => {
    expect(joinTarget(ROVERS_SLUG, CHANNEL)).toEqual({ organisation: ROVERS_SLUG, channel: CHANNEL });
  });

  it.each([
    ['a path in place of the organisation', '../settings', CHANNEL],
    ['an address in place of the organisation', 'https://evil.test', CHANNEL],
    ['a channel that is not an id', ROVERS_SLUG, 'settings'],
    ['a missing channel', ROVERS_SLUG, undefined],
    ['a value given twice', [ROVERS_SLUG, ROVERS_SLUG], CHANNEL],
  ])('is refused for %s', (_, organisation, channel) => {
    expect(joinTarget(organisation, channel)).toBeNull();
  });
});
