import { Tabs } from 'expo-router/js-tabs';
import { Compass, Inbox, ListChecks, type LucideIcon, Settings } from 'lucide-react-native';

import { useTheme } from '@/lib/theme';
import { FONT_FAMILY } from '@/lib/theme/fonts';

/**
 * The chosen tab is teal and its icon is drawn heavier, so colour is not the
 * only sign of where a person is. The tab bar tells a screen reader which tab
 * is selected.
 */
function TabIcon({ icon, size, focused }: { icon: LucideIcon; size: number; focused: boolean }) {
  const { colors } = useTheme();
  const Icon = icon;

  return (
    <Icon
      color={focused ? colors.primary : colors.mutedForeground}
      size={size}
      strokeWidth={focused ? 2.5 : 1.75}
    />
  );
}

const tabIcon = (icon: LucideIcon) =>
  function renderTabIcon({ size, focused }: { size: number; focused: boolean }) {
    return <TabIcon icon={icon} size={size} focused={focused} />;
  };

export default function TabsLayout() {
  const { colors } = useTheme();

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        sceneStyle: { backgroundColor: colors.background },
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.mutedForeground,
        tabBarLabelStyle: { fontFamily: FONT_FAMILY.medium },
        tabBarStyle: { backgroundColor: colors.card, borderTopColor: colors.border },
      }}>
      <Tabs.Screen name="index" options={{ title: 'Inbox', tabBarIcon: tabIcon(Inbox) }} />
      <Tabs.Screen name="discover" options={{ title: 'Discover', tabBarIcon: tabIcon(Compass) }} />
      <Tabs.Screen
        name="subscriptions"
        options={{ title: 'Subscriptions', tabBarIcon: tabIcon(ListChecks) }}
      />
      <Tabs.Screen name="settings" options={{ title: 'Settings', tabBarIcon: tabIcon(Settings) }} />
    </Tabs>
  );
}
