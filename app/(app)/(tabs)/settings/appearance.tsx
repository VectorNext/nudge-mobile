import { Monitor, Moon, Sun } from 'lucide-react-native';
import { ScrollView, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Text } from '@/components/ui/text';
import { ToggleGroup, ToggleGroupIcon, ToggleGroupItem } from '@/components/ui/toggle-group';
import { type Appearance, setAppearance, useSession } from '@/lib/session';
import { pageInset, spacing, useTheme } from '@/lib/theme';

const APPEARANCES = [
  { value: 'system', label: 'System', icon: Monitor },
  { value: 'light', label: 'Light', icon: Sun },
  { value: 'dark', label: 'Dark', icon: Moon },
] as const;

/**
 * Light, Dark, or the phone’s setting. A nudge keeps the colours its author
 * chose in both.
 */
export default function SettingsAppearanceScreen() {
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const session = useSession();

  return (
    <ScrollView
      style={[styles.screen, { backgroundColor: colors.background }]}
      contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + spacing.xxl }]}>
      <ToggleGroup
        type="single"
        variant="outline"
        aria-label="Appearance"
        value={session.appearance}
        onValueChange={(value) => {
          if (value !== undefined) {
            setAppearance(value as Appearance);
          }
        }}>
        {APPEARANCES.map((appearance, index) => (
          <ToggleGroupItem
            key={appearance.value}
            value={appearance.value}
            isFirst={index === 0}
            isLast={index === APPEARANCES.length - 1}>
            <ToggleGroupIcon as={appearance.icon} size={16} />
            <Text>{appearance.label}</Text>
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
      <Text variant="muted">
        The app starts in light. System follows your phone’s light or dark setting. A nudge keeps
        the colours its author chose in both.
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: {
    gap: spacing.md,
    paddingHorizontal: pageInset,
    paddingTop: spacing.md,
  },
});
