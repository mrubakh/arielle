import * as Clipboard from 'expo-clipboard';
import { useState } from 'react';
import { Share, StyleSheet, Text, View } from 'react-native';

import { getRoute } from '../data/routes';
import { formatDistance, formatDuration, formatPace } from '../lib/geo';
import { RunRecord, Settings, updateRun } from '../lib/storage';
import { addToStrava, stravaNote, useStrava } from '../lib/strava';
import { colors, radius, type } from '../theme';
import { RouteMap } from './RouteMap';
import { Button, Card } from './ui';

/** The after-run recap: map with your trail and stories, stats, and Strava. */
export function RunRecap({ run, settings, width, saved = true }: { run: RunRecord; settings: Settings; width: number; saved?: boolean }) {
  const strava = useStrava();
  const route = getRoute(run.routeId);
  const [status, setStatus] = useState<string | null>(run.stravaActivity ? `Added to “${run.stravaActivity}” on Strava.` : null);
  const [busy, setBusy] = useState(false);
  const pace = run.durationS > 0 ? run.distanceM / run.durationS : 0;
  const trail = run.trail?.map(([lat, lng]) => ({ lat, lng }));
  const real = run.mode !== 'demo';

  const share = () => {
    const lines = [
      `I just ${real ? 'ran' : 'took a demo run of'} ${run.title} with Arielle: ${formatDistance(run.distanceM, settings.units)} in ${formatDuration(run.durationS)}.`,
      run.stories.length ? `Stories I heard: ${run.stories.join(', ')}.` : '',
      'Arielle tells you the history of the places you run past. arielle-i6sh.vercel.app',
    ];
    Share.share({ message: lines.filter(Boolean).join('\n\n') }).catch(() => {});
  };

  const sendToStrava = async () => {
    setBusy(true);
    try {
      const name = await addToStrava(run.date, run.title, run.stories);
      if (saved) await updateRun(run.id, { stravaActivity: name });
      setStatus(`Added to “${name}” on Strava.`);
    } catch (e: any) {
      setStatus(e?.message ?? 'Could not reach Strava.');
    } finally {
      setBusy(false);
    }
  };

  const copyForStrava = async () => {
    await Clipboard.setStringAsync(stravaNote(run.title, run.stories)).catch(() => {});
    setStatus('Copied. Paste it into your Strava activity’s description.');
  };

  return (
    <View>
      <Text style={[type.dim, { marginTop: 4 }]}>{run.title}</Text>
      {route && (
        <View style={styles.map}>
          <RouteMap route={route} width={width} height={Math.round(width * 0.8)} trail={trail && trail.length > 1 ? trail : undefined} playedIds={run.storyIds ?? []} />
        </View>
      )}
      <Card style={{ marginTop: 16, flexDirection: 'row' }}>
        <Stat value={(run.distanceM / (settings.units === 'mi' ? 1609.344 : 1000)).toFixed(2)} label={settings.units === 'mi' ? 'Miles' : 'Km'} />
        <Stat value={formatDuration(run.durationS)} label="Time" />
        <Stat value={formatPace(pace, settings.units)} label={`Pace /${settings.units}`} />
      </Card>
      <Text style={[type.label, { marginTop: 24, marginBottom: 8 }]}>{run.stories.length} stories heard</Text>
      {run.stories.length === 0 && <Text style={type.dim}>No stories this time. Run past a landmark and Arielle will tell you about it.</Text>}
      {run.stories.map((s, i) => (
        <View key={`${s}-${i}`} style={styles.heard}>
          <Text style={{ color: colors.moss, fontWeight: '800' }}>✓</Text>
          <Text style={[type.body, { flex: 1 }]}>{s}</Text>
        </View>
      ))}

      {real && run.stories.length > 0 && (
        <Card style={{ marginTop: 22 }}>
          <Text style={[type.label, { color: '#FC5200' }]}>Strava</Text>
          {strava?.canWrite ? (
            <>
              <Text style={[type.dim, { marginTop: 6 }]}>Add the stories you heard to this run’s Strava description.</Text>
              {!run.stravaActivity && (
                <Button label={busy ? 'Adding…' : 'Add to Strava'} style={{ marginTop: 12 }} onPress={busy ? () => {} : sendToStrava} />
              )}
            </>
          ) : (
            <>
              <Text style={[type.dim, { marginTop: 6 }]}>Copy a note with your stories for your Strava description. Connect Strava in Settings to add it for you.</Text>
              <Button kind="secondary" label="Copy for Strava" style={{ marginTop: 12 }} onPress={copyForStrava} />
            </>
          )}
          {!!status && <Text style={[type.dim, { marginTop: 10, color: colors.text }]}>{status}</Text>}
        </Card>
      )}

      <Button label="Share" icon="↗" style={{ marginTop: 22 }} onPress={share} />
    </View>
  );
}

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <View style={{ flex: 1 }}>
      <Text style={[type.stat, { fontSize: 26 }]}>{value}</Text>
      <Text style={type.label}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  map: { marginTop: 18, backgroundColor: colors.bgRaised, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.line, overflow: 'hidden', alignItems: 'center' },
  heard: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: colors.line },
});
