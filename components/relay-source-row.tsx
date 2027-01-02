import { StyleSheet, View } from 'react-native';

import { OrganisationAvatar } from '@/components/organisation-avatar';
import { Icon } from '@/components/ui/icon';
import { Switch } from '@/components/ui/switch';
import { Text } from '@/components/ui/text';
import type { RelaySource } from '@/lib/api/types';
import { iconFor } from '@/lib/icons';
import { radius, spacing, typeScale, useTheme } from '@/lib/theme';
import { FONT_FAMILY } from '@/lib/theme/fonts';

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.md,
    borderRadius: radius.xl,
    borderWidth: 1,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.lg,
  },
  rowWithSwitch: { alignItems: 'center' },
  copy: { flex: 1, gap: spacing.xs },
  name: { fontFamily: FONT_FAMILY.semibold, lineHeight: typeScale.sm.lineHeight },
  channel: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  channelName: { flex: 1 },
});

/**
 * A disclosed relay source, in the organisations-list layout with the channel
 * in place of the category. A switch, when given, is named with the channel
 * and the organisation.
 */
export function RelaySourceRow({
  source,
  checked,
  disabled,
  onCheckedChange,
}: {
  source: RelaySource;
  checked?: boolean;
  disabled?: boolean;
  onCheckedChange?: (checked: boolean) => void;
}) {
  const { colors } = useTheme();
  const switchable = onCheckedChange !== undefined;

  return (
    <View
      style={[
        styles.row,
        switchable ? styles.rowWithSwitch : null,
        { backgroundColor: colors.card, borderColor: colors.border },
      ]}>
      <OrganisationAvatar organisation={{ name: source.organisation, logo: null }} size={44} />
      <View style={styles.copy}>
        <Text style={styles.name}>{source.organisation}</Text>
        <View style={styles.channel}>
          <View aria-hidden>
            <Icon as={iconFor(source.icon ?? '')} size={14} color={colors.mutedForeground} />
          </View>
          <Text variant="muted" style={styles.channelName}>
            {source.channel}
          </Text>
        </View>
      </View>
      {switchable ? (
        <Switch
          checked={checked === true}
          disabled={disabled}
          onCheckedChange={onCheckedChange}
          accessibilityLabel={`${source.channel}, ${source.organisation}`}
        />
      ) : null}
    </View>
  );
}
