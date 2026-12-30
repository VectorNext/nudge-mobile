import { Monitor, Moon, Sun } from 'lucide-react-native';
import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';

import { ProfileForm } from '@/components/profile-form';
import { TabScreen } from '@/components/screen';
import { ErrorNotice, ErrorState, LoadingRows } from '@/components/states';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Text } from '@/components/ui/text';
import { ToggleGroup, ToggleGroupIcon, ToggleGroupItem } from '@/components/ui/toggle-group';
import { useResource } from '@/lib/api/hooks';
import { ApiError } from '@/lib/api/types';
import {
  type Appearance,
  setAppearance,
  startOver,
  useSession,
} from '@/lib/session';
import { spacing, typeScale, useTheme } from '@/lib/theme';
import { FONT_FAMILY } from '@/lib/theme/fonts';

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  const { colors } = useTheme();

  return (
    <View style={styles.section}>
      <Text
        variant="h4"
        aria-level={2}
        style={[styles.sectionTitle, { color: colors.mutedForeground }]}>
        {title}
      </Text>
      <Card style={styles.card}>{children}</Card>
    </View>
  );
}

const APPEARANCES = [
  { value: 'system', label: 'System', icon: Monitor },
  { value: 'light', label: 'Light', icon: Sun },
  { value: 'dark', label: 'Dark', icon: Moon },
] as const;

export default function SettingsScreen() {
  const session = useSession();
  const profile = useResource('profile', (api) => api.getProfile());
  const [failure, setFailure] = useState<ApiError | null>(null);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  const remove = async () => {
    setFailure(null);

    try {
      await startOver();
    } catch (error) {
      setFailure(
        error instanceof ApiError
          ? error
          : new ApiError('unexpected', 'Nothing was deleted. Try again.')
      );
    }
  };

  return (
    <TabScreen title="Settings">
      <ScrollView contentContainerStyle={styles.content}>
        <Section title="Appearance">
          <ToggleGroup
            type="single"
            variant="outline"
            aria-label="Appearance"
            value={session.appearance}
            onValueChange={(value) => {
              if (value !== undefined) {
                setAppearance(value as Appearance);
              }
            }}>
            {APPEARANCES.map((appearance, index) => (
              <ToggleGroupItem
                key={appearance.value}
                value={appearance.value}
                isFirst={index === 0}
                isLast={index === APPEARANCES.length - 1}>
                <ToggleGroupIcon as={appearance.icon} size={16} />
                <Text>{appearance.label}</Text>
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
          <Text variant="muted">
            The app starts in light. System follows your phone’s light or dark setting. A nudge keeps
            the colours its author chose in both.
          </Text>
        </Section>

        <Section title="Profile">
          {profile.data === undefined ? (
            profile.error === undefined ? (
              <LoadingRows rows={1} />
            ) : (
              <ErrorState error={profile.error} onRetry={profile.reload} />
            )
          ) : (
            <>
              <ProfileForm
                key={JSON.stringify(profile.data)}
                initialProfile={profile.data}
                saveLabel="Save profile"
                allowClear
                onSaved={(saved) => {
                  const empty =
                    saved.postcode === null &&
                    saved.birth_year === null &&
                    saved.gender === null &&
                    saved.region_code === null;
                  setSavedNotice(empty ? 'Profile cleared' : 'Profile saved');
                  profile.reload();
                }}
              />
              {savedNotice === null ? null : (
                <Text role="status" variant="muted">
                  {savedNotice}
                </Text>
              )}
            </>
          )}
        </Section>

        <Section title="Privacy">
          <View style={styles.detail}>
            <Text style={styles.detailTitle}>No account</Text>
            <Text variant="muted">
              Nudge never asks for your name, email address, phone number, or a password.
            </Text>
          </View>
          <Separator />
          <View style={styles.detail}>
            <Text style={styles.detailTitle}>Kept on this phone</Text>
            <Text variant="muted">
              Your subscriptions live on this phone. If you delete Nudge or lose the phone, they are
              lost and cannot be recovered yet.
            </Text>
          </View>
          <Separator />
          {failure === null ? null : (
            <ErrorNotice error={failure} action="Your data was not deleted" />
          )}
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="outline">
                <Text>Delete my data</Text>
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Delete everything Nudge holds about you?</AlertDialogTitle>
                <AlertDialogDescription>
                  This removes your subscriptions, inbox, and the tokens on this phone. It cannot be
                  undone. Starting over later creates a new subscriber with an empty inbox.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>
                  <Text>Keep my data</Text>
                </AlertDialogCancel>
                <AlertDialogAction variant="destructive" onPress={remove}>
                  <Text>Delete my data</Text>
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </Section>
      </ScrollView>
    </TabScreen>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: spacing.xxl,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.xs,
    paddingBottom: spacing.xxxl,
  },
  section: { gap: spacing.sm },
  sectionTitle: { ...typeScale.sm, paddingHorizontal: spacing.xs },
  card: { gap: spacing.md, paddingHorizontal: spacing.lg },
  detail: { gap: spacing.xs },
  detailTitle: { fontFamily: FONT_FAMILY.medium },
});
