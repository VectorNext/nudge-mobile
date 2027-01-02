import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ErrorNotice } from '@/components/states';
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
import { Separator } from '@/components/ui/separator';
import { Text } from '@/components/ui/text';
import { ApiError } from '@/lib/api/types';
import { startOver } from '@/lib/session';
import { pageInset, spacing, useTheme } from '@/lib/theme';
import { FONT_FAMILY } from '@/lib/theme/fonts';

/**
 * What Nudge holds, and the way to delete it. Starting over later creates a
 * new subscriber with an empty inbox.
 */
export default function SettingsPrivacyScreen() {
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const [failure, setFailure] = useState<ApiError | null>(null);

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
    <ScrollView
      style={[styles.screen, { backgroundColor: colors.background }]}
      contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + spacing.xxl }]}>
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
              This removes your subscriptions, question answers, inbox, and the tokens on this phone.
              It cannot be undone. Starting over later creates a new subscriber with an empty inbox.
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
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: {
    gap: spacing.md,
    paddingHorizontal: pageInset,
    paddingTop: spacing.md,
  },
  detail: { gap: spacing.xs },
  detailTitle: { fontFamily: FONT_FAMILY.medium },
});
