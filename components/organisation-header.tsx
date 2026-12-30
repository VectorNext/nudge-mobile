import { useState } from 'react';
import { Image, StyleSheet, View } from 'react-native';

import { OrganisationAvatar } from '@/components/organisation-avatar';
import type { ImageAsset, OrganisationBranding } from '@/lib/api/types';
import { spacing, useTheme } from '@/lib/theme';

const styles = StyleSheet.create({
  banner: { width: '100%' },
  image: { width: '100%', height: '100%' },
  content: { gap: spacing.sm, paddingHorizontal: spacing.lg, paddingBottom: spacing.lg },
  overlap: { marginTop: -32 },
});

/**
 * An organisation's banner with its logo tile overlapping the bottom edge,
 * then whatever names it, as `organisation-header.tsx` draws it in nudge-web.
 *
 * The banner runs edge to edge. Its area stays, in the muted colour, when the
 * organisation has no banner. Both pictures are decoration: the children name
 * the organisation.
 *
 * @param bannerRatio Width over height. The nudge screen uses 2, as the
 * portal's phone preview does. The organisation's page uses 3, as its public
 * page does.
 */
export function OrganisationHeader({
  organisation,
  banner,
  bannerRatio,
  children,
}: {
  organisation: Pick<OrganisationBranding, 'name' | 'logo'>;
  banner: ImageAsset | null;
  bannerRatio: number;
  children: React.ReactNode;
}) {
  const { colors } = useTheme();
  const [failed, setFailed] = useState(false);
  return (
    <View>
      <View
        aria-hidden
        style={[styles.banner, { backgroundColor: colors.muted, aspectRatio: bannerRatio }]}>
        {banner === null || failed ? null : (
          <Image
            accessible={false}
            source={banner}
            resizeMode="cover"
            style={styles.image}
            onError={() => setFailed(true)}
          />
        )}
      </View>
      <View style={styles.content}>
        <OrganisationAvatar organisation={organisation} size={64} style={styles.overlap} />
        {children}
      </View>
    </View>
  );
}
