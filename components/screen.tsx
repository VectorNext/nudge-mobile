import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Text } from '@/components/ui/text';

/**
 * Says on every tab that what is shown is sample data. A screen reader reads
 * the longer sentence.
 */
export function DemoBadge() {
  return (
    <View
      accessible
      accessibilityLabel="Demo. Everything shown is sample data."
      className="border-border bg-card rounded-full border px-3 py-1">
      <Text className="text-muted-foreground text-xs font-medium">Demo</Text>
    </View>
  );
}

/**
 * A tab's screen: the title as the page heading, below the status bar, then
 * the content. The tab bar keeps the content clear of the bottom of the phone.
 */
export function TabScreen({
  title,
  action,
  children,
}: {
  title: string;
  /** A control for the whole screen, drawn beside the title. */
  action?: React.ReactNode;
  children: React.ReactNode;
}) {
  const insets = useSafeAreaInsets();

  return (
    <View className="bg-background flex-1" style={{ paddingTop: insets.top }}>
      <View className="flex-row items-center gap-3 px-4 pb-2 pt-3">
        <Text variant="h1" className="flex-1">
          {title}
        </Text>
        {action}
        <DemoBadge />
      </View>
      {children}
    </View>
  );
}
