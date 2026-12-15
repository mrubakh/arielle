import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { Pressable, ScrollView, Text, useWindowDimensions, View } from 'react-native';
import { useContentWidth } from '../lib/layout';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button, Card } from '../components/ui';
import { formatDistance, formatDuration } from '../lib/geo';
import { deleteRun, loadRuns, RunRecord, updateRun, useSettings } from '../lib/storage';
import { addToStrava, useStrava } from '../lib/strava';
import { colors, type } from '../theme';

export default function Journal() {
  const [settings] = useSettings();
  const [runs, setRuns] = useState<RunRecord[]>([]);
  const strava = useStrava();
  const [stravaMsg, setStravaMsg] = useState<Record<string, string>>({});
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const w = useContentWidth();

  useFocusEffect(
    useCallback(() => {
      loadRuns().then(setRuns);
    }, []),
  );

  const units = settings?.units ?? 'mi';
  const live = runs.filter((r) => r.mode !== 'demo');
  const totalM = live.reduce((a, r) => a + r.distanceM, 0);
  const storyCount = new Set(runs.flatMap((r) => r.stories)).size;

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.bg }} contentContainerStyle={{ paddingTop: insets.top + 8, paddingBottom: 60, alignItems: 'center' }}>
      <View style={{ width: w, paddingHorizontal: 20 }}>
        <Pressable accessibilityRole="button" accessibilityLabel="Back" onPress={() => router.back()} hitSlop={12} style={{ width: 42, height: 42, borderRadius: 21, backgroundColor: colors.bgCard, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: colors.line }}>
          <Text style={{ color: colors.text, fontSize: 22 }}>‹</Text>
        </Pressable>
        <Text style={[type.h1, { marginTop: 14 }]} accessibilityRole="header">
          Journal
        </Text>
        <Card style={{ marginTop: 16, flexDirection: 'row' }}>
          <Big value={String(live.length)} label="Runs" />
          <Big value={formatDistance(totalM, units).split(' ')[0]} label={units === 'mi' ? 'Miles' : 'Km'} />
          <Big value={String(storyCount)} label="Stories heard" />
        </Card>
        {runs.length === 0 && (
          <View style={{ marginTop: 40, alignItems: 'center' }}>
            <Text style={[type.h2, { textAlign: 'center' }]}>Your runs will live here</Text>
            <Text style={[type.dim, { textAlign: 'center', marginTop: 8 }]}>Every story you hear gets collected, run by run.</Text>
            <Button label="Pick a route" style={{ marginTop: 20, minWidth: 220 }} onPress={() => router.replace('/')} />
          </View>
        )}
        {runs.map((r) => (
          <Card key={r.id} style={{ marginTop: 12 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <View style={{ flex: 1 }}>
                <Text style={type.label}>
                  {new Date(r.date).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })}
                  {r.mode === 'demo' ? ' · Demo' : r.mode === 'explore' ? ' · Explore' : r.mode === 'go' ? ' · Free run' : ''}
                </Text>
                <Text style={[type.h2, { marginTop: 4 }]}>{r.title}</Text>
                <Text style={[type.dim, { marginTop: 4 }]}>
                  {formatDistance(r.distanceM, units)} · {formatDuration(r.durationS)} · {r.stories.length} stories
                </Text>
              </View>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`Delete run ${r.title}`}
                hitSlop={10}
                onPress={async () => {
                  await deleteRun(r.id);
                  setRuns(await loadRuns());
                }}
              >
                <Text style={{ color: colors.textFaint, fontSize: 18 }}>✕</Text>
              </Pressable>
            </View>
            {r.stories.length > 0 && (
              <Text style={[type.dim, { marginTop: 10, fontSize: 14 }]} numberOfLines={3}>
                {r.stories.join(' · ')}
              </Text>
            )}
            {r.mode !== 'demo' && r.stories.length > 0 && (r.stravaActivity || strava?.canWrite) && (
              <View style={{ marginTop: 10 }}>
                {r.stravaActivity ? (
                  <Text style={[type.dim, { fontSize: 14, color: '#FC5200' }]}>On Strava: {r.stravaActivity}</Text>
                ) : (
                  <Button
                    kind="ghost"
                    label="Add stories to Strava"
                    onPress={async () => {
                      try {
                        const name = await addToStrava(r.date, r.title, r.stories);
                        await updateRun(r.id, { stravaActivity: name });
                        setRuns(await loadRuns());
                      } catch (e: any) {
                        setStravaMsg((m) => ({ ...m, [r.id]: e?.message ?? 'Could not reach Strava.' }));
                      }
                    }}
                  />
                )}
                {!!stravaMsg[r.id] && <Text style={[type.dim, { fontSize: 14 }]}>{stravaMsg[r.id]}</Text>}
              </View>
            )}
          </Card>
        ))}
      </View>
    </ScrollView>
  );
}

function Big({ value, label }: { value: string; label: string }) {
  return (
    <View style={{ flex: 1 }}>
      <Text style={[type.stat, { fontSize: 28 }]}>{value}</Text>
      <Text style={type.label}>{label}</Text>
    </View>
  );
}
