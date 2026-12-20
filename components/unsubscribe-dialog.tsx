import { useState } from 'react';
import { AccessibilityInfo } from 'react-native';

import { ErrorNotice } from '@/components/states';
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { Text } from '@/components/ui/text';
import { api } from '@/lib/api';
import { ApiError } from '@/lib/api/types';

/**
 * The Unsubscribe button and the question it asks first. The title and the
 * button both name the channel. The dialog stays open until the channel has
 * been left, so a failure is shown where the person is looking.
 */
export function UnsubscribeDialog({
  channel,
  organisation,
}: {
  channel: { id: string; name: string };
  organisation: string;
}) {
  const [open, setOpen] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const [failure, setFailure] = useState<ApiError | null>(null);

  const changeOpen = (next: boolean) => {
    setOpen(next);
    setFailure(null);
  };

  const unsubscribe = async () => {
    setLeaving(true);
    setFailure(null);

    try {
      await api.unsubscribe(channel.id);
    } catch (error) {
      setFailure(
        error instanceof ApiError ? error : new ApiError('unexpected', 'Nothing was changed. Try again.')
      );

      return;
    } finally {
      setLeaving(false);
    }

    setOpen(false);
    AccessibilityInfo.announceForAccessibility(`Unsubscribed from ${channel.name}`);
  };

  return (
    <AlertDialog open={open} onOpenChange={changeOpen}>
      <AlertDialogTrigger asChild>
        <Button variant="outline" aria-label={`Unsubscribe from ${channel.name}`}>
          <Text>Unsubscribe</Text>
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Unsubscribe from {channel.name}?</AlertDialogTitle>
          <AlertDialogDescription>
            {organisation} will stop sending you nudges from this channel. The nudges you already
            have stay in your inbox. Answers you gave only for this channel are removed.
          </AlertDialogDescription>
        </AlertDialogHeader>
        {failure === null ? null : (
          <ErrorNotice error={failure} action="You are still subscribed" />
        )}
        <AlertDialogFooter>
          <AlertDialogCancel>
            <Text>Stay subscribed</Text>
          </AlertDialogCancel>
          <Button variant="destructive" disabled={leaving} aria-busy={leaving} onPress={unsubscribe}>
            <Text>{leaving ? 'Unsubscribing…' : `Unsubscribe from ${channel.name}`}</Text>
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
