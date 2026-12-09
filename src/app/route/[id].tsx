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
      <ScrollView contentContainerStyle={{ paddingTop: insets.top + 8, paddingBottom: 140, alignItems: 'center' }}>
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
            <RouteMap route={route} width={w - 40} height={Math.min(440, height * 0.48)} />
          </View>
          <Text style={[type.body, { marginTop: 16, color: colors.textDim }]}>{route.blurb}</Text>

          <Text style={[type.label, { marginTop: 28, marginBottom: 10 }]}>Stories on this route</Text>
          {route.stories.map((s, i) => (
            <Card key={s.id} style={{ marginBottom: 10, flexDirection: 'row', gap: 12, alignItems: 'center' }}>
              <View style={styles.num}>
                <Text style={{ color: colors.accent, fontWeight: '800' }}>{i + 1}</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[type.h2, { fontSize: 17 }]}>{s.title}</Text>
                <Text style={[type.dim, { fontSize: 14, marginTop: 2 }]} numberOfLines={previewing === s.id ? undefined : 2}>
                  {s.short}
                </Text>
              </View>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={previewing === s.id ? `Stop preview of ${s.title}` : `Preview ${s.title}`}
                onPress={() => preview(s.id, s.short)}
                style={styles.previewBtn}
                hitSlop={6}
              >
                {previewing === s.id ? <Waveform active /> : <Text style={{ color: colors.text, fontSize: 16 }}>▶</Text>}
              </Pressable>
            </Card>
          ))}
        </View>
      </ScrollView>
      <View style={[styles.footer, { paddingBottom: insets.bottom + 14 }]}>
        <View style={{ width: w, paddingHorizontal: 20, flexDirection: 'row', gap: 10 }}>
          <Button
            kind="secondary"
            label="Demo"
            icon="▶"
            style={{ flex: 1 }}
            accessibilityHint="Watch a sped-up run of this route with narration"
            onPress={() => {
              handle.current?.stop();
              router.push({ pathname: '/run', params: { mode: 'demo', route: route.id } });
            }}
          />
          <Button
            label="Start run"
            style={{ flex: 2 }}
            accessibilityHint="Uses your location to tell stories as you run this route"
            onPress={() => {
              handle.current?.stop();
              router.push({ pathname: '/run', params: { mode: 'live', route: route.id } });
            }}
          />
        </View>
      </View>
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
  previewBtn: { width: 46, height: 46, borderRadius: 23, backgroundColor: colors.bgRaised, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: colors.line },
  footer: { position: 'absolute', left: 0, right: 0, bottom: 0, paddingTop: 14, backgroundColor: 'rgba(11,21,16,0.96)', borderTopWidth: 1, borderTopColor: colors.line, alignItems: 'center' },
});
