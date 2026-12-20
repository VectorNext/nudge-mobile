import { Link, useLocalSearchParams } from 'expo-router';
import { Check, ChevronRight } from 'lucide-react-native';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { OrganisationHeader } from '@/components/organisation-header';
import { ErrorState, LoadingRows } from '@/components/states';
import { CardRow } from '@/components/ui/card';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { useResource } from '@/lib/api/hooks';
import type { Channel } from '@/lib/api/types';
import { formatRelayDisclosure } from '@/lib/format';
import { iconFor } from '@/lib/icons';
import { categoryFor } from '@/lib/labels';
import { radius, spacing, useTheme } from '@/lib/theme';
import { FONT_FAMILY } from '@/lib/theme/fonts';

/**
 * A live channel on an organisation's page. The row leads to the channel,
 * where a person decides. Nothing on this page subscribes.
 */
function ChannelRow({ organisation, channel }: { organisation: string; channel: Channel }) {
  const { colors } = useTheme();
  const relays = formatRelayDisclosure(channel.relaySources);

  return (
    <Link
      href={{
        pathname: '/organisations/[slug]/join/[channel]',
        params: { slug: organisation, channel: channel.id },
      }}
      asChild>
      <CardRow
        style={styles.channel}
        accessibilityLabel={[
          channel.name,
          channel.subscribed ? 'Subscribed' : 'Not subscribed',
          channel.description,
          relays,
        ]
          .filter((part): part is string => part !== null)
          .map((part) => part.replace(/\.$/, ''))
          .join('. ')}>
        <View aria-hidden style={[styles.channelIcon, { backgroundColor: colors.accent }]}>
          <Icon as={iconFor(channel.icon)} size={20} color={colors.primary} />
        </View>
        <View style={styles.channelCopy}>
          <Text style={styles.channelName}>{channel.name}</Text>
          {channel.description === null ? null : <Text variant="muted">{channel.description}</Text>}
          {relays === null ? null : <Text variant="muted">{relays}</Text>}
          {channel.subscribed ? (
            <View style={styles.subscribed}>
              <Icon as={Check} size={14} color={colors.primary} />
              <Text variant="small" style={{ color: colors.primary }}>
                Subscribed
              </Text>
            </View>
          ) : null}
        </View>
        <Icon as={ChevronRight} size={20} color={colors.mutedForeground} />
      </CardRow>
    </Link>
  );
}

export default function OrganisationScreen() {
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const organisation = useResource(`organisation:${slug}`, (api) => api.getOrganisation(slug));

  const { data, error } = organisation;

  if (data === undefined) {
    return (
      <View style={[styles.screen, styles.loading, { backgroundColor: colors.background }]}>
        {error === undefined ? (
          <LoadingRows rows={3} />
        ) : (
          <ErrorState error={error} onRetry={organisation.reload} />
        )}
      </View>
    );
  }

  const category = categoryFor(data.category);

  return (
    <ScrollView
      style={[styles.screen, { backgroundColor: colors.background }]}
      contentContainerStyle={{ paddingBottom: insets.bottom + spacing.xxl }}>
      <OrganisationHeader organisation={data} banner={data.banner} bannerRatio={3}>
        <Text variant="h2" aria-level={1}>
          {data.name}
        </Text>
        <View style={styles.category}>
          <Icon as={iconFor(category.icon)} size={16} color={colors.mutedForeground} />
          <Text style={[styles.categoryLabel, { color: colors.mutedForeground }]}>
            {category.label}
          </Text>
        </View>
        {data.description === null ? null : (
          <Text style={styles.description}>{data.description}</Text>
        )}
      </OrganisationHeader>

      <View style={styles.channels}>
        <View style={styles.channelsHeader}>
          <Text variant="h3" aria-level={2}>
            Channels
          </Text>
          <Text style={{ color: colors.mutedForeground }}>
            Choose a channel to see what it sends. You subscribe to one channel at a time.
          </Text>
        </View>
        {data.channels.map((channel) => (
          <ChannelRow key={channel.id} organisation={data.slug} channel={channel} />
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  loading: { paddingTop: spacing.lg },
  category: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  categoryLabel: { flex: 1 },
  description: { paddingTop: spacing.xs },
  channels: { gap: spacing.md, paddingHorizontal: spacing.lg, paddingTop: spacing.sm },
  channelsHeader: { gap: spacing.xs },
  channel: { alignItems: 'center' },
  channelIcon: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.full,
  },
  channelCopy: { flex: 1, gap: spacing.xxs },
  channelName: { fontFamily: FONT_FAMILY.semibold },
  subscribed: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingTop: spacing.xs,
  },
});
