import { Link } from 'expo-router';
import { Pressable, View } from 'react-native';

import { OrganisationAvatar } from '@/components/organisation-avatar';
import { Text } from '@/components/ui/text';
import type { InboxItem } from '@/lib/api/types';
import { formatReceivedAt, formatRelaySource } from '@/lib/format';
import { NUDGE_TYPE_LABELS } from '@/lib/labels';

/**
 * One nudge in the inbox: who sent it, when, its title, and how it starts.
 *
 * The whole row is one link. A screen reader hears it as one sentence, with
 * the time in full. The row has no read or unread mark, because the app does
 * not record what a person opens.
 */
export function InboxRow({ item, now }: { item: InboxItem; now: Date }) {
  const received = formatReceivedAt(item.receivedAt, now);
  const types = item.types.map((type) => NUDGE_TYPE_LABELS[type]);
  const sharedVia = item.sharedVia === null ? null : `Shared via ${formatRelaySource(item.sharedVia)}`;

  const label = [
    item.organisation.name,
    item.title,
    item.preview,
    types.join(', '),
    `Received ${received.spoken}`,
    sharedVia,
  ]
    .filter((part): part is string => part !== null && part !== '')
    // Each part ends with one full stop, so a screen reader pauses between them.
    .map((part) => part.replace(/\.$/, ''))
    .join('. ');

  return (
    <Link href={{ pathname: '/nudges/[id]', params: { id: item.id } }} asChild>
      <Pressable
        accessibilityLabel={label}
        className="bg-card border-border active:bg-accent flex-row gap-3 rounded-xl border p-4">
        <OrganisationAvatar organisation={item.organisation} />
        <View className="flex-1 gap-1">
          <View className="flex-row items-baseline gap-3">
            <Text className="text-muted-foreground flex-1 text-sm font-medium" numberOfLines={2}>
              {item.organisation.name}
            </Text>
            <Text className="text-muted-foreground text-sm">{received.shown}</Text>
          </View>
          <Text className="font-semibold">{item.title}</Text>
          <Text className="text-muted-foreground" numberOfLines={2}>
            {item.preview}
          </Text>
          <View className="flex-row flex-wrap items-center gap-x-2 gap-y-1 pt-1">
            {types.map((type) => (
              <View key={type} className="bg-secondary rounded-full px-2.5 py-0.5">
                <Text className="text-secondary-foreground text-xs font-medium">{type}</Text>
              </View>
            ))}
            {sharedVia === null ? null : (
              <Text className="text-muted-foreground text-xs">{sharedVia}</Text>
            )}
          </View>
        </View>
      </Pressable>
    </Link>
  );
}
