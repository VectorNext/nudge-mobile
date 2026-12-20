import { Image, View } from 'react-native';

import { OrganisationAvatar } from '@/components/organisation-avatar';
import type { ImageAsset, OrganisationBranding } from '@/lib/api/types';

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
  return (
    <View>
      <View aria-hidden className="bg-muted w-full" style={{ aspectRatio: bannerRatio }}>
        {banner === null ? null : (
          <Image
            accessible={false}
            source={banner}
            resizeMode="cover"
            style={{ width: '100%', height: '100%' }}
          />
        )}
      </View>
      <View className="gap-2 px-4 pb-4">
        <OrganisationAvatar organisation={organisation} size={64} className="-mt-8" />
        {children}
      </View>
    </View>
  );
}
