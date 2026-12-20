import { Link } from 'expo-router';
import { Compass } from 'lucide-react-native';
import { View } from 'react-native';

import { Button } from '@/components/ui/button';
import { Empty } from '@/components/ui/empty';
import { Text } from '@/components/ui/text';

export default function NotFoundScreen() {
  return (
    <View className="bg-background flex-1 justify-center">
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
