import {
  Bell,
  BookOpen,
  Calendar,
  CalendarClock,
  Church,
  ClipboardList,
  CloudRain,
  Cross,
  Gift,
  GraduationCap,
  HandHeart,
  Heart,
  Landmark,
  Library,
  type LucideIcon,
  MapPin,
  Megaphone,
  Music,
  Newspaper,
  Recycle,
  Star,
  Tag,
  Trees,
  Trophy,
  Users,
  Waves,
} from 'lucide-react-native';

import { DEFAULT_ICON_KEY, type IconKey, isIconKey } from '@/lib/icon-keys';

/**
 * The picture for the icon an organisation chose for a channel, and for the
 * icon of a category. The keys are listed in `lib/icon-keys.ts`, and the type
 * below fails to compile when one has no picture here.
 */
export const icons: Record<IconKey, LucideIcon> = {
  megaphone: Megaphone,
  bell: Bell,
  calendar: Calendar,
  newspaper: Newspaper,
  trophy: Trophy,
  users: Users,
  heart: Heart,
  star: Star,
  tag: Tag,
  gift: Gift,
  'map-pin': MapPin,
  music: Music,
  'book-open': BookOpen,
  'graduation-cap': GraduationCap,
  church: Church,
  landmark: Landmark,
  recycle: Recycle,
  waves: Waves,
  trees: Trees,
  library: Library,
  'hand-heart': HandHeart,
  cross: Cross,
  'calendar-clock': CalendarClock,
  'cloud-rain': CloudRain,
  'clipboard-list': ClipboardList,
};

export function iconFor(key: string): LucideIcon {
  return icons[isIconKey(key) ? key : DEFAULT_ICON_KEY];
}
