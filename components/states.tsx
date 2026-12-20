import { CircleAlert, SearchX, WifiOff } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';

import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Empty } from '@/components/ui/empty';
import { Skeleton } from '@/components/ui/skeleton';
import { Text } from '@/components/ui/text';
import { useConnection } from '@/lib/api/hooks';
import type { ApiError } from '@/lib/api/types';
import { radius, spacing } from '@/lib/theme';

const styles = StyleSheet.create({
  rows: { gap: spacing.md, paddingHorizontal: spacing.lg, paddingVertical: spacing.sm },
  row: { flexDirection: 'row', gap: spacing.md, paddingHorizontal: spacing.lg },
  tile: { width: 44, height: 44, borderRadius: radius.lg },
  copy: { flex: 1, gap: spacing.sm, paddingVertical: spacing.xxs },
});

const OFFLINE_IN_DEMO =
  'This demo is set to behave as if there is no connection. Turn that off in Settings.';

/**
 * Placeholder rows while a list loads. A screen reader hears "Loading" once,
 * not each grey bar.
 */
export function LoadingRows({ rows = 4 }: { rows?: number }) {
  return (
    <View
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel="Loading"
      style={styles.rows}>
      {Array.from({ length: rows }, (_, index) => (
        <Card key={index} style={styles.row}>
          <Skeleton style={styles.tile} />
          <View style={styles.copy}>
            <Skeleton style={{ width: '40%' }} />
            <Skeleton style={{ width: '80%' }} />
            <Skeleton style={{ width: '60%' }} />
          </View>
        </Card>
      ))}
    </View>
  );
}

/**
 * What a screen shows when it could not load. It is announced when it
 * appears. A failure that trying again can fix has a Try again button.
 */
export function ErrorState({ error, onRetry }: { error: ApiError; onRetry: () => void }) {
  const connection = useConnection();

  if (error.kind === 'not_found') {
    return (
      <View role="alert">
        <Empty icon={SearchX} title="Not found" description={error.message} />
      </View>
    );
  }

  const offline = error.kind === 'offline';

  return (
    <View role="alert">
      <Empty
        icon={offline ? WifiOff : CircleAlert}
        title={offline ? 'Nudge could not be reached' : 'Something went wrong'}
        description={
          offline && connection === 'offline'
            ? OFFLINE_IN_DEMO
            : offline
              ? 'Check your connection, then try again.'
              : 'Nothing was changed. Try again.'
        }>
        <Button onPress={onRetry}>
          <Text>Try again</Text>
        </Button>
      </Empty>
    </View>
  );
}

/**
 * For an action that failed, or a refresh that failed while older content is
 * still on the screen. It is announced when it appears.
 */
export function ErrorNotice({ error, action }: { error: ApiError; action: string }) {
  const connection = useConnection();
  const offline = error.kind === 'offline';

  return (
    <Alert icon={offline ? WifiOff : CircleAlert} variant="destructive">
      <AlertTitle>{action}</AlertTitle>
      <AlertDescription>
        {offline && connection === 'offline'
          ? OFFLINE_IN_DEMO
          : offline
            ? 'Nudge could not be reached. Check your connection, then try again.'
            : error.message}
      </AlertDescription>
    </Alert>
  );
}
