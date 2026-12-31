import { Link, router, useLocalSearchParams } from 'expo-router';
import { CircleCheck, CircleSlash, Share2 } from 'lucide-react-native';
import { useState } from 'react';
import { AccessibilityInfo, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { OrganisationAvatar } from '@/components/organisation-avatar';
import { ErrorNotice, ErrorState, LoadingRows } from '@/components/states';
import { UnsubscribeDialog } from '@/components/unsubscribe-dialog';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Empty } from '@/components/ui/empty';
import { Icon } from '@/components/ui/icon';
import { CheckboxOption } from '@/components/ui/option';
import { Text } from '@/components/ui/text';
import { api } from '@/lib/api';
import { useResource } from '@/lib/api/hooks';
import { ApiError, type JoinChannel } from '@/lib/api/types';
import { formatRelayDisclosure, formatRelaySource } from '@/lib/format';
import { iconFor } from '@/lib/icons';
import { pageInset, radius, spacing, typeScale, useTheme } from '@/lib/theme';
import { FONT_FAMILY } from '@/lib/theme/fonts';

/**
 * What a join link, a QR code, or a channel on an organisation's page leads
 * to. It shows the channel and what comes with it, and waits. A person is
 * subscribed only when they press Subscribe to channel, and only to this channel.
 */
export default function JoinChannelScreen() {
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const { slug, channel: channelId } = useLocalSearchParams<{ slug: string; channel: string }>();
  const join = useResource(`join:${slug}:${channelId}`, (api) =>
    api.getJoinChannel(slug, channelId)
  );

  const { data, error } = join;

  if (data === undefined) {
    if (error?.kind === 'channel_unavailable') {
      return <Unavailable slug={slug} />;
    }

    return (
      <View style={[styles.screen, styles.loading, { backgroundColor: colors.background }]}>
        {error === undefined ? (
          <LoadingRows rows={2} />
        ) : (
          <ErrorState error={error} onRetry={join.reload} />
        )}
      </View>
    );
  }

  return (
    <ScrollView
      style={[styles.screen, { backgroundColor: colors.background }]}
      contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + spacing.xxl }]}>
      <View style={styles.header}>
        <View style={styles.identities}>
          <OrganisationAvatar organisation={data.organisation} size={52} />
          <View aria-hidden style={[styles.channelIcon, { backgroundColor: colors.accent }]}>
            <Icon as={iconFor(data.channel.icon)} size={16} color={colors.primary} />
          </View>
        </View>
        <View style={styles.heading}>
          <Text variant="h2" aria-level={1}>
            {data.channel.subscribed ? 'You are subscribed to ' : 'Subscribe to '}
            <Text style={[styles.headingName, { color: colors.primary }]}>{data.channel.name}</Text>
            {' from '}
            <Text style={[styles.headingName, { color: colors.primary }]}>
              {data.organisation.name}
            </Text>
          </Text>
          {data.channel.description === null ? null : (
            <Text style={{ color: colors.mutedForeground }}>{data.channel.description}</Text>
          )}
        </View>
      </View>

      {data.channel.relaySources.length === 0 ? null : (
        <Alert icon={Share2} role="none">
          <AlertTitle>{formatRelayDisclosure(data.channel.relaySources)}</AlertTitle>
          <AlertDescription>
            {data.organisation.name} passes these on. They arrive in your inbox marked with where
            they came from.
          </AlertDescription>
        </Alert>
      )}

      {data.channel.subscribed ? <Subscribed join={data} /> : <Subscribe join={data} />}
    </ScrollView>
  );
}

function Subscribe({ join }: { join: JoinChannel }) {
  const { colors } = useTheme();
  const sources = join.channel.relaySources.filter((source) => source.id !== undefined);
  const [accepted, setAccepted] = useState<string[]>(sources.map((source) => source.id as string));
  const [submitting, setSubmitting] = useState(false);
  const [failure, setFailure] = useState<ApiError | null>(null);

  const subscribe = async () => {
    setSubmitting(true);
    setFailure(null);

    try {
      await api.subscribe(join.channel.id, {}, accepted);
    } catch (error) {
      setFailure(
        error instanceof ApiError
          ? error
          : new ApiError('unexpected', 'Nothing was changed. Try again.')
      );
      setSubmitting(false);

      return;
    }

    AccessibilityInfo.announceForAccessibility(`Subscribed to ${join.channel.name}`);
    router.dismissTo('/');
  };

  return (
    <>
      {sources.length === 0 ? null : (
        <View style={styles.questions}>
          <Text variant="h3" aria-level={2}>
            Relayed updates
          </Text>
          <Text style={{ color: colors.mutedForeground }}>
            These sources are included unless you turn one off. A source added later needs your
            agreement before it reaches you.
          </Text>
          {sources.map((source) => (
            <CheckboxOption
              key={source.id}
              label={formatRelaySource(source)}
              checked={accepted.includes(source.id as string)}
              onCheckedChange={(checked) =>
                setAccepted((current) =>
                  checked
                    ? [...current, source.id as string]
                    : current.filter((id) => id !== source.id)
                )
              }
            />
          ))}
        </View>
      )}

      {failure === null || failure.kind === 'channel_unavailable' ? null : (
        <ErrorNotice error={failure} action="You were not subscribed" />
      )}
      {failure?.kind === 'channel_unavailable' ? (
        <Alert icon={CircleSlash} variant="destructive">
          <AlertTitle>This channel has just stopped taking subscribers</AlertTitle>
          <AlertDescription>You were not subscribed.</AlertDescription>
        </Alert>
      ) : null}

      <View style={styles.actions}>
        <Button size="lg" disabled={submitting} aria-busy={submitting} onPress={subscribe}>
          <Text>{submitting ? 'Subscribing…' : 'Subscribe to channel'}</Text>
        </Button>
      </View>
    </>
  );
}

function Subscribed({ join }: { join: JoinChannel }) {
  const { colors } = useTheme();

  return (
    <View style={styles.actions}>
      <Alert icon={CircleCheck} role="none" iconColor={colors.primary}>
        <AlertTitle>Its nudges arrive in your inbox</AlertTitle>
        <AlertDescription>
          Earlier nudges are not added. What this channel sends from now on arrives here.
        </AlertDescription>
      </Alert>
      <Button variant="outline" onPress={() => router.dismissTo('/subscriptions')}>
        <Text>Manage in Subscriptions</Text>
      </Button>
      <UnsubscribeDialog channel={join.channel} organisation={join.organisation.name} />
    </View>
  );
}

/** A paused channel, a channel that was deleted, or a link that was never right. */
function Unavailable({ slug }: { slug: string }) {
  const { colors } = useTheme();

  return (
    <View style={[styles.screen, styles.unavailable, { backgroundColor: colors.background }]}>
      <Empty
        icon={CircleSlash}
        title="This channel is not available"
        description="It may be paused, or the link may be out of date. You have not been subscribed to anything.">
        <View style={styles.unavailableActions}>
          <Link href={{ pathname: '/organisations/[slug]', params: { slug } }} replace asChild>
            <Button>
              <Text>See the organisation’s channels</Text>
            </Button>
          </Link>
          <Button variant="outline" onPress={() => router.dismissTo('/discover')}>
            <Text>Find another organisation</Text>
          </Button>
        </View>
      </Empty>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  loading: { paddingTop: spacing.lg },
  content: { gap: spacing.xl, paddingHorizontal: pageInset, paddingTop: spacing.lg },
  header: { gap: spacing.lg },
  identities: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  channelIcon: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.full,
  },
  heading: { gap: spacing.sm },
  headingName: {
    fontFamily: FONT_FAMILY.semibold,
    fontSize: typeScale.xxl.fontSize,
    lineHeight: typeScale.xxl.lineHeight,
    letterSpacing: -0.6,
  },
  questions: { gap: spacing.md },
  actions: { gap: spacing.md },
  unavailable: { justifyContent: 'center' },
  unavailableActions: { gap: spacing.sm, alignSelf: 'stretch' },
});
