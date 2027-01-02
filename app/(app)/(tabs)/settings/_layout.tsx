import { Stack } from 'expo-router';

import { useTheme } from '@/lib/theme';
import { FONT_FAMILY } from '@/lib/theme/fonts';

export const unstable_settings = { anchor: 'index' };

/**
 * The Settings tab is a menu. Profile, Questions, Privacy, and Appearance
 * each open on their own screen, with Back to the menu.
 */
export default function SettingsLayout() {
  const { colors } = useTheme();

  return (
    <Stack
      screenOptions={{
        contentStyle: { backgroundColor: colors.background },
        headerBackButtonDisplayMode: 'minimal',
        headerShadowVisible: false,
        headerStyle: { backgroundColor: colors.background },
        headerTintColor: colors.primary,
        headerTitleStyle: { fontFamily: FONT_FAMILY.semibold, color: colors.foreground },
      }}>
      <Stack.Screen name="index" options={{ headerShown: false }} />
      <Stack.Screen name="questions/index" options={{ title: 'Questions' }} />
      <Stack.Screen name="questions/[id]" options={{ title: 'Question' }} />
      <Stack.Screen name="profile" options={{ title: 'Profile' }} />
      <Stack.Screen name="privacy" options={{ title: 'Privacy' }} />
      <Stack.Screen name="appearance" options={{ title: 'Appearance' }} />
    </Stack>
  );
}
