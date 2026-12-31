import { Link } from 'expo-router';
import { ChevronRight } from 'lucide-react-native';
import { ScrollView, StyleSheet, View } from 'react-native';

import { TabScreen } from '@/components/screen';
import { CardRow } from '@/components/ui/card';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { pageInset, spacing, typeScale, useTheme } from '@/lib/theme';
import { FONT_FAMILY } from '@/lib/theme/fonts';

const ITEMS = [
  { href: '/settings/profile', label: 'Profile' },
  { href: '/settings/privacy', label: 'Privacy' },
  { href: '/settings/appearance', label: 'Appearance' },
] as const;

/**
 * Settings is a menu. Each row opens that subject on its own screen.
 */
export default function SettingsScreen() {
  const { colors } = useTheme();

  return (
    <TabScreen title="Settings">
      <ScrollView contentContainerStyle={styles.content}>
        {ITEMS.map((item) => (
          <Link key={item.href} href={item.href} asChild>
            <CardRow accessibilityLabel={item.label} style={styles.row}>
              <Text style={styles.label}>{item.label}</Text>
              <View aria-hidden style={styles.arrow}>
                <Icon as={ChevronRight} size={20} color={colors.mutedForeground} />
              </View>
            </CardRow>
          </Link>
        ))}
      </ScrollView>
    </TabScreen>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: spacing.md,
    paddingHorizontal: pageInset,
    paddingTop: spacing.md,
    paddingBottom: spacing.xxxl,
  },
  row: { alignItems: 'center' },
  label: { flex: 1, fontFamily: FONT_FAMILY.semibold, lineHeight: typeScale.sm.lineHeight },
  arrow: { alignSelf: 'center' },
});
