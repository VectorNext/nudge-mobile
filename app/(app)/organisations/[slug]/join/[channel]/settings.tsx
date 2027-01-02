import { Redirect, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { AccessibilityInfo, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ErrorNotice, ErrorState, LoadingRows } from '@/components/states';
import { SwitchRow } from '@/components/ui/option';
import { Text } from '@/components/ui/text';
import { api } from '@/lib/api';
import { useResource } from '@/lib/api/hooks';
import { ApiError, type SubscribedChannel, type SubscriptionGroup } from '@/lib/api/types';
import { pageInset, spacing, useTheme } from '@/lib/theme';

function followedChannel(
  groups: SubscriptionGroup[],
  channelId: string
): { organisation: string; channel: SubscribedChannel } | undefined {
  for (const group of groups) {
    const channel = group.channels.find((row) => row.id === channelId);

    if (channel !== undefined) {
      return { organisation: group.organisation.name, channel };
    }
  }

  return undefined;
}

/**
 * Settings for a channel this person follows. Pause stops new nudges and
 * leaves the subscription, answers, and relay choices in place.
 *
 * It reads the subscription list, not the join preview, so it still opens
 * when the organisation has paused the channel.
 */
export default function ChannelSettingsScreen() {
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const { slug, channel: channelId } = useLocalSearchParams<{ slug: string; channel: string }>();
  const subscriptions = useResource('subscriptions', (api) => api.listSubscriptions());
  const [pending, setPending] = useState<boolean | null>(null);
  const [saving, setSaving] = useState(false);
  const [failure, setFailure] = useState<ApiError | null>(null);

  const { data, error } = subscriptions;

  if (data === undefined) {
    return (
      <View style={[styles.screen, styles.loading, { backgroundColor: colors.background }]}>
        {error === undefined ? (
          <LoadingRows rows={2} />
        ) : (
          <ErrorState error={error} onRetry={subscriptions.reload} />
        )}
      </View>
    );
  }

  const followed = followedChannel(data, channelId);

  if (followed === undefined) {
    return (
      <Redirect
        href={{ pathname: '/organisations/[slug]/join/[channel]', params: { slug, channel: channelId } }}
      />
    );
  }

  const paused = pending ?? followed.channel.paused;

  const setPaused = async (next: boolean) => {
    if (saving) {
      return;
    }

    setPending(next);
    setSaving(true);
    setFailure(null);

    try {
      await api.setChannelPaused(followed.channel.id, next);
      AccessibilityInfo.announceForAccessibility(
        next
          ? `Nudges paused for ${followed.channel.name}`
          : `Nudges resumed for ${followed.channel.name}`
      );
    } catch (caught) {
      setPending(null);
      setFailure(
        caught instanceof ApiError
          ? caught
          : new ApiError('unexpected', 'Nothing was changed. Try again.')
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <ScrollView
      style={[styles.screen, { backgroundColor: colors.background }]}
      contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + spacing.xxl }]}>
      <View style={styles.heading}>
        <Text variant="h2" aria-level={1}>
          {followed.channel.name}
        </Text>
        <Text style={{ color: colors.mutedForeground }}>{followed.organisation}</Text>
      </View>
      <SwitchRow
        label="Pause nudges"
        description="You stay subscribed and keep your answers. Nudges sent while paused will not arrive later."
        checked={paused}
        disabled={saving}
        onCheckedChange={setPaused}
      />
      {failure === null ? null : (
        <ErrorNotice error={failure} action="The pause choice was not saved" />
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  loading: { paddingTop: spacing.lg },
  content: { gap: spacing.lg, paddingHorizontal: pageInset, paddingTop: spacing.lg },
  heading: { gap: spacing.xs },
});
