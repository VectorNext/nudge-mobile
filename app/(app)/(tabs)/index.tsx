import { Link } from 'expo-router';
import { Bell, Inbox, Star } from 'lucide-react-native';
import { useEffect, useRef, useState } from 'react';
import {
  AccessibilityInfo,
  FlatList,
  RefreshControl,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';

import { InboxRow } from '@/components/inbox-row';
import { TabScreen } from '@/components/screen';
import { ErrorNotice, ErrorState, LoadingRows } from '@/components/states';
import { Button } from '@/components/ui/button';
import { Empty } from '@/components/ui/empty';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { useResource } from '@/lib/api/hooks';
import type { NudgeType } from '@/lib/api/types';
import { NUDGE_TYPE_FILTERS } from '@/lib/labels';
import { pageInset, spacing, useTheme } from '@/lib/theme';

const ALL = 'all';

export default function InboxScreen() {
  const { colors } = useTheme();
  const inbox = useResource('inbox', (api, refresh) => api.listInbox({ refresh }));
  const [filter, setFilter] = useState<NudgeType | typeof ALL>(ALL);
  const countBeforeRefresh = useRef<number | null>(null);

  const { data, error, refreshing, refresh } = inbox;

  const checkForNew = () => {
    countBeforeRefresh.current = data?.length ?? 0;
    refresh();
  };

  // Tells a screen reader what a refresh brought, since the list changes without a word.
  useEffect(() => {
    if (refreshing || countBeforeRefresh.current === null || data === undefined) {
      return;
    }

    const arrived = data.length - countBeforeRefresh.current;
    countBeforeRefresh.current = null;

    if (error === undefined) {
      AccessibilityInfo.announceForAccessibility(
        arrived === 0 ? 'No new nudges' : arrived === 1 ? '1 new nudge' : `${arrived} new nudges`
      );
    }
  }, [refreshing, data, error]);

  const refreshControl = (
    <RefreshControl
      refreshing={refreshing}
      onRefresh={checkForNew}
      tintColor={colors.primary}
      colors={[colors.primary]}
    />
  );

  // These will open activity and filter favourites. They do nothing yet.
  const inboxActions = (
    <View style={styles.actions}>
      <Button variant="ghost" size="icon" accessibilityLabel="Activity">
        <Icon as={Bell} size={20} />
      </Button>
      <Button variant="ghost" size="icon" accessibilityLabel="Favourites">
        <Icon as={Star} size={20} />
      </Button>
    </View>
  );

  if (data === undefined) {
    return (
      <TabScreen title="Inbox" action={inboxActions}>
        {error === undefined ? (
          <LoadingRows />
        ) : (
          <ErrorState error={error} onRetry={inbox.reload} />
        )}
      </TabScreen>
    );
  }

  if (data.length === 0) {
    return (
      <TabScreen title="Inbox" action={inboxActions}>
        <ScrollView contentContainerStyle={styles.emptyContent} refreshControl={refreshControl}>
          {error === undefined ? null : (
            <View style={styles.refreshError}>
              <ErrorNotice error={error} action="The inbox could not be refreshed" />
            </View>
          )}
          <Empty
            icon={Inbox}
            title="No nudges yet"
            description="Subscribe to a channel, and what it sends arrives here.">
            <Link href="/discover" asChild>
              <Button>
                <Text>Find an organisation</Text>
              </Button>
            </Link>
          </Empty>
        </ScrollView>
      </TabScreen>
    );
  }

  const shown = filter === ALL ? data : data.filter((item) => item.types.includes(filter));
  const filterLabel = NUDGE_TYPE_FILTERS.find(
    (entry) => entry.type === filter
  )?.label.toLowerCase();
  const now = new Date();

  return (
    <TabScreen title="Inbox" action={inboxActions}>
      <FlatList
        data={shown}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => <InboxRow item={item} now={now} />}
        refreshControl={refreshControl}
        contentContainerStyle={styles.inbox}
        ListHeaderComponent={
          <View style={styles.header}>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={styles.filterScroller}
              contentContainerStyle={styles.filters}>
              <ToggleGroup
                type="single"
                variant="outline"
                separated
                aria-label="Show nudges of one type"
                value={filter}
                onValueChange={(value) => setFilter((value as NudgeType | undefined) ?? ALL)}>
                <ToggleGroupItem value={ALL} aria-label="All nudges">
                  <Text>All</Text>
                </ToggleGroupItem>
                {NUDGE_TYPE_FILTERS.map(({ type, label }) => (
                  <ToggleGroupItem key={type} value={type}>
                    <Text>{label}</Text>
                  </ToggleGroupItem>
                ))}
              </ToggleGroup>
            </ScrollView>
            {error === undefined ? null : (
              <ErrorNotice error={error} action="The inbox could not be refreshed" />
            )}
          </View>
        }
        ListEmptyComponent={
          <Empty icon={Inbox} title={`No ${filterLabel} in your inbox`}>
            <Button variant="outline" onPress={() => setFilter(ALL)}>
              <Text>Show all nudges</Text>
            </Button>
          </Empty>
        }
      />
    </TabScreen>
  );
}

const styles = StyleSheet.create({
  actions: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  emptyContent: { flexGrow: 1, justifyContent: 'center' },
  refreshError: { paddingHorizontal: pageInset },
  inbox: {
    gap: spacing.md,
    paddingHorizontal: pageInset,
    paddingTop: spacing.md,
    paddingBottom: spacing.xxl,
  },
  header: { gap: spacing.md },
  filterScroller: { marginHorizontal: -pageInset },
  filters: { paddingHorizontal: pageInset, paddingVertical: spacing.xs },
});
