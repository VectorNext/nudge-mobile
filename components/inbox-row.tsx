import { Link } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { OrganisationAvatar } from '@/components/organisation-avatar';
import { Badge } from '@/components/ui/badge';
import { CardRow } from '@/components/ui/card';
import { Text } from '@/components/ui/text';
import type { InboxItem } from '@/lib/api/types';
import { formatReceivedAt, formatRelaySource } from '@/lib/format';
import { NUDGE_TYPE_LABELS } from '@/lib/labels';
import { spacing, typeScale, useTheme } from '@/lib/theme';
import { FONT_FAMILY } from '@/lib/theme/fonts';

const styles = StyleSheet.create({
  copy: { flex: 1, gap: spacing.xs },
  sender: { flexDirection: 'row', alignItems: 'baseline', gap: spacing.md },
  name: { flex: 1, fontFamily: FONT_FAMILY.medium },
  title: { fontFamily: FONT_FAMILY.semibold },
  metadata: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    columnGap: spacing.sm,
    rowGap: spacing.xs,
    paddingTop: spacing.xs,
  },
});

/**
 * One nudge in the inbox: who sent it, when, its title, and how it starts.
 *
 * The whole row is one link. A screen reader hears it as one sentence, with
 * the time in full. The row has no read or unread mark, because the app does
 * not record what a person opens.
 */
export function InboxRow({ item, now }: { item: InboxItem; now: Date }) {
  const { colors } = useTheme();
  const received = formatReceivedAt(item.receivedAt, now);
  const types = item.types.map((type) => NUDGE_TYPE_LABELS[type]);
  const sharedVia =
    item.sharedVia === null ? null : `Shared via ${formatRelaySource(item.sharedVia)}`;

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
      <CardRow accessibilityLabel={label}>
        <OrganisationAvatar organisation={item.organisation} />
        <View style={styles.copy}>
          <View style={styles.sender}>
            <Text variant="muted" style={styles.name} numberOfLines={2}>
              {item.organisation.name}
            </Text>
            <Text variant="muted">{received.shown}</Text>
          </View>
          <Text style={styles.title}>{item.title}</Text>
          <Text style={{ color: colors.mutedForeground }} numberOfLines={2}>
            {item.preview}
          </Text>
          <View style={styles.metadata}>
            {types.map((type) => (
              <Badge key={type} variant="secondary">
                <Text>{type}</Text>
              </Badge>
            ))}
            {sharedVia === null ? null : (
              <Text variant="muted" style={typeScale.xs}>
                {sharedVia}
              </Text>
            )}
          </View>
        </View>
      </CardRow>
    </Link>
  );
}
