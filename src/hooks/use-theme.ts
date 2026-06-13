/**
 * Learn more about light and dark modes:
 * https://docs.expo.dev/guides/color-schemes/
 */

import { resolveColorScheme } from '@/constants/resolve-color-scheme';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

export function useTheme() {
  const scheme = resolveColorScheme(useColorScheme());

  return Colors[scheme];
}
