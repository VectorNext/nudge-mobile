import Svg, { Path } from 'react-native-svg';

/**
 * The Nudge mark. The same paths as app-logo-icon.tsx in nudge-web, and as the
 * app icon drawn by scripts/render-brand-assets.js.
 *
 * It is decoration. Name the app in text beside it.
 */
export function NudgeMark({ size, color }: { size: number; color: string }) {
  return (
    <Svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden>
      <Path d="M22 14a8 8 0 0 1-8 8" />
      <Path d="M18 11v-1a2 2 0 0 0-2-2a2 2 0 0 0-2 2" />
      <Path d="M14 10V9a2 2 0 0 0-2-2a2 2 0 0 0-2 2v1" />
      <Path d="M10 9.5V4a2 2 0 0 0-2-2a2 2 0 0 0-2 2v10" />
      <Path d="M18 11a2 2 0 1 1 4 0v3a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.86-5.99-2.34l-3.6-3.6a2 2 0 0 1 2.83-2.82L7 15" />
    </Svg>
  );
}
