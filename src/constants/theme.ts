/**
 * Below are the colors that are used in the app. The colors are defined in the light and dark mode.
 * There are many other ways to style your app. For example, [Nativewind](https://www.nativewind.dev/), [Tamagui](https://tamagui.dev/), [unistyles](https://reactnativeunistyles.vercel.app), etc.
 */

import '@/global.css';

import { Platform } from 'react-native';

export { Colors, type ThemeColor } from './colors';
export { MaxContentWidth, Radius, Shadows, Spacing } from './metrics';
export {
  getScrollIndicatorStyle,
  ScreenContentColumn,
  type ColorSchemeName,
} from './scroll-layout';

export const Fonts = Platform.select({
  ios: {
    sans: 'PlusJakartaSans_500Medium',
    sansBold: 'PlusJakartaSans_700Bold',
    sansSemiBold: 'PlusJakartaSans_600SemiBold',
    serif: 'ui-serif',
    rounded: 'ui-rounded',
    mono: 'ui-monospace',
  },
  default: {
    sans: 'PlusJakartaSans_500Medium',
    sansBold: 'PlusJakartaSans_700Bold',
    sansSemiBold: 'PlusJakartaSans_600SemiBold',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: 'var(--font-display)',
    sansBold: 'var(--font-display)',
    sansSemiBold: 'var(--font-display)',
    serif: 'var(--font-serif)',
    rounded: 'var(--font-rounded)',
    mono: 'var(--font-mono)',
  },
});

export const BottomTabInset = Platform.select({ ios: 50, android: 80 }) ?? 0;
