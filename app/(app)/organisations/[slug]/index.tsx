import { Link, useLocalSearchParams } from 'expo-router';
import { Check, ChevronRight } from 'lucide-react-native';
import { Pressable, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { OrganisationHeader } from '@/components/organisation-header';
import { ErrorState, LoadingRows } from '@/components/states';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { useResource } from '@/lib/api/hooks';
import type { Channel } from '@/lib/api/types';
import { formatRelayDisclosure } from '@/lib/format';
import { iconFor } from '@/lib/icons';
import { categoryFor } from '@/lib/labels';

/**
 * A live channel on an organisation's page. The row leads to the channel,
 * where a person decides. Nothing on this page subscribes.
 */
function ChannelRow({ organisation, channel }: { organisation: string; channel: Channel }) {
  const relays = formatRelayDisclosure(channel.relaySources);

  return (
    <Link
      href={{
        pathname: '/organisations/[slug]/join/[channel]',
        params: { slug: organisation, channel: channel.id },
      }}
      asChild>
      <Pressable
        accessibilityLabel={[
          channel.name,
          channel.subscribed ? 'Subscribed' : 'Not subscribed',
          channel.description,
          relays,
        ]
          .filter((part): part is string => part !== null)
          .map((part) => part.replace(/\.$/, ''))
          .join('. ')}
        className="bg-card border-border active:bg-accent flex-row items-center gap-3 rounded-xl border p-4">
        <View aria-hidden className="bg-accent size-11 items-center justify-center rounded-full">
          <Icon as={iconFor(channel.icon)} size={20} className="text-primary" />
        </View>
        <View className="flex-1 gap-0.5">
          <Text className="font-semibold">{channel.name}</Text>
          {channel.description === null ? null : (
            <Text className="text-muted-foreground text-sm">{channel.description}</Text>
          )}
          {relays === null ? null : <Text className="text-muted-foreground text-sm">{relays}</Text>}
          {channel.subscribed ? (
            <View className="flex-row items-center gap-1 pt-1">
              <Icon as={Check} size={14} className="text-primary" />
              <Text className="text-primary text-sm font-medium">Subscribed</Text>
            </View>
          ) : null}
        </View>
        <Icon as={ChevronRight} size={20} className="text-muted-foreground" />
      </Pressable>
    </Link>
  );
}

export default function OrganisationScreen() {
  const insets = useSafeAreaInsets();
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const organisation = useResource(`organisation:${slug}`, (api) => api.getOrganisation(slug));

  const { data, error } = organisation;

  if (data === undefined) {
    return (
      <View className="bg-background flex-1 pt-4">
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
      className="bg-background flex-1"
      contentContainerStyle={{ paddingBottom: insets.bottom + 24 }}>
      <OrganisationHeader organisation={data} banner={data.banner} bannerRatio={3}>
        <Text variant="h2" aria-level="1">
          {data.name}
        </Text>
        <View className="flex-row items-center gap-1.5">
          <Icon as={iconFor(category.icon)} size={16} className="text-muted-foreground" />
          <Text className="text-muted-foreground flex-1">{category.label}</Text>
        </View>
        {data.description === null ? null : <Text className="pt-1">{data.description}</Text>}
      </OrganisationHeader>

      <View className="gap-3 px-4 pt-2">
        <View className="gap-1">
          <Text variant="h3" aria-level="2">
            Channels
          </Text>
          <Text className="text-muted-foreground">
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
