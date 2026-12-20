import { Search, SearchX } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';

import { OrganisationCard } from '@/components/organisation-card';
import { SampleJoinLinks } from '@/components/sample-join-links';
import { TabScreen } from '@/components/screen';
import { ErrorState, LoadingRows } from '@/components/states';
import { Button } from '@/components/ui/button';
import { Empty } from '@/components/ui/empty';
import { Icon } from '@/components/ui/icon';
import { Input } from '@/components/ui/input';
import { Text } from '@/components/ui/text';
import { ToggleGroup, ToggleGroupIcon, ToggleGroupItem } from '@/components/ui/toggle-group';
import { useResource } from '@/lib/api/hooks';
import type { OrganisationCategory } from '@/lib/api/types';
import { iconFor } from '@/lib/icons';
import { CATEGORIES } from '@/lib/labels';
import { spacing, useTheme } from '@/lib/theme';

const ALL = 'all';

/** The text a person typed, once they have paused, so each letter is not its own request. */
function useSettled(value: string, milliseconds: number): string {
  const [settled, setSettled] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setSettled(value), milliseconds);

    return () => clearTimeout(timer);
  }, [value, milliseconds]);

  return settled;
}

export default function DiscoverScreen() {
  const { colors } = useTheme();
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<OrganisationCategory | typeof ALL>(ALL);
  const settledSearch = useSettled(search.trim(), 250);

  const organisations = useResource(`organisations:${category}:${settledSearch}`, (api) =>
    api.listOrganisations({ search: settledSearch, category: category === ALL ? null : category })
  );

  const { data, error } = organisations;
  const filtered = settledSearch !== '' || category !== ALL;

  const clear = () => {
    setSearch('');
    setCategory(ALL);
  };

  return (
    <TabScreen title="Discover">
      <ScrollView
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        contentContainerStyle={styles.content}>
        <View style={styles.controls}>
          <View style={styles.search}>
            <View aria-hidden style={styles.searchIcon}>
              <Icon as={Search} size={18} color={colors.mutedForeground} />
            </View>
            <Input
              aria-label="Search organisations and channels"
              placeholder="Search organisations and channels"
              value={search}
              onChangeText={setSearch}
              autoCapitalize="none"
              autoCorrect={false}
              returnKeyType="search"
              clearButtonMode="while-editing"
              style={styles.searchInput}
            />
          </View>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.categoryScroller}
            contentContainerStyle={styles.categories}>
            <ToggleGroup
              type="single"
              variant="outline"
              separated
              aria-label="Show one kind of organisation"
              value={category}
              onValueChange={(value) =>
                setCategory((value as OrganisationCategory | undefined) ?? ALL)
              }>
              <ToggleGroupItem value={ALL} aria-label="All organisations">
                <Text>All</Text>
              </ToggleGroupItem>
              {CATEGORIES.map((entry) => (
                <ToggleGroupItem key={entry.category} value={entry.category}>
                  <ToggleGroupIcon as={iconFor(entry.icon)} size={16} />
                  <Text>{entry.label}</Text>
                </ToggleGroupItem>
              ))}
            </ToggleGroup>
          </ScrollView>
        </View>

        {data === undefined ? (
          error === undefined ? (
            <LoadingRows rows={3} />
          ) : (
            <ErrorState error={error} onRetry={organisations.reload} />
          )
        ) : data.length === 0 ? (
          <Empty
            icon={SearchX}
            title="No organisation found"
            description={
              settledSearch === ''
                ? 'No organisation of this kind is on Nudge yet.'
                : `Nothing matches “${settledSearch}”. Check the spelling, or try fewer words.`
            }>
            {filtered ? (
              <Button variant="outline" onPress={clear}>
                <Text>Show all organisations</Text>
              </Button>
            ) : null}
          </Empty>
        ) : (
          <View style={styles.results}>
            <Text variant="h4" aria-level={2} accessibilityLiveRegion="polite">
              {filtered
                ? data.length === 1
                  ? '1 organisation'
                  : `${data.length} organisations`
                : 'Organisations'}
            </Text>
            {data.map((organisation) => (
              <OrganisationCard key={organisation.slug} organisation={organisation} />
            ))}
          </View>
        )}

        <SampleJoinLinks />
      </ScrollView>
    </TabScreen>
  );
}

const styles = StyleSheet.create({
  content: { gap: spacing.lg, paddingHorizontal: spacing.lg, paddingBottom: spacing.xxl },
  controls: { gap: spacing.md },
  search: { justifyContent: 'center' },
  searchIcon: { position: 'absolute', left: spacing.md, zIndex: 10 },
  searchInput: { paddingLeft: 40 },
  categoryScroller: { marginHorizontal: -spacing.lg },
  categories: { paddingHorizontal: spacing.lg, paddingVertical: spacing.xs },
  results: { gap: spacing.md },
});
