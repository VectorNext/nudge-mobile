/**
 * The hosts a join link may come from.
 *
 * `nudge.example` stands in for the portal's address, which is not decided. A
 * link from any other host is refused. That is a check on the text of a link
 * and nothing more: the phone does not yet prove that a link came from Nudge.
 * See "App links for join URLs" in nudge-web/docs/deferred.md.
 */
export const JOIN_LINK_HOSTS = ['nudge.example'];

/**
 * The whole of a join link, and nothing after it: an https address on a host,
 * or the app's own `nudge://` scheme from app.json, then
 * `/{organisation}/join/{channel}`. The organisation is a slug. The channel is
 * twenty-six characters of Crockford base 32, as the portal's ULIDs are.
 *
 * A port, a sign-in, a query, and a fragment all fail to match.
 */
const JOIN_LINK =
  /^(?:https:\/\/([a-z0-9.-]+)|nudge:\/)\/([a-z0-9]+(?:-[a-z0-9]+)*)\/join\/([0-9A-HJKMNP-TV-Z]{26})\/?$/;

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

const ULID = /^[0-9A-HJKMNP-TV-Z]{26}$/;

export type JoinTarget = {
  organisation: string;
  channel: string;
};

/**
 * A join target from two values that came through the address of a screen,
 * or null when either is not the shape of a slug or a channel id. Use it
 * before going anywhere a route parameter names.
 */
export function joinTarget(organisation: unknown, channel: unknown): JoinTarget | null {
  return typeof organisation === 'string' &&
    typeof channel === 'string' &&
    SLUG.test(organisation) &&
    ULID.test(channel)
    ? { organisation, channel }
    : null;
}

/** The screen that shows a channel before a person subscribes to it. */
export const joinRoute = (target: JoinTarget) =>
  ({
    pathname: '/organisations/[slug]/join/[channel]',
    params: { slug: target.organisation, channel: target.channel },
  }) as const;

/**
 * Reads the organisation and the channel out of a join link, the address the
 * portal prints under a QR code.
 *
 * It answers null for anything else, so a link cannot send a person to
 * another screen or another site. It does not say whether the channel exists
 * or is live. The join screen asks for that and never subscribes on its own.
 */
export function parseJoinLink(link: string): JoinTarget | null {
  const match = JOIN_LINK.exec(link.trim());

  if (match === null) {
    return null;
  }

  const [, host, organisation, channel] = match;

  if (host !== undefined && !JOIN_LINK_HOSTS.includes(host)) {
    return null;
  }

  return { organisation, channel };
}
