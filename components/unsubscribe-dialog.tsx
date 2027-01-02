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
import { Button, type ButtonProps } from '@/components/ui/button';
import { Text } from '@/components/ui/text';
import { api } from '@/lib/api';
import { ApiError } from '@/lib/api/types';

/**
 * The Unsubscribe button and the confirmation it asks first. The dialog stays
 * open until the channel has been left, so a failure is shown where the
 * person is looking.
 */
export function UnsubscribeDialog({
  channel,
  size,
  variant = 'outline',
}: {
  channel: { id: string; name: string };
  size?: ButtonProps['size'];
  variant?: ButtonProps['variant'];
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
        error instanceof ApiError
          ? error
          : new ApiError('unexpected', 'Nothing was changed. Try again.')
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
        <Button variant={variant} size={size} aria-label={`Unsubscribe from ${channel.name}`}>
          <Text>Unsubscribe</Text>
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Unsubscribe</AlertDialogTitle>
          <AlertDialogDescription>
            Are you sure you want to unsubscribe from {channel.name}?
          </AlertDialogDescription>
        </AlertDialogHeader>
        {failure === null ? null : (
          <ErrorNotice error={failure} action="You are still subscribed" />
        )}
        <AlertDialogFooter>
          <AlertDialogCancel>
            <Text>Stay subscribed</Text>
          </AlertDialogCancel>
          <Button
            variant="destructive"
            disabled={leaving}
            aria-busy={leaving}
            onPress={unsubscribe}>
            <Text>{leaving ? 'Unsubscribing…' : 'Unsubscribe'}</Text>
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
