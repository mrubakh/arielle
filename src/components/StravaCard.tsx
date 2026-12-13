import { useEffect, useState } from 'react';
import { Text, View } from 'react-native';

import { ROUTES } from '../data/routes';
import { formatDistance, formatPace } from '../lib/geo';
import { connectStrava, disconnectStrava, finishWebSignIn, syncStrava, useStrava } from '../lib/strava';
import { colors, type } from '../theme';
import { Button, Card } from './ui';

const STRAVA_ORANGE = '#FC5200';

/** The story route whose length is closest to the runner's usual run. */
export function routeForUsualRun(typicalM?: number) {
  if (!typicalM) return undefined;
  return [...ROUTES].sort((a, b) => Math.abs(a.officialM - typicalM) - Math.abs(b.officialM - typicalM))[0];
}

/** Connect, sync, or disconnect Strava, and show what Arielle learned from it. */
export function StravaCard({ units }: { units: 'mi' | 'km' }) {
  const strava = useStrava();
  const [msg, setMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    finishWebSignIn().then((err) => err && setMsg(err));
  }, []);

  const run = async (fn: () => Promise<unknown>) => {
    setBusy(true);
    setMsg(null);
    try {
      const err = await fn();
      if (typeof err === 'string') setMsg(err);
    } catch (e: any) {
      setMsg(e?.message ?? 'Could not reach Strava.');
    } finally {
      setBusy(false);
    }
  };

  const fit = routeForUsualRun(strava?.typicalM);

  return (
    <Card style={{ marginTop: 28 }}>
      <Text style={[type.label, { color: STRAVA_ORANGE }]}>Strava</Text>
      {!strava ? (
        <>
          <Text style={[type.dim, { marginTop: 6 }]}>
            Connect Strava so Arielle knows your usual pace from the first step, picks stories that fit it, and can add the stories you heard to your runs.
          </Text>
          <Button label={busy ? 'Opening Strava…' : 'Connect with Strava'} style={{ marginTop: 12 }} onPress={() => !busy && run(connectStrava)} />
        </>
      ) : (
        <>
          <Text style={[type.h2, { marginTop: 6 }]}>Connected{strava.name ? ` as ${strava.name}` : ''}</Text>
          {strava.typicalMps ? (
            <View style={{ marginTop: 8, gap: 4 }}>
              <Text style={type.dim}>
                Usual run: {formatDistance(strava.typicalM ?? 0, units)} at {formatPace(strava.typicalMps, units)} per {units}, from your last {Math.min(20, strava.recent?.length ?? 0)} runs.
              </Text>
              {fit && <Text style={type.dim}>Best story route for it: {fit.name}.</Text>}
            </View>
          ) : (
            <Text style={[type.dim, { marginTop: 8 }]}>No recent runs found yet.</Text>
          )}
          <View style={{ flexDirection: 'row', gap: 8, marginTop: 12 }}>
            <Button kind="secondary" label={busy ? 'Syncing…' : 'Sync now'} style={{ flex: 1 }} onPress={() => !busy && run(syncStrava)} />
            <Button kind="ghost" label="Disconnect" style={{ flex: 1 }} onPress={() => run(disconnectStrava)} />
          </View>
        </>
      )}
      {!!msg && <Text style={[type.dim, { marginTop: 10, color: colors.text }]}>{msg}</Text>}
    </Card>
  );
}
