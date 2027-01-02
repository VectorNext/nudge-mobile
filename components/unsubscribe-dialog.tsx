import { Info } from 'lucide-react-native';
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
import { Alert, AlertDescription as NoticeDescription } from '@/components/ui/alert';
import { Button, type ButtonProps } from '@/components/ui/button';
import { Text } from '@/components/ui/text';
import { api } from '@/lib/api';
import { useResource } from '@/lib/api/hooks';
import { ApiError } from '@/lib/api/types';
import { leavingRemovesAnswers } from '@/lib/leaving-removes-answers';
import { typeScale } from '@/lib/theme';

/**
 * The Unsubscribe button and the confirmation it asks first. The dialog stays
 * open until the channel has been left, so a failure is shown where the
 * person is looking. If leaving would delete a stored answer, an info notice
 * says so.
 */
export function UnsubscribeDialog({
  channel,
  organisation,
  size,
  variant = 'outline',
}: {
  channel: { id: string; name: string };
  organisation: string;
  size?: ButtonProps['size'];
  variant?: ButtonProps['variant'];
}) {
  const questions = useResource('questions', (api) => api.listQuestions());
  const [open, setOpen] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const [failure, setFailure] = useState<ApiError | null>(null);
  const removesAnswers =
    questions.data !== undefined &&
    leavingRemovesAnswers({ name: channel.name, organisation }, questions.data.questions);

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
          <AlertDialogDescription style={typeScale.sm}>
            Are you sure you want to unsubscribe from {channel.name}?
          </AlertDialogDescription>
        </AlertDialogHeader>
        {removesAnswers ? (
          <Alert icon={Info} variant="info" role="none">
            <NoticeDescription>
              Answers you stored for questions that only this channel asks will be removed.
            </NoticeDescription>
          </Alert>
        ) : null}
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
