import { Link } from 'expo-router';
import { BellOff, ChevronRight, ListChecks } from 'lucide-react-native';
import { useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';

import { OrganisationAvatar } from '@/components/organisation-avatar';
import { TabScreen } from '@/components/screen';
import { ErrorNotice, ErrorState, LoadingRows } from '@/components/states';
import { UnsubscribeDialog } from '@/components/unsubscribe-dialog';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Empty } from '@/components/ui/empty';
import { Icon } from '@/components/ui/icon';
import { SwitchRow } from '@/components/ui/option';
import { Separator } from '@/components/ui/separator';
import { Text } from '@/components/ui/text';
import { api } from '@/lib/api';
import { useResource } from '@/lib/api/hooks';
import { ApiError, type SubscribedChannel, type SubscriptionGroup } from '@/lib/api/types';
import { formatRelayDisclosure } from '@/lib/format';
import { iconFor } from '@/lib/icons';
import { useSession } from '@/lib/session';

/**
 * One subscribed channel: what it is, its notification choice, and the way
 * out. The switch shows the new choice at once and goes back if it could not
 * be saved. Turning it on asks the phone for no permission.
 */
function ChannelCard({ channel, organisation }: { channel: SubscribedChannel; organisation: string }) {
  // The choice just made, and the saved choice it was made over. It is shown
  // only until the saved choice changes, so a newer saved value always wins.
  const [chosen, setChosen] = useState<{ value: boolean; over: boolean } | null>(null);
  const [failure, setFailure] = useState<ApiError | null>(null);
  const relays = formatRelayDisclosure(channel.relaySources);
  const notifications =
    chosen !== null && chosen.over === channel.notifications ? chosen.value : channel.notifications;

  const setNotifications = async (enabled: boolean) => {
    setChosen({ value: enabled, over: channel.notifications });
    setFailure(null);

    try {
      await api.setChannelNotifications(channel.id, enabled);
    } catch (error) {
      setChosen(null);
      setFailure(
        error instanceof ApiError ? error : new ApiError('unexpected', 'Nothing was changed. Try again.')
      );
    }
  };

  return (
    <View className="bg-card border-border gap-3 rounded-xl border p-4">
      <View className="flex-row items-center gap-3">
        <View aria-hidden className="bg-accent size-11 items-center justify-center rounded-full">
          <Icon as={iconFor(channel.icon)} size={20} className="text-primary" />
        </View>
        <View className="flex-1 gap-0.5">
          <Text variant="h4" aria-level="3">
            {channel.name}
          </Text>
          {relays === null ? null : <Text className="text-muted-foreground text-sm">{relays}</Text>}
        </View>
      </View>
      <Separator />
      <SwitchRow
        label="Notifications"
        accessibilityLabel={`Notifications for ${channel.name}`}
        checked={notifications}
        onCheckedChange={setNotifications}
      />
      {failure === null ? null : (
        <ErrorNotice error={failure} action="The notification choice was not saved" />
      )}
      <UnsubscribeDialog channel={channel} organisation={organisation} />
    </View>
  );
}

function OrganisationGroup({ group }: { group: SubscriptionGroup }) {
  return (
    <View className="gap-3">
      <Link
        href={{ pathname: '/organisations/[slug]', params: { slug: group.organisation.slug } }}
        asChild>
        <Pressable
          accessibilityLabel={`${group.organisation.name}. See its channels`}
          className="min-h-12 flex-row items-center gap-3 active:opacity-70">
          <OrganisationAvatar organisation={group.organisation} size={36} />
          <Text variant="h3" aria-level="2" className="flex-1">
            {group.organisation.name}
          </Text>
          <Icon as={ChevronRight} size={20} className="text-muted-foreground" />
        </Pressable>
      </Link>
      {group.channels.map((channel) => (
        <ChannelCard key={channel.id} channel={channel} organisation={group.organisation.name} />
      ))}
    </View>
  );
}

export default function SubscriptionsScreen() {
  const session = useSession();
  const subscriptions = useResource('subscriptions', (api) => api.listSubscriptions());

  const { data, error } = subscriptions;

  if (data === undefined) {
    return (
      <TabScreen title="Subscriptions">
        {error === undefined ? (
          <LoadingRows rows={3} />
        ) : (
          <ErrorState error={error} onRetry={subscriptions.reload} />
        )}
      </TabScreen>
    );
  }

  if (data.length === 0) {
    return (
      <TabScreen title="Subscriptions">
        <View className="flex-1 justify-center">
          <Empty
            icon={ListChecks}
            title="No subscriptions yet"
            description="The channels you subscribe to are listed here, with their notification choices and the way to leave.">
            <Link href="/discover" asChild>
              <Button>
                <Text>Find an organisation</Text>
              </Button>
            </Link>
          </Empty>
        </View>
      </TabScreen>
    );
  }

  const wantsNotifications = data.some((group) =>
    group.channels.some((channel) => channel.notifications)
  );

  return (
    <TabScreen title="Subscriptions">
      <ScrollView contentContainerClassName="gap-6 px-4 pb-6 pt-1">
        {wantsNotifications && !session.notifications ? (
          <Alert icon={BellOff} role="none">
            <AlertTitle>Notifications are off for Nudge</AlertTitle>
            <AlertDescription>
              Your choices below are kept. Nothing will alert you until notifications are turned on
              in Settings.
            </AlertDescription>
          </Alert>
        ) : null}
        {data.map((group) => (
          <OrganisationGroup key={group.organisation.slug} group={group} />
        ))}
      </ScrollView>
    </TabScreen>
  );
}
