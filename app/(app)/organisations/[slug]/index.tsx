import { Link, useLocalSearchParams } from 'expo-router';
import { Check, ChevronRight, Megaphone, Search, SearchX, Users } from 'lucide-react-native';
import { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { OrganisationAvatar } from '@/components/organisation-avatar';
import { OrganisationHeader } from '@/components/organisation-header';
import { ErrorState, LoadingRows } from '@/components/states';
import { Button } from '@/components/ui/button';
import { CardRow } from '@/components/ui/card';
import { Empty } from '@/components/ui/empty';
import { Icon } from '@/components/ui/icon';
import { Input } from '@/components/ui/input';
import { Text } from '@/components/ui/text';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { useResource } from '@/lib/api/hooks';
import type { Affiliate, Channel } from '@/lib/api/types';
import { formatRelayDisclosure } from '@/lib/format';
import { iconFor } from '@/lib/icons';
import { categoryFor } from '@/lib/labels';
import { matchesQuery } from '@/lib/matches-query';
import { pageInset, radius, spacing, typeScale, useTheme } from '@/lib/theme';
import { FONT_FAMILY } from '@/lib/theme/fonts';

type OrganisationTab = 'channels' | 'affiliates';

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
          <Icon as={iconFor(channel.icon)} size={14} color={colors.primary} />
        </View>
        <View style={styles.channelCopy}>
          <Text style={styles.channelName}>{channel.name}</Text>
          {channel.description === null ? null : (
            <Text variant="muted" style={styles.channelDescription}>
              {channel.description}
            </Text>
          )}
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
        <View style={styles.arrow}>
          <Icon as={ChevronRight} size={20} color={colors.mutedForeground} />
        </View>
      </CardRow>
    </Link>
  );
}

/** An affiliate on an organisation's page. The row leads to that organisation. */
function AffiliateRow({ affiliate }: { affiliate: Affiliate }) {
  const { colors } = useTheme();
  const category = categoryFor(affiliate.category);

  return (
    <Link href={{ pathname: '/organisations/[slug]', params: { slug: affiliate.slug } }} asChild>
      <CardRow
        style={styles.channel}
        accessibilityLabel={[affiliate.name, category.label].join('. ')}>
        <OrganisationAvatar organisation={affiliate} size={44} />
        <View style={styles.channelCopy}>
          <Text style={styles.channelName}>{affiliate.name}</Text>
          <View style={styles.category}>
            <Icon as={iconFor(category.icon)} size={14} color={colors.mutedForeground} />
            <Text variant="muted" style={styles.categoryLabel}>
              {category.label}
            </Text>
          </View>
        </View>
        <View style={styles.arrow}>
          <Icon as={ChevronRight} size={20} color={colors.mutedForeground} />
        </View>
      </CardRow>
    </Link>
  );
}

export default function OrganisationScreen() {
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const organisation = useResource(`organisation:${slug}`, (api) => api.getOrganisation(slug));
  const [tab, setTab] = useState<OrganisationTab>('channels');
  const [search, setSearch] = useState('');

  const { data, error } = organisation;
  const query = search.trim();
  const searching = query !== '';
  const listName = tab === 'channels' ? 'channels' : 'affiliates';

  const channels = useMemo(
    () =>
      (data?.channels ?? []).filter((channel) =>
        matchesQuery(
          query,
          channel.name,
          channel.description,
          ...channel.relaySources.flatMap((source) => [source.channel, source.organisation])
        )
      ),
    [data?.channels, query]
  );
  const affiliates = useMemo(
    () =>
      (data?.affiliates ?? []).filter((affiliate) =>
        matchesQuery(
          query,
          affiliate.name,
          affiliate.description,
          categoryFor(affiliate.category).label
        )
      ),
    [data?.affiliates, query]
  );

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
  const hasItems = tab === 'channels' ? data.channels.length > 0 : data.affiliates.length > 0;
  const matchCount = tab === 'channels' ? channels.length : affiliates.length;

  return (
    <ScrollView
      style={[styles.screen, { backgroundColor: colors.background }]}
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="on-drag"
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

      <View style={styles.lists}>
        <ToggleGroup
          type="single"
          variant="outline"
          aria-label="Organisation"
          value={tab}
          onValueChange={(value) => {
            if (value === 'channels' || value === 'affiliates') {
              setTab(value);
            }
          }}>
          <ToggleGroupItem value="channels" isFirst>
            <Text>Channels</Text>
          </ToggleGroupItem>
          <ToggleGroupItem value="affiliates" isLast>
            <Text>Affiliates</Text>
          </ToggleGroupItem>
        </ToggleGroup>

        {hasItems ? (
          <View style={styles.search}>
            <View aria-hidden style={styles.searchIcon}>
              <Icon as={Search} size={18} color={colors.mutedForeground} />
            </View>
            <Input
              aria-label={`Search ${listName}`}
              placeholder={`Search ${listName}`}
              value={search}
              onChangeText={setSearch}
              autoCapitalize="none"
              autoCorrect={false}
              returnKeyType="search"
              clearButtonMode="while-editing"
              style={styles.searchInput}
            />
          </View>
        ) : null}

        {searching && hasItems ? (
          <Text
            variant="small"
            accessibilityLiveRegion="polite"
            style={{ color: colors.mutedForeground }}>
            {matchCount === 1
              ? `1 ${tab === 'channels' ? 'channel' : 'affiliate'}`
              : `${matchCount} ${listName}`}
          </Text>
        ) : null}

        {tab === 'channels' ? (
          data.channels.length === 0 ? (
            <Empty
              icon={Megaphone}
              title="No channels yet"
              description="This organisation has no live channels."
            />
          ) : channels.length === 0 ? (
            <Empty
              icon={SearchX}
              title="No matching channels"
              description={`Nothing matches “${query}”. Check the spelling, or try fewer words.`}>
              <Button variant="outline" onPress={() => setSearch('')}>
                <Text>Show all channels</Text>
              </Button>
            </Empty>
          ) : (
            channels.map((channel) => (
              <ChannelRow key={channel.id} organisation={data.slug} channel={channel} />
            ))
          )
        ) : data.affiliates.length === 0 ? (
          <Empty
            icon={Users}
            title="No affiliates yet"
            description="This organisation has no affiliates."
          />
        ) : affiliates.length === 0 ? (
          <Empty
            icon={SearchX}
            title="No matching affiliates"
            description={`Nothing matches “${query}”. Check the spelling, or try fewer words.`}>
            <Button variant="outline" onPress={() => setSearch('')}>
              <Text>Show all affiliates</Text>
            </Button>
          </Empty>
        ) : (
          affiliates.map((affiliate) => <AffiliateRow key={affiliate.slug} affiliate={affiliate} />)
        )}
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
  lists: { gap: spacing.md, paddingHorizontal: pageInset, paddingTop: spacing.sm },
  search: { justifyContent: 'center' },
  searchIcon: { position: 'absolute', left: spacing.md, zIndex: 10 },
  searchInput: { paddingLeft: 40 },
  channel: { alignItems: 'flex-start' },
  channelIcon: {
    width: 28,
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.full,
  },
  channelCopy: { flex: 1, gap: spacing.xxs },
  channelName: { fontFamily: FONT_FAMILY.semibold, lineHeight: typeScale.sm.lineHeight },
  channelDescription: { lineHeight: 18 },
  arrow: { alignSelf: 'center' },
  subscribed: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingTop: spacing.xs,
  },
});
