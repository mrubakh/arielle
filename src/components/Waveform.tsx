import { useEffect, useRef } from 'react';
import { Animated, Easing, View } from 'react-native';

import { colors } from '../theme';

/** Small animated bars that show the narrator is speaking. */
export function Waveform({ active, color = colors.accent }: { active: boolean; color?: string }) {
  const bars = useRef([0, 1, 2, 3, 4].map(() => new Animated.Value(0.3))).current;
  useEffect(() => {
    if (!active) {
      bars.forEach((b) => b.setValue(0.3));
      return;
    }
    const loops = bars.map((b, i) =>
      Animated.loop(
        Animated.sequence([
          Animated.timing(b, { toValue: 1, duration: 300 + i * 70, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
          Animated.timing(b, { toValue: 0.25, duration: 300 + i * 50, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
        ]),
      ),
    );
    loops.forEach((l) => l.start());
    return () => loops.forEach((l) => l.stop());
  }, [active, bars]);

  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', height: 22, gap: 3 }} accessibilityElementsHidden importantForAccessibility="no">
      {bars.map((b, i) => (
        <Animated.View key={i} style={{ width: 4, height: 22, borderRadius: 2, backgroundColor: color, transform: [{ scaleY: b }] }} />
      ))}
    </View>
  );
}
