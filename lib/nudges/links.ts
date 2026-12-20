import { Alert, Linking, Platform } from 'react-native';

/** An https address, with its host captured. The nudge schema allows no other kind. */
const HTTPS_LINK = /^https:\/\/([^/?#\s]+)/;

/** The site a link goes to, or null when the link is not one the app will open. */
export function linkHost(href: string): string | null {
  const match = HTTPS_LINK.exec(href);

  // A sign-in before the host can make a link look like another site's.
  return match === null || match[1].includes('@') ? null : match[1];
}

/**
 * Opens a link from a nudge in the phone's browser.
 *
 * Only an https link opens. The app first names the site and asks, because a
 * link's words are the author's and can say anything. Nothing about the
 * person is added to the address, and the tap is not recorded.
 */
export function openNudgeLink(href: string): void {
  const host = linkHost(href);

  if (host === null) {
    return;
  }

  const open = () => {
    Linking.openURL(href).catch(() => {
      Alert.alert('This link could not be opened');
    });
  };

  // React Native's alert does nothing in a browser, where the web build is only a preview.
  if (Platform.OS === 'web') {
    open();

    return;
  }

  Alert.alert(`Open ${host}?`, 'This link leaves Nudge and opens in your browser.', [
    { text: 'Cancel', style: 'cancel' },
    { text: 'Open', onPress: open },
  ]);
}
