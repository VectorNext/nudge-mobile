import { Monitor, Moon, Sun } from 'lucide-react-native';
import { useState } from 'react';
import { AccessibilityInfo, ScrollView, View } from 'react-native';

import { TabScreen } from '@/components/screen';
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
import { SwitchRow } from '@/components/ui/option';
import { Separator } from '@/components/ui/separator';
import { Text } from '@/components/ui/text';
import { ToggleGroup, ToggleGroupIcon, ToggleGroupItem } from '@/components/ui/toggle-group';
import { api } from '@/lib/api';
import { useConnection, useResource } from '@/lib/api/hooks';
import { ApiError } from '@/lib/api/types';
import {
  type Appearance,
  resetDemo,
  setAppearance,
  setNotifications,
  useSession,
} from '@/lib/session';

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View className="gap-2">
      <Text variant="h4" aria-level="2" className="text-muted-foreground px-1 text-sm">
        {title}
      </Text>
      <View className="bg-card border-border gap-3 rounded-xl border p-4">{children}</View>
    </View>
  );
}

const APPEARANCES = [
  { value: 'system', label: 'System', icon: Monitor },
  { value: 'light', label: 'Light', icon: Sun },
  { value: 'dark', label: 'Dark', icon: Moon },
] as const;

/**
 * The answers held for this person, and the way to take them back. Clearing
 * them leaves every subscription in place.
 */
function Answers() {
  const answers = useResource('answers', (api) => api.countAnswers());
  const [clearing, setClearing] = useState(false);
  const [failure, setFailure] = useState<ApiError | null>(null);
  const count = answers.data ?? 0;

  const clear = async () => {
    setClearing(true);
    setFailure(null);

    try {
      await api.clearAnswers();
      AccessibilityInfo.announceForAccessibility('Your answers were removed');
    } catch (error) {
      setFailure(
        error instanceof ApiError ? error : new ApiError('unexpected', 'Nothing was changed. Try again.')
      );
    } finally {
      setClearing(false);
    }
  };

  return (
    <View className="gap-3">
      <View className="gap-1">
        <Text className="font-medium">Your answers</Text>
        <Text className="text-muted-foreground text-sm">
          {answers.data === undefined
            ? 'Answers you give when you subscribe are listed here.'
            : count === 0
              ? 'You have not answered any questions.'
              : count === 1
                ? 'You have answered 1 question. An organisation sees how many people gave each answer, not who.'
                : `You have answered ${count} questions. An organisation sees how many people gave each answer, not who.`}
        </Text>
      </View>
      {failure === null ? null : (
        <ErrorNotice error={failure} action="Your answers were not removed" />
      )}
      <Button variant="outline" disabled={count === 0 || clearing} onPress={clear}>
        <Text>{clearing ? 'Removing…' : 'Remove my answers'}</Text>
      </Button>
    </View>
  );
}

export default function SettingsScreen() {
  const session = useSession();
  const connection = useConnection();

  return (
    <TabScreen title="Settings">
      <ScrollView contentContainerClassName="gap-6 px-4 pb-8 pt-1">
        <Section title="Appearance">
          <ToggleGroup
            type="single"
            variant="outline"
            aria-label="Appearance"
            value={session.appearance}
            onValueChange={(value) => {
              // Pressing the chosen one again gives no value. The choice stays.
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
          <Text className="text-muted-foreground text-sm">
            System follows your phone’s light or dark setting. A nudge keeps the colours its author
            chose in both.
          </Text>
        </Section>

        <Section title="Notifications">
          <SwitchRow
            label="Allow notifications"
            description="A sample switch. This demo never asks your phone for permission and sends no notifications."
            checked={session.notifications}
            onCheckedChange={setNotifications}
          />
          <Separator />
          <Text className="text-muted-foreground text-sm">
            Each channel has its own choice in Subscriptions. Subscribing never turns
            notifications on.
          </Text>
        </Section>

        <Section title="Privacy">
          <View className="gap-1">
            <Text className="font-medium">No account</Text>
            <Text className="text-muted-foreground text-sm">
              Nudge never asks for your name, email address, phone number, or a password.
            </Text>
          </View>
          <Separator />
          <Answers />
          <Separator />
          <View className="gap-1">
            <Text className="font-medium">Details about you</Text>
            <Text className="text-muted-foreground text-sm">
              The full app will let you add optional details, such as a postcode or a year of
              birth, and take them back. This demo does not ask for any.
            </Text>
          </View>
          <Separator />
          <View className="gap-1">
            <Text className="font-medium">Kept on this phone</Text>
            <Text className="text-muted-foreground text-sm">
              In the full app your subscriptions live on this phone. If you delete Nudge or lose
              the phone, they are lost and cannot be recovered yet.
            </Text>
          </View>
        </Section>

        <Section title="Demo">
          <SwitchRow
            label="Behave as if there is no connection"
            description="Every screen fails to load, and every change fails, until this is off."
            checked={connection === 'offline'}
            onCheckedChange={(offline) => api.setConnection(offline ? 'offline' : 'online')}
          />
          <Separator />
          <Text className="text-muted-foreground text-sm">
            Everything here is sample data held in memory. It starts again when the app reloads.
          </Text>
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="outline">
                <Text>Reset the demo</Text>
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Reset the demo?</AlertDialogTitle>
                <AlertDialogDescription>
                  This clears your sample subscriptions, answers, notification choices, and inbox,
                  and returns to the welcome screen. Nothing was sent anywhere, so there is nothing
                  to delete anywhere else.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>
                  <Text>Keep the demo as it is</Text>
                </AlertDialogCancel>
                <AlertDialogAction variant="destructive" onPress={resetDemo}>
                  <Text>Reset the demo</Text>
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </Section>
      </ScrollView>
    </TabScreen>
  );
}
