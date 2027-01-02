import { PortalHost } from '@rn-primitives/portal';
import { useFonts } from 'expo-font';
import { Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { useColorScheme } from 'react-native';

import { restoreSession, useSession } from '@/lib/session';
import { NAV_THEME, resolveScheme, SchemeContext, THEME, washCanvas } from '@/lib/theme';
import { FONT_FAMILY, FONT_FILES } from '@/lib/theme/fonts';

export { ErrorBoundary } from 'expo-router';

// The splash screen stays until Inter has loaded, so no text is drawn twice.
SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const { appearance } = useSession();
  const scheme = resolveScheme(appearance, useColorScheme());
  const colors = THEME[scheme];
  const canvas = washCanvas(colors);
  const [fontsLoaded, fontError] = useFonts(FONT_FILES);
  // If Inter cannot be read, the app still opens, in the phone's own font.
  const ready = fontsLoaded || fontError !== null;

  useEffect(() => {
    restoreSession().catch(() => undefined);
  }, []);

  useEffect(() => {
    if (ready) {
      SplashScreen.hideAsync();
    }
  }, [ready]);

  if (!ready) {
    return null;
  }

  return (
    <SchemeContext.Provider value={scheme}>
      <ThemeProvider value={NAV_THEME[scheme]}>
        <StatusBar style={scheme === 'dark' ? 'light' : 'dark'} />
        <Stack
          screenOptions={{
            contentStyle: { backgroundColor: canvas },
            headerBackButtonDisplayMode: 'minimal',
            headerShadowVisible: false,
            headerStyle: { backgroundColor: canvas },
            headerTintColor: colors.primary,
            headerTitleStyle: { fontFamily: FONT_FAMILY.semibold, color: colors.foreground },
          }}>
          <Stack.Screen
            name="welcome"
            options={{
              headerShown: false,
              contentStyle: {
                backgroundColor: canvas,
              },
            }}
          />
          <Stack.Screen
            name="profile"
            options={{
              headerShown: false,
              contentStyle: {
                backgroundColor: canvas,
              },
            }}
          />
          <Stack.Screen name="(app)" options={{ headerShown: false }} />
          <Stack.Screen name="+not-found" options={{ title: 'Not found' }} />
        </Stack>
        <PortalHost />
      </ThemeProvider>
    </SchemeContext.Provider>
  );
}
