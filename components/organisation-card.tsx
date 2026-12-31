import { Link } from 'expo-router';
import { ChevronRight } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';

import { OrganisationAvatar } from '@/components/organisation-avatar';
import { Badge } from '@/components/ui/badge';
import { CardRow } from '@/components/ui/card';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import type { OrganisationSummary } from '@/lib/api/types';
import { iconFor } from '@/lib/icons';
import { categoryFor } from '@/lib/labels';
import { spacing, typeScale, useTheme } from '@/lib/theme';
import { FONT_FAMILY } from '@/lib/theme/fonts';

const styles = StyleSheet.create({
  row: { alignItems: 'flex-start' },
  copy: { flex: 1, gap: spacing.xs },
  name: { fontFamily: FONT_FAMILY.semibold, lineHeight: typeScale.sm.lineHeight },
  arrow: { alignSelf: 'center' },
  category: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  label: { flex: 1 },
  badge: { alignSelf: 'flex-start', marginTop: spacing.xs },
});

/** An organisation in a list. The whole card is one link to its page. */
export function OrganisationCard({ organisation }: { organisation: OrganisationSummary }) {
  const { colors } = useTheme();
  const category = categoryFor(organisation.category);
  const subscribed =
    organisation.subscribedChannelCount === 0
      ? null
      : organisation.subscribedChannelCount === 1
        ? 'Subscribed to 1 channel'
        : `Subscribed to ${organisation.subscribedChannelCount} channels`;

  return (
    <Link href={{ pathname: '/organisations/[slug]', params: { slug: organisation.slug } }} asChild>
      <CardRow
        accessibilityLabel={[organisation.name, category.label, subscribed]
          .filter((part) => part !== null)
          .join('. ')}
        style={styles.row}>
        <OrganisationAvatar organisation={organisation} size={44} />
        <View style={styles.copy}>
          <Text style={styles.name}>{organisation.name}</Text>
          <View style={styles.category}>
            <Icon as={iconFor(category.icon)} size={14} color={colors.mutedForeground} />
            <Text variant="muted" style={styles.label}>
              {category.label}
            </Text>
          </View>
          {subscribed === null ? null : (
            <Badge variant="success" style={styles.badge}>
              <Text>{subscribed}</Text>
            </Badge>
          )}
        </View>
        <View style={styles.arrow}>
          <Icon as={ChevronRight} size={20} color={colors.mutedForeground} />
        </View>
      </CardRow>
    </Link>
  );
}
