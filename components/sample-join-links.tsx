import { router } from 'expo-router';
import { QrCode } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { PAUSED_JOIN_LINK, SAMPLE_JOIN_LINK } from '@/lib/api/demo/fixtures';
import { joinRoute, parseJoinLink } from '@/lib/join-link';
import { spacing, useTheme } from '@/lib/theme';

const styles = StyleSheet.create({
  heading: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  links: { gap: spacing.sm },
});

/**
 * Stands in for scanning a QR code. The prototype does not use the camera and
 * asks for no permission. Each button opens a sample link the way a scanned
 * code would: the link is read, and the channel is shown for the person to
 * decide on.
 */
export function SampleJoinLinks() {
  const { colors } = useTheme();
  const open = (link: string) => {
    const target = parseJoinLink(link);

    if (target !== null) {
      router.push(joinRoute(target));
    }
  };

  return (
    <Card>
      <CardHeader>
        <View style={styles.heading}>
          <Icon as={QrCode} size={18} color={colors.primary} />
          <CardTitle>Have a QR code or a link?</CardTitle>
        </View>
        <CardDescription>
          An organisation’s poster can carry a code that opens one channel. This demo does not use
          the camera, so these sample links stand in for a scan.
        </CardDescription>
      </CardHeader>
      <CardContent style={styles.links}>
        <Button variant="outline" onPress={() => open(SAMPLE_JOIN_LINK)}>
          <Text>Open a link to Fixtures</Text>
        </Button>
        <Button variant="outline" onPress={() => open(PAUSED_JOIN_LINK)}>
          <Text>Open a link to a paused channel</Text>
        </Button>
      </CardContent>
    </Card>
  );
}
