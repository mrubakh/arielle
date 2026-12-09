import { Platform, useWindowDimensions } from 'react-native';

/** Usable content width, capped so the app reads well on tablets and desktop browsers. */
export function useContentWidth(max = 640): number {
  const { width } = useWindowDimensions();
  const real =
    Platform.OS === 'web' && typeof document !== 'undefined'
      ? Math.min(width, document.documentElement.clientWidth || width)
      : width;
  return Math.min(real, max);
}
