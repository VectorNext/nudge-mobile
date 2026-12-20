import { Link } from 'expo-router';
import { ChevronRight } from 'lucide-react-native';
import { Pressable, View } from 'react-native';

import { OrganisationAvatar } from '@/components/organisation-avatar';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import type { OrganisationSummary } from '@/lib/api/types';
import { iconFor } from '@/lib/icons';
import { categoryFor } from '@/lib/labels';

/** An organisation in a list. The whole card is one link to its page. */
export function OrganisationCard({ organisation }: { organisation: OrganisationSummary }) {
  const category = categoryFor(organisation.category);
  const subscribed =
    organisation.subscribedChannelCount === 0
      ? null
      : organisation.subscribedChannelCount === 1
        ? 'Subscribed to 1 channel'
        : `Subscribed to ${organisation.subscribedChannelCount} channels`;

  return (
    <Link href={{ pathname: '/organisations/[slug]', params: { slug: organisation.slug } }} asChild>
      <Pressable
        accessibilityLabel={[organisation.name, category.label, subscribed]
          .filter((part) => part !== null)
          .join('. ')}
        className="bg-card border-border active:bg-accent flex-row items-center gap-3 rounded-xl border p-4">
        <OrganisationAvatar organisation={organisation} size={52} />
        <View className="flex-1 gap-1">
          <Text className="font-semibold">{organisation.name}</Text>
          <View className="flex-row items-center gap-1.5">
            <Icon as={iconFor(category.icon)} size={14} className="text-muted-foreground" />
            <Text className="text-muted-foreground flex-1 text-sm">{category.label}</Text>
          </View>
          {subscribed === null ? null : (
            <Text className="text-primary text-sm font-medium">{subscribed}</Text>
          )}
        </View>
        <Icon as={ChevronRight} size={20} className="text-muted-foreground" />
      </Pressable>
    </Link>
  );
}
