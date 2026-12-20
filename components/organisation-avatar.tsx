import { Image, Text, View } from 'react-native';

import type { OrganisationBranding } from '@/lib/api/types';
import { initialOf } from '@/lib/format';
import { FONT_FAMILY } from '@/lib/theme/fonts';
import { cn } from '@/lib/utils';
import portalTheme from '@/tokens/portal-theme.json';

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
  className,
}: {
  organisation: Pick<OrganisationBranding, 'name' | 'logo'>;
  size?: number;
  className?: string;
}) {
  return (
    <View
      aria-hidden
      className={cn(
        'border-border items-center justify-center overflow-hidden rounded-lg border bg-white',
        className
      )}
      style={{ width: size, height: size, padding: Math.round(size * 0.09) }}>
      {organisation.logo === null ? (
        <Text
          allowFontScaling={false}
          style={{
            color: portalTheme.light.primary.hex,
            fontFamily: FONT_FAMILY.semibold,
            fontSize: Math.round(size * 0.4),
          }}>
          {initialOf(organisation.name)}
        </Text>
      ) : (
        <Image
          accessible={false}
          source={organisation.logo}
          resizeMode="contain"
          style={{ width: '100%', height: '100%', borderRadius: 4 }}
        />
      )}
    </View>
  );
}
