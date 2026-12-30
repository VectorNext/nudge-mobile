import { router, useLocalSearchParams } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ChevronLeft, Ellipsis, type LucideIcon } from 'lucide-react-native';
import { Pressable, ScrollView, StyleSheet, Text as NativeText, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { NudgeRenderer } from '@/components/nudges/nudge-renderer';
import { OrganisationHeader } from '@/components/organisation-header';
import { ErrorState, LoadingRows } from '@/components/states';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Text } from '@/components/ui/text';
import { useResource } from '@/lib/api/hooks';
import type { NudgeDetail } from '@/lib/api/types';
import { formatReceivedAt, formatRelaySource } from '@/lib/format';
import { nudgeTokens } from '@/lib/nudges/layout';
import { NUDGE_TYPE_LABELS } from '@/lib/labels';
import { pageInset, radius, spacing, useTheme } from '@/lib/theme';
import { FONT_FAMILY } from '@/lib/theme/fonts';

/** The page a nudge is read on is white in both themes, like the nudge itself. */
const PAPER = nudgeTokens.backgrounds.default;
const INK = nudgeTokens.textColors.default;
const FAINT_INK = nudgeTokens.textColors.muted;

/** A dark veil under the clock and the battery, so they show over any banner and over the page. */
const STATUS_VEIL = 'rgba(10, 19, 21, 0.65)';

/**
 * A round control that floats over the banner. It is white with a dark icon
 * and a ring, so it shows on a dark banner and on a pale one. It is 40 across
 * and takes touches out to 48.
 */
function ChromeButton({
  icon,
  label,
  ...props
}: React.ComponentProps<typeof Pressable> & { icon: LucideIcon; label: string }) {
  const Icon = icon;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      hitSlop={spacing.xs}
      {...props}
      style={({ pressed }) => [styles.chromeButton, pressed && styles.pressed]}>
      <Icon color={INK} size={22} />
    </Pressable>
  );
}

const goBack = () => (router.canGoBack() ? router.back() : router.replace('/'));

function Reader({ nudge }: { nudge: NudgeDetail }) {
  const insets = useSafeAreaInsets();
  const received = formatReceivedAt(nudge.receivedAt, new Date());
  const types = nudge.types.map((type) => NUDGE_TYPE_LABELS[type]).join(', ');

  return (
    <ScrollView style={styles.paper} contentContainerStyle={{ paddingBottom: insets.bottom }}>
      <OrganisationHeader
        organisation={nudge.organisation}
        banner={nudge.organisationBanner}
        bannerRatio={3}>
        <NativeText style={styles.organisationName}>{nudge.organisation.name}</NativeText>
        <NativeText
          accessibilityLabel={`${types}. Received ${received.spoken}${
            nudge.sharedVia === null ? '' : `. Shared via ${formatRelaySource(nudge.sharedVia)}`
          }`}
          style={styles.metadata}>
          {[
            types,
            received.shown,
            nudge.sharedVia === null ? null : `Shared via ${formatRelaySource(nudge.sharedVia)}`,
          ]
            .filter((part) => part !== null)
            .join(' · ')}
        </NativeText>
      </OrganisationHeader>
      <NudgeRenderer content={nudge.content} media={nudge.media} />
    </ScrollView>
  );
}

/**
 * A nudge, read. The organisation's banner runs from the top edge of the
 * screen, under the status bar, with its logo over the bottom edge, as in the
 * portal's phone preview. The Back and More controls stay in place, below the
 * status bar and clear of the notch.
 *
 * Opening a nudge is not recorded anywhere.
 */
export default function NudgeScreen() {
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const { id } = useLocalSearchParams<{ id: string }>();
  const nudge = useResource(`nudge:${id}`, (api) => api.getNudge(id));

  const { data, error } = nudge;

  return (
    <View style={[styles.screen, data !== undefined && styles.paper]}>
      {data === undefined ? (
        <View
          style={[
            styles.screen,
            { backgroundColor: colors.background, paddingTop: insets.top + 64 },
          ]}>
          {error === undefined ? (
            <LoadingRows rows={2} />
          ) : (
            <ErrorState error={error} onRetry={nudge.reload} />
          )}
        </View>
      ) : (
        <>
          <StatusBar style="light" />
          <Reader nudge={data} />
          <View
            aria-hidden
            pointerEvents="none"
            style={[styles.statusVeil, { height: insets.top }]}
          />
        </>
      )}

      <View pointerEvents="box-none" style={[styles.toolbar, { top: insets.top + spacing.sm }]}>
        <ChromeButton icon={ChevronLeft} label="Back" onPress={goBack} />
        {data === undefined ? null : (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <ChromeButton icon={Ellipsis} label="More about this nudge" />
            </DropdownMenuTrigger>
            <DropdownMenuContent
              align="end"
              sideOffset={spacing.sm}
              insets={{ left: spacing.lg, right: spacing.lg }}>
              <DropdownMenuItem
                onPress={() =>
                  router.push({
                    pathname: '/organisations/[slug]',
                    params: { slug: data.organisation.slug },
                  })
                }>
                <Text>See {data.organisation.name}</Text>
              </DropdownMenuItem>
              <DropdownMenuItem onPress={() => router.dismissTo('/subscriptions')}>
                <Text>Manage subscriptions</Text>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  paper: { backgroundColor: PAPER },
  organisationName: { color: INK, fontFamily: FONT_FAMILY.semibold, fontSize: 16, lineHeight: 22 },
  metadata: { color: FAINT_INK, fontFamily: FONT_FAMILY.regular, fontSize: 14, lineHeight: 20 },
  statusVeil: { position: 'absolute', left: 0, right: 0, top: 0, backgroundColor: STATUS_VEIL },
  toolbar: {
    position: 'absolute',
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: pageInset,
  },
  chromeButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.full,
    backgroundColor: PAPER,
    borderWidth: 1,
    borderColor: 'rgba(23, 23, 23, 0.55)',
  },
  pressed: { opacity: 0.7 },
});
