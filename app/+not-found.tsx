import { Link } from 'expo-router';
import { Compass } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';

import { Button } from '@/components/ui/button';
import { Empty } from '@/components/ui/empty';
import { Text } from '@/components/ui/text';
import { useTheme } from '@/lib/theme';

export default function NotFoundScreen() {
  const { colors } = useTheme();

  return (
    <View style={[styles.screen, { backgroundColor: colors.background }]}>
      <Empty
        icon={Compass}
        title="This screen does not exist"
        description="The link may be out of date.">
        <Link href="/" replace asChild>
          <Button>
            <Text>Go to your inbox</Text>
          </Button>
        </Link>
      </Empty>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, justifyContent: 'center' },
});
