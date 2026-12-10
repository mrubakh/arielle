import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useContentWidth } from '../lib/layout';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Wordmark } from '../components/Wordmark';
import { RouteMap } from '../components/RouteMap';
import { Button } from '../components/ui';
import { Waveform } from '../components/Waveform';
import { ROUTES } from '../data/routes';
import { saveSettings } from '../lib/storage';
import { colors, type } from '../theme';

const SLIDES = [
  { title: 'Run. Listen. Discover.', body: 'Arielle tells you the stories behind the places you run past, right in your ears.' },
  { title: 'Perfectly timed', body: 'Stories start as you reach each landmark and fit your pace, so you never miss the good part.' },
  { title: 'Your location stays yours', body: 'Arielle only uses your location during a run, to know which story to tell. Nothing is uploaded. Tip: wear headphones and keep your phone in your pocket. Arielle does the rest.' },
];

export default function Onboarding() {
  const [i, setI] = useState(0);
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const w = useContentWidth(520);
  const done = async () => {
    await saveSettings({ onboarded: true });
    router.replace('/');
  };
  const slide = SLIDES[i];

  return (
    <LinearGradient colors={['#173323', colors.bg]} style={{ flex: 1, alignItems: 'center', paddingTop: insets.top + 12, paddingBottom: insets.bottom + 20 }}>
      <View style={{ width: w, paddingHorizontal: 24, flex: 1 }}>
        <Pressable accessibilityRole="button" accessibilityLabel="Skip the introduction" onPress={done} style={{ alignSelf: 'flex-end', paddingVertical: 12, paddingHorizontal: 14 }} hitSlop={10}>
          <Text style={{ color: colors.textDim, fontWeight: '700', fontSize: 16 }}>Skip</Text>
        </Pressable>
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
          {i === 0 && <View style={{ marginBottom: 18 }}><Wordmark height={54} /></View>}
          {i === 0 && <RouteMap route={ROUTES[0]} width={Math.min(240, w - 80)} height={Math.min(360, height * 0.42)} />}
          {i === 1 && (
            <View style={styles.bubble}>
              <Waveform active />
              <Text style={[type.h2, { marginTop: 14, textAlign: 'center' }]}>Harlem Hill and the first marathon</Text>
              <Text style={[type.dim, { marginTop: 6, textAlign: 'center' }]}>In 1970, 127 runners paid one dollar…</Text>
            </View>
          )}
          {i === 2 && (
            <View style={[styles.bubble, { alignItems: 'center' }]}>
              <Text style={{ fontSize: 64, color: colors.accent }}>◎</Text>
            </View>
          )}
        </View>
        <Text style={[type.h1, { fontSize: 32, textAlign: 'center' }]} accessibilityRole="header">
          {slide.title}
        </Text>
        <Text style={[type.dim, { fontSize: 17, textAlign: 'center', marginTop: 10, lineHeight: 24 }]}>{slide.body}</Text>
        <View style={styles.dots}>
          {SLIDES.map((_, k) => (
            <View key={k} style={[styles.dot, k === i && styles.dotOn]} />
          ))}
        </View>
        <Button big label={i < SLIDES.length - 1 ? 'Next' : 'Get started'} onPress={() => (i < SLIDES.length - 1 ? setI(i + 1) : done())} />
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  bubble: { backgroundColor: colors.bgCard, borderRadius: 28, padding: 28, borderWidth: 1, borderColor: colors.line, maxWidth: 320, alignItems: 'center' },
  dots: { flexDirection: 'row', justifyContent: 'center', gap: 8, marginVertical: 26 },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.line },
  dotOn: { width: 24, backgroundColor: colors.accent },
});
