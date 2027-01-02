import { Link } from 'expo-router';
import { ChevronRight } from 'lucide-react-native';
import { ScrollView, StyleSheet, View } from 'react-native';

import { TabScreen } from '@/components/screen';
import { CardRow } from '@/components/ui/card';
import { CountBadge } from '@/components/ui/count-badge';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { useResource } from '@/lib/api/hooks';
import { pageInset, spacing, typeScale, useTheme } from '@/lib/theme';
import { FONT_FAMILY } from '@/lib/theme/fonts';

const ITEMS = [
  { href: '/settings/privacy', label: 'Privacy' },
  { href: '/settings/appearance', label: 'Appearance' },
] as const;

function questionsLabel(count: number | undefined): string {
  if (count === undefined || count === 0) {
    return 'Questions';
  }

  return count === 1 ? 'Questions, 1 unanswered' : `Questions, ${count} unanswered`;
}

/**
 * Settings is a menu. Each row opens that subject on its own screen.
 */
export default function SettingsScreen() {
  const { colors } = useTheme();
  const questions = useResource('questions', (api) => api.listQuestions());
  const unanswered =
    questions.data === undefined ? undefined : questions.data.unansweredCount;
  const questionsText = questionsLabel(unanswered);

  return (
    <TabScreen title="Settings">
      <ScrollView contentContainerStyle={styles.content}>
        <Link href="/settings/profile" asChild>
          <CardRow accessibilityLabel="Profile" style={styles.row}>
            <Text style={styles.label}>Profile</Text>
            <View aria-hidden style={styles.arrow}>
              <Icon as={ChevronRight} size={20} color={colors.mutedForeground} />
            </View>
          </CardRow>
        </Link>
        <Link href="/settings/questions" asChild>
          <CardRow accessibilityLabel={questionsText} style={styles.row}>
            <Text style={styles.label}>Questions</Text>
            {unanswered === undefined ? null : <CountBadge count={unanswered} />}
            <View aria-hidden style={styles.arrow}>
              <Icon as={ChevronRight} size={20} color={colors.mutedForeground} />
            </View>
          </CardRow>
        </Link>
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
