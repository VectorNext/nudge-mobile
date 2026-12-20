/**
 * The icon keys a channel or a category can carry.
 *
 * They match App\Enums\ChannelIcon and OrganisationCategory::icon() in
 * nudge-web. `lib/icons.ts` maps each one to a picture, and
 * resources/js/lib/icons.ts there holds the same map. Add a key in all of
 * those places.
 */
export const ICON_KEYS = [
  'megaphone',
  'bell',
  'calendar',
  'newspaper',
  'trophy',
  'users',
  'heart',
  'star',
  'tag',
  'gift',
  'map-pin',
  'music',
  'book-open',
  'graduation-cap',
  'church',
  'landmark',
  'recycle',
  'waves',
  'trees',
  'library',
  'hand-heart',
  'cross',
  'calendar-clock',
  'cloud-rain',
  'clipboard-list',
] as const;

export type IconKey = (typeof ICON_KEYS)[number];

/** The icon a channel starts with, and the one shown for a key this build does not know. */
export const DEFAULT_ICON_KEY: IconKey = 'megaphone';

export function isIconKey(value: string): value is IconKey {
  return (ICON_KEYS as readonly string[]).includes(value);
}
