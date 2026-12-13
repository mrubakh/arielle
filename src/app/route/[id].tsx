import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useContentWidth } from '../../lib/layout';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { RouteMap } from '../../components/RouteMap';
import { Button, Card } from '../../components/ui';
import { Waveform } from '../../components/Waveform';
import { getRoute } from '../../data/routes';
import { formatShortDistance } from '../../lib/geo';
import { SpeakHandle, speak } from '../../lib/narrator';
import { useSettings } from '../../lib/storage';
import { colors, radius, type } from '../../theme';

export default function RouteDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const route = getRoute(id);
  const [settings] = useSettings();
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const [previewing, setPreviewing] = useState<string | null>(null);
  const handle = useRef<SpeakHandle | undefined>(undefined);

  useEffect(() => () => handle.current?.stop(), []);

  const w = useContentWidth();
  if (!route || !settings) return <View style={{ flex: 1, backgroundColor: colors.bg }} />;
  const len = route.officialM;
  const minutes = Math.round(len / 2.7 / 60);

  const preview = (sid: string, text: string) => {
    handle.current?.stop();
    if (previewing === sid) {
      setPreviewing(null);
      return;
    }
    setPreviewing(sid);
    handle.current = speak(text, settings.rate, () => setPreviewing((p) => (p === sid ? null : p)));
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <ScrollView contentContainerStyle={{ paddingTop: insets.top + 8, paddingBottom: insets.bottom + 40, alignItems: 'center' }}>
        <View style={{ width: w, paddingHorizontal: 20 }}>
          <Pressable accessibilityRole="button" accessibilityLabel="Back" onPress={() => router.back()} hitSlop={12} style={styles.back}>
            <Text style={{ color: colors.text, fontSize: 22 }}>‹</Text>
          </Pressable>
          <Text style={[type.label, { marginTop: 12 }]}>{route.area}</Text>
          <Text style={[type.h1, { marginTop: 4 }]} accessibilityRole="header">
            {route.name}
          </Text>
          <View style={styles.stats}>
            <Stat label="Distance" value={formatShortDistance(len, settings.units)} />
            <Stat label="Stories" value={String(route.stories.length)} />
            <Stat label="About" value={`${minutes} min`} />
          </View>
          <View style={styles.mapWrap}>
            <RouteMap route={route} width={w - 40} height={Math.min(300, height * 0.32)} playedIds={[]} activeId={previewing ?? undefined} />
          </View>

          <Card style={{ marginTop: 18, borderColor: colors.accent }}>
            <Text style={[type.label, { color: colors.accent }]}>Hands free</Text>
            <Text style={[type.h2, { marginTop: 6 }]}>Auto-play near me</Text>
            <Text style={[type.dim, { marginTop: 6 }]}>Put your phone in your pocket. Each story starts by itself when you reach its spot.</Text>
            <Button
              label="Start auto-play"
              icon="◉"
              style={{ marginTop: 14 }}
              accessibilityHint="Uses your location to play each story when you reach it"
              onPress={() => {
                handle.current?.stop();
                router.push({ pathname: '/run', params: { mode: 'live', route: route.id } });
              }}
            />
          </Card>

          <Text style={[type.label, { marginTop: 28, marginBottom: 4 }]}>Or tap any story to hear it now</Text>
          <Text style={[type.dim, { fontSize: 14, marginBottom: 12 }]}>Works anywhere, no location needed.</Text>
          {route.stories.map((s, i) => {
            const on = previewing === s.id;
            return (
              <Pressable
                key={s.id}
                accessibilityRole="button"
                accessibilityLabel={on ? `Stop ${s.title}` : `Play ${s.title}`}
                onPress={() => preview(s.id, s.long)}
                style={({ pressed }) => [styles.row, on && styles.rowOn, pressed && { opacity: 0.85 }]}
              >
                <View style={[styles.play, on && { backgroundColor: colors.text }]}>
                  {on ? <Text style={{ color: colors.bg, fontSize: 14, fontWeight: '900' }}>■</Text> : <Text style={{ color: colors.bg, fontSize: 16, marginLeft: 2 }}>▶</Text>}
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={type.label}>Story {i + 1}</Text>
                  <Text style={[type.h2, { fontSize: 17, marginTop: 2 }]}>{s.title}</Text>
                  {on && <View style={{ marginTop: 8 }}><Waveform active /></View>}
                  {on && <Text style={[type.dim, { fontSize: 14, marginTop: 8 }]}>{s.long}</Text>}
                </View>
              </Pressable>
            );
          })}

          <Button
            kind="ghost"
            label="Not here today? Watch a quick demo"
            style={{ marginTop: 14 }}
            accessibilityHint="A sped-up run of this route with every story"
            onPress={() => {
              handle.current?.stop();
              router.push({ pathname: '/run', params: { mode: 'demo', route: route.id } });
            }}
          />
        </View>
      </ScrollView>
    </View>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <View style={{ flex: 1 }}>
      <Text style={[type.h2, { fontSize: 22 }]}>{value}</Text>
      <Text style={type.label}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  back: { width: 42, height: 42, borderRadius: 21, backgroundColor: colors.bgCard, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: colors.line },
  stats: { flexDirection: 'row', marginTop: 18 },
  mapWrap: { marginTop: 18, backgroundColor: colors.bgRaised, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.line, overflow: 'hidden' },
  num: { width: 34, height: 34, borderRadius: 17, backgroundColor: colors.bgRaised, alignItems: 'center', justifyContent: 'center' },
  row: { flexDirection: 'row', gap: 14, alignItems: 'flex-start', backgroundColor: colors.bgCard, borderRadius: radius.md, borderWidth: 1, borderColor: colors.line, padding: 14, marginBottom: 10 },
  rowOn: { borderColor: colors.accent },
  play: { width: 44, height: 44, borderRadius: 22, backgroundColor: colors.accent, alignItems: 'center', justifyContent: 'center' },
  previewBtn: { width: 46, height: 46, borderRadius: 23, backgroundColor: colors.bgRaised, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: colors.line },
  footer: { position: 'absolute', left: 0, right: 0, bottom: 0, paddingTop: 14, backgroundColor: 'rgba(11,21,16,0.96)', borderTopWidth: 1, borderTopColor: colors.line, alignItems: 'center' },
});
