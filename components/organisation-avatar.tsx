import { useState } from 'react';
import { Image, StyleSheet, Text, View, type ViewProps } from 'react-native';

import type { OrganisationBranding } from '@/lib/api/types';
import { initialOf } from '@/lib/format';
import { radius, THEME, useTheme } from '@/lib/theme';
import { FONT_FAMILY } from '@/lib/theme/fonts';

const styles = StyleSheet.create({
  tile: {
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    borderRadius: radius.lg,
    borderWidth: 1,
    backgroundColor: '#ffffff',
  },
  initial: { color: THEME.light.primary, fontFamily: FONT_FAMILY.semibold },
  logo: { width: '100%', height: '100%', borderRadius: radius.sm },
});

/**
 * An organisation's logo in a white tile, or its initial when it has none,
 * as the portal's organisation header draws it.
 *
 * It is decoration. The organisation's name is always written beside it, so
 * a screen reader skips the tile. The tile is white in both themes, because a
 * logo is made for a white page, and the initial is the light theme's teal.
 */
export function OrganisationAvatar({
  organisation,
  size = 44,
  style,
}: {
  organisation: Pick<OrganisationBranding, 'name' | 'logo'>;
  size?: number;
  style?: ViewProps['style'];
}) {
  const { colors } = useTheme();
  const [failed, setFailed] = useState(false);
  return (
    <View
      aria-hidden
      style={[
        styles.tile,
        { borderColor: colors.border, width: size, height: size, padding: Math.round(size * 0.09) },
        style,
      ]}>
      {organisation.logo === null || failed ? (
        <Text
          allowFontScaling={false}
          style={[styles.initial, { fontSize: Math.round(size * 0.4) }]}>
          {initialOf(organisation.name)}
        </Text>
      ) : (
        <Image
          accessible={false}
          source={organisation.logo}
          resizeMode="contain"
          style={styles.logo}
          onError={() => setFailed(true)}
        />
      )}
    </View>
  );
}
