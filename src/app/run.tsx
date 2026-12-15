import { useKeepAwake } from 'expo-keep-awake';
import { router, useLocalSearchParams } from 'expo-router';
import { useMemo, useRef, useState } from 'react';
import { Pressable, ScrollView, Share, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useContentWidth } from '../lib/layout';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Line, Text as SvgText } from 'react-native-svg';

import { RouteMap } from '../components/RouteMap';
import { Button, Card } from '../components/ui';
import { Waveform } from '../components/Waveform';
import { getRoute } from '../data/routes';
import { nearestPool } from '../data/pool';
import { distance, formatDistance, formatDuration, formatPace, formatShortDistance, LatLng, projectOnPath } from '../lib/geo';
import { RunRecord, saveRun, Settings, useSettings } from '../lib/storage';
import { RunRecap } from '../components/RunRecap';
import { RunMode, useRunEngine } from '../lib/useRunEngine';
import type { NearbyPlace } from '../lib/wiki';
import { colors, radius, type } from '../theme';

export default function RunScreen() {
  const [settings] = useSettings();
  if (!settings) return <View style={{ flex: 1, backgroundColor: colors.bg }} />;
  return <Run settings={settings} />;
}

function Run({ settings }: { settings: Settings }) {
  useKeepAwake();
  const params = useLocalSearchParams<{ mode?: string; route?: string }>();
  const mode = (params.mode as RunMode) ?? 'live';
  const route = getRoute(params.route);
  const engine = useRunEngine({ mode, route, settings });
  const { state } = engine;
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const w = useContentWidth();
  const [ended, setEnded] = useState(false);
  const startedAt = useRef(new Date().toISOString()).current;

  const title = route ? route.name : mode === 'go' ? 'Free run' : 'Explore anywhere';
  const modeLabel = mode === 'demo' ? 'Demo run' : mode === 'explore' ? 'Exploring' : 'Auto-play is on';

  const [record, setRecord] = useState<RunRecord | null>(null);
  const finish = async () => {
    engine.pause();
    const step = Math.max(1, Math.ceil(state.trail.length / 300));
    const run: RunRecord = {
      id: String(Date.now()),
      routeId: route?.id ?? (mode === 'go' ? 'go' : 'explore'),
      title,
      date: startedAt,
      mode,
      distanceM: state.distanceM,
      durationS: state.elapsedS,
      stories: state.played.map((p) => p.title),
      storyIds: state.played.map((p) => p.id),
      trail: state.trail.filter((_, i) => i % step === 0).map((q) => [Number(q.lat.toFixed(5)), Number(q.lng.toFixed(5))] as [number, number]),
    };
    setRecord(run);
    setEnded(true);
    if (state.distanceM > 20 || state.played.length) await saveRun(run);
  };

  if (ended && record) {
    return <Summary run={record} settings={settings} />;
  }

  if (state.status === 'denied' || state.status === 'error') {
    return (
      <View style={[styles.center, { paddingTop: insets.top }]}>
        <Text style={[type.h1, { textAlign: 'center' }]}>Location needed</Text>
        <Text style={[type.dim, { textAlign: 'center', marginTop: 10, maxWidth: 340 }]}>
          {state.message ?? 'Arielle needs your location to know which story to tell.'} You can turn it on in your phone settings.
        </Text>
        {route && (
          <Button
            label="Watch a demo instead"
            style={{ marginTop: 24, minWidth: 260 }}
            onPress={() => router.replace({ pathname: '/run', params: { mode: 'demo', route: route.id } })}
          />
        )}
        <Button kind="ghost" label="Go back" style={{ marginTop: 8 }} onPress={() => router.back()} />
      </View>
    );
  }

  const mapH = Math.max(220, Math.min(420, height * 0.38));
  const np = state.nowPlaying;

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <ScrollView contentContainerStyle={{ paddingTop: insets.top + 10, paddingBottom: 150, alignItems: 'center' }}>
        <View style={{ width: w, paddingHorizontal: 20 }}>
          <View style={styles.header}>
            <View style={{ flex: 1 }}>
              <Text style={[type.label, { color: mode === 'demo' ? colors.accent : colors.moss }]}>
                {state.status === 'paused' ? 'Paused' : modeLabel}
              </Text>
              <Text style={[type.h2, { marginTop: 2 }]} numberOfLines={1}>
                {title}
              </Text>
            </View>
          </View>

          <View style={styles.stats} accessible accessibilityLabel={`Distance ${formatDistance(state.distanceM, settings.units)}, time ${formatDuration(state.elapsedS)}`}>
            <Stat value={(state.distanceM / (settings.units === 'mi' ? 1609.344 : 1000)).toFixed(2)} label={settings.units === 'mi' ? 'Miles' : 'Km'} />
            <Stat value={formatDuration(state.elapsedS)} label="Time" />
            <Stat value={formatPace(state.speedMps, settings.units)} label={`Pace /${settings.units}`} />
          </View>

          <View style={styles.mapWrap}>
            {route ? (
              <RouteMap
                route={route}
                width={w - 40}
                height={mapH}
                position={state.position}
                trail={state.trail}
                playedIds={state.played.map((p) => p.id)}
                activeId={np?.id}
              />
            ) : (
              <Radar
                width={w - 40}
                height={mapH}
                position={state.position}
                places={mode === 'go' && state.position && !state.nearby.length ? poolPlaces(state.position) : state.nearby}
                playedIds={state.played.map((p) => p.id)}
                units={settings.units}
                range={mode === 'go' ? 800 : 500}
              />
            )}
            {state.status === 'starting' && (
              <View style={styles.overlay}>
                <Text style={type.dim}>Finding you…</Text>
              </View>
            )}
          </View>

          {mode === 'live' && route && state.position && projectOnPath(state.position, route.path).offset > 400 && (
            <Card style={{ marginTop: 16, borderColor: colors.moss }}>
              <Text style={type.h2}>You're {formatShortDistance(projectOnPath(state.position, route.path).offset, settings.units)} from this route</Text>
              <Text style={[type.dim, { marginTop: 6 }]}>
                Head to {route.stories[0]?.title ?? 'the start'} and the first story begins when you get there. Not in {route.area.split(',')[0]} today? Try Explore anywhere, or the demo.
              </Text>
              <View style={{ flexDirection: 'row', gap: 10, marginTop: 12, flexWrap: 'wrap' }}>
                <Button label="Explore here instead" onPress={() => router.replace({ pathname: '/run', params: { mode: 'explore' } })} />
                <Button kind="ghost" label="Watch the demo" onPress={() => router.replace({ pathname: '/run', params: { mode: 'demo', route: route.id } })} />
              </View>
            </Card>
          )}

          {/* Now playing */}
          <Card style={{ marginTop: 16, borderColor: np ? colors.accent : colors.line }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              <Waveform active={!!np} />
              <Text style={[type.label, { color: np ? colors.accent : colors.textFaint }]}>{np ? 'Now telling' : 'Listening for the next story'}</Text>
            </View>
            {np ? (
              <>
                <Text style={[type.h2, { marginTop: 10 }]}>{np.title}</Text>
                <Text style={[type.body, { marginTop: 8, color: colors.textDim }]}>{np.text}</Text>
              </>
            ) : (
              <Text style={[type.dim, { marginTop: 10 }]}>
                {state.upNext
                  ? `Next: ${state.upNext.title}, ${formatShortDistance(state.upNext.inM, settings.units)} away.`
                  : mode === 'explore' || mode === 'go'
                    ? state.message ?? 'Looking for places with a story near you…'
                    : 'You have heard every story on this route. Keep going!'}
              </Text>
            )}
          </Card>

          {np && state.upNext && (
            <Text style={[type.dim, { marginTop: 10, fontSize: 14 }]}>
              Up next: {state.upNext.title} · {formatShortDistance(state.upNext.inM, settings.units)}
            </Text>
          )}

          {route ? (
            <>
              <Text style={[type.label, { marginTop: 24, marginBottom: 8 }]}>All stories · tap to play now</Text>
              {route.stories.map((st) => {
                const heard = state.played.some((p) => p.id === st.id);
                const playing = np?.id === st.id || np?.id === `sys-tap-${st.id}`;
                return (
                  <Pressable key={st.id} accessibilityRole="button" accessibilityLabel={`Play ${st.title}`} onPress={() => engine.playStory(st.id)} style={styles.heard}>
                    <Text style={{ color: heard ? colors.moss : colors.accent, fontWeight: '800', width: 18 }}>{playing ? '♪' : heard ? '✓' : '▶'}</Text>
                    <Text style={[type.body, { flex: 1 }, !heard && { color: colors.textDim }]}>{st.title}</Text>
                  </Pressable>
                );
              })}
            </>
          ) : (
            state.played.length > 0 && (
              <>
                <Text style={[type.label, { marginTop: 24, marginBottom: 8 }]}>Heard so far · tap to replay</Text>
                {[...state.played].reverse().map((p) => (
                  <Pressable key={p.id} accessibilityRole="button" accessibilityLabel={`Replay ${p.title}`} onPress={() => engine.playStory(p.id)} style={styles.heard}>
                    <Text style={{ color: colors.moss, fontWeight: '800' }}>✓</Text>
                    <Text style={[type.body, { flex: 1 }]}>{p.title}</Text>
                    <Text style={{ color: colors.textFaint }}>↻</Text>
                  </Pressable>
                ))}
              </>
            )
          )}
        </View>
      </ScrollView>

      <View style={[styles.controls, { paddingBottom: insets.bottom + 14 }]}>
        <View style={{ width: w, paddingHorizontal: 20, flexDirection: 'row', gap: 10, alignItems: 'center' }}>
          <RoundBtn label="Replay story" glyph="↺" onPress={engine.replay} />
          {state.status === 'paused' ? (
            <Button label="Resume" icon="▶" style={{ flex: 1 }} onPress={engine.resume} />
          ) : (
            <Button kind="secondary" label="Pause" icon="❚❚" style={{ flex: 1 }} onPress={engine.pause} />
          )}
          <RoundBtn label="Skip story" glyph="⏭" onPress={engine.skip} />
          <Button kind="danger" label="End" style={{ minWidth: 86 }} onPress={finish} />
        </View>
      </View>
    </View>
  );
}

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <View style={{ flex: 1 }}>
      <Text style={type.stat}>{value}</Text>
      <Text style={type.label}>{label}</Text>
    </View>
  );
}

function RoundBtn({ label, glyph, onPress }: { label: string; glyph: string; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress} style={({ pressed }) => [styles.round, pressed && { opacity: 0.7 }]}>
      <Text style={{ color: colors.text, fontSize: 20 }}>{glyph}</Text>
    </Pressable>
  );
}

/** For Explore Anywhere: you in the middle, nearby story places around you. */
/** Written stories near you, in the radar's shape. */
function poolPlaces(at: LatLng): NearbyPlace[] {
  return nearestPool(at)
    .slice(0, 12)
    .map(({ story, m }) => ({ id: story.id, title: story.title, at: story.at, text: story.short, distanceM: m }));
}

function Radar({ width, height, position, places, playedIds, units, range = 500 }: { width: number; height: number; position?: LatLng; places: NearbyPlace[]; playedIds: string[]; units: 'mi' | 'km'; range?: number }) {
  const cx = width / 2;
  const cy = height / 2;
  const maxR = Math.min(width, height) / 2 - 18;
  const pts = useMemo(() => {
    if (!position) return [];
    return places.slice(0, 12).map((p) => {
      const dy = (p.at.lat - position.lat) * 111320;
      const dx = (p.at.lng - position.lng) * 111320 * Math.cos((position.lat * Math.PI) / 180);
      const d = Math.min(1, Math.hypot(dx, dy) / range);
      const ang = Math.atan2(dy, dx);
      return { ...p, x: cx + Math.cos(ang) * d * maxR, y: cy - Math.sin(ang) * d * maxR, d: distance(position, p.at) };
    });
  }, [places, position, cx, cy, maxR, range]);
  return (
    <Svg width={width} height={height} accessibilityLabel="Places with stories near you">
      {[1, 0.66, 0.33].map((f) => (
        <Circle key={f} cx={cx} cy={cy} r={maxR * f} stroke={colors.line} strokeWidth={1} fill="none" />
      ))}
      <Line x1={cx - maxR} y1={cy} x2={cx + maxR} y2={cy} stroke={colors.line} />
      <Line x1={cx} y1={cy - maxR} x2={cx} y2={cy + maxR} stroke={colors.line} />
      <SvgText x={cx + 6} y={cy - maxR + 14} fill={colors.textFaint} fontSize={11}>
        N · {formatShortDistance(range, units)}
      </SvgText>
      {pts.map((p) => {
        const played = playedIds.includes(p.id);
        return (
          <Circle key={p.id} cx={p.x} cy={p.y} r={played ? 5 : 7} fill={played ? colors.moss : colors.accent} opacity={played ? 0.7 : 1} />
        );
      })}
      {pts.slice(0, 4).map((p) => (
        <SvgText key={`t-${p.id}`} x={p.x + 10} y={p.y + 4} fill={colors.textDim} fontSize={11}>
          {p.title.length > 24 ? p.title.slice(0, 22) + '…' : p.title}
        </SvgText>
      ))}
      {position && <Circle cx={cx} cy={cy} r={9} fill={colors.text} stroke={colors.accent} strokeWidth={4} />}
    </Svg>
  );
}

function Summary({ run, settings }: { run: RunRecord; settings: Settings }) {
  const insets = useSafeAreaInsets();
  const w = useContentWidth();
  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.bg }} contentContainerStyle={{ paddingTop: insets.top + 30, paddingBottom: insets.bottom + 40, alignItems: 'center' }}>
      <View style={{ width: w, paddingHorizontal: 20 }}>
        <Text style={[type.label, { color: colors.accent }]}>{run.mode === 'demo' ? 'Demo complete' : 'Run complete'}</Text>
        <Text style={[type.hero, { fontSize: 36, marginTop: 6 }]}>Nice work.</Text>
        <RunRecap run={run} settings={settings} width={w - 40} saved={run.distanceM > 20 || run.stories.length > 0} />
        <Button kind="secondary" label="Done" style={{ marginTop: 10 }} onPress={() => router.replace('/')} />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, backgroundColor: colors.bg, alignItems: 'center', justifyContent: 'center', padding: 24 },
  header: { flexDirection: 'row', alignItems: 'center' },
  stats: { flexDirection: 'row', marginTop: 18 },
  mapWrap: { marginTop: 18, backgroundColor: colors.bgRaised, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.line, overflow: 'hidden', alignItems: 'center' },
  overlay: { position: "absolute", left: 0, right: 0, top: 0, bottom: 0, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(11,21,16,0.6)' },
  heard: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: colors.line },
  controls: { position: 'absolute', left: 0, right: 0, bottom: 0, paddingTop: 14, backgroundColor: 'rgba(11,21,16,0.97)', borderTopWidth: 1, borderTopColor: colors.line, alignItems: 'center' },
  round: { width: 52, height: 52, borderRadius: 26, backgroundColor: colors.bgCard, borderWidth: 1, borderColor: colors.line, alignItems: 'center', justifyContent: 'center' },
});
