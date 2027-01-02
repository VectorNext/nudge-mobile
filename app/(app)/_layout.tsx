import { Redirect, Stack, useGlobalSearchParams } from 'expo-router';

import { sheetOptions } from '@/components/sheet-screen';
import { joinTarget } from '@/lib/join-link';
import { useSession } from '@/lib/session';
import { useTheme } from '@/lib/theme';
import { FONT_FAMILY } from '@/lib/theme/fonts';

// A screen opened from a link has the tabs beneath it, so Back leads somewhere.
export const unstable_settings = { anchor: '(tabs)' };

/**
 * Everything past the welcome screen.
 *
 * A person who has not passed the welcome screen is sent there first. If they
 * were on their way to a channel from a join link, the channel goes with them
 * and is shown after the welcome. It is never subscribed to on the way.
 */
export default function AppLayout() {
  const { started, needsProfile, pendingJoin } = useSession();
  const { colors } = useTheme();
  const params = useGlobalSearchParams();

  if (!started) {
    const target = joinTarget(params.slug, params.channel);

    return <Redirect href={{ pathname: '/welcome', params: target ?? {} }} />;
  }

  if (needsProfile) {
    const target = pendingJoin ?? joinTarget(params.slug, params.channel);

    return <Redirect href={{ pathname: '/profile', params: target ?? {} }} />;
  }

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
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen name="organisations/[slug]/index" options={{ title: 'Organisation' }} />
      <Stack.Screen name="organisations/[slug]/join/[channel]" options={{ title: 'Channel' }} />
      <Stack.Screen
        name="organisations/[slug]/join/[channel]/settings"
        options={{ title: 'Channel settings' }}
      />
      <Stack.Screen name="organisations/[slug]/join/[channel]/subscribed" options={sheetOptions} />
      <Stack.Screen name="nudges/[id]" options={{ headerShown: false }} />
    </Stack>
  );
}
