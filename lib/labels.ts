import type { NudgeType, OrganisationCategory } from '@/lib/api/types';
import type { IconKey } from '@/lib/icon-keys';

/** The names App\Enums\NudgeType gives each type in nudge-web. */
export const NUDGE_TYPE_LABELS: Record<NudgeType, string> = {
  announcement: 'Announcement',
  news: 'News',
  event: 'Event',
  promotion: 'Promotion',
  coupon: 'Coupon',
};

/** The types in the order the inbox filter lists them, named as a group. */
export const NUDGE_TYPE_FILTERS: { type: NudgeType; label: string }[] = [
  { type: 'announcement', label: 'Announcements' },
  { type: 'news', label: 'News' },
  { type: 'event', label: 'Events' },
  { type: 'promotion', label: 'Promotions' },
  { type: 'coupon', label: 'Coupons' },
];

/** The names and icons App\Enums\OrganisationCategory gives each category in nudge-web. */
export const CATEGORIES: { category: OrganisationCategory; label: string; icon: IconKey }[] = [
  { category: 'local_council', label: 'Local councils', icon: 'landmark' },
  { category: 'sports_and_recreation', label: 'Sports and recreation', icon: 'trophy' },
  { category: 'faith_and_community', label: 'Faith & community', icon: 'church' },
  { category: 'community_group', label: 'Community groups', icon: 'users' },
  { category: 'education', label: 'Education', icon: 'graduation-cap' },
];

export function categoryFor(category: OrganisationCategory) {
  return CATEGORIES.find((entry) => entry.category === category) ?? CATEGORIES[0];
}
