/**
 * The Inter files bundled with the app. Nothing is fetched at run time.
 *
 * Each weight and style is a separate file with its own family name, so text
 * names the file it wants. Asking a phone for `fontWeight: '600'` inside one
 * family is unreliable: Android draws a fake bold instead. The weight classes
 * in tailwind.config.js use these same names.
 *
 * The portal loads 400, 500, and 600. The app adds 700 and the italics because
 * the nudge tokens ask for 700 headings and a paragraph can be bold or italic.
 */
export const FONT_FAMILY = {
  regular: 'Inter_400Regular',
  medium: 'Inter_500Medium',
  semibold: 'Inter_600SemiBold',
  bold: 'Inter_700Bold',
  italic: 'Inter_400Regular_Italic',
  boldItalic: 'Inter_700Bold_Italic',
} as const;

export const FONT_FILES = {
  [FONT_FAMILY.regular]: require('@expo-google-fonts/inter/400Regular/Inter_400Regular.ttf'),
  [FONT_FAMILY.medium]: require('@expo-google-fonts/inter/500Medium/Inter_500Medium.ttf'),
  [FONT_FAMILY.semibold]: require('@expo-google-fonts/inter/600SemiBold/Inter_600SemiBold.ttf'),
  [FONT_FAMILY.bold]: require('@expo-google-fonts/inter/700Bold/Inter_700Bold.ttf'),
  [FONT_FAMILY.italic]: require('@expo-google-fonts/inter/400Regular_Italic/Inter_400Regular_Italic.ttf'),
  [FONT_FAMILY.boldItalic]: require('@expo-google-fonts/inter/700Bold_Italic/Inter_700Bold_Italic.ttf'),
};

/**
 * The Inter file for a weight from the nudge tokens. A weight between the
 * bundled ones takes the nearest file.
 */
export function fontFamilyForWeight(weight: number): string {
  if (weight >= 700) {
    return FONT_FAMILY.bold;
  }

  if (weight >= 600) {
    return FONT_FAMILY.semibold;
  }

  if (weight >= 500) {
    return FONT_FAMILY.medium;
  }

  return FONT_FAMILY.regular;
}
