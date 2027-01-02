import { LinearGradient } from 'expo-linear-gradient';
import { Redirect, router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useContentWidth } from '../lib/layout';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { RouteMap } from '../components/RouteMap';
import { Card } from '../components/ui';
import { ROUTES } from '../data/routes';
import { STORY_POOL } from '../data/pool';
import { Wordmark } from '../components/Wordmark';
import { routeForUsualRun } from '../components/StravaCard';
import { useStrava } from '../lib/strava';
import { formatShortDistance } from '../lib/geo';
import { useSettings } from '../lib/storage';
import { colors, radius, type } from '../theme';

function greeting() {
  const h = new Date().getHours();
  if (h < 5) return 'Late run?';
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
}

export default function Home() {
  const [settings] = useSettings();
  const strava = useStrava();
  const fit = routeForUsualRun(strava?.typicalM);
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const w = useContentWidth();
  if (!settings) return <View style={{ flex: 1, backgroundColor: colors.bg }} />;
  if (!settings.onboarded) return <Redirect href="/onboarding" />;
  const loop = ROUTES[0];

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.bg }}
      contentContainerStyle={{ paddingTop: insets.top + 16, paddingBottom: insets.bottom + 40, alignItems: 'center' }}
    >
      <View style={{ width: w, paddingHorizontal: 20 }}>
        <View style={styles.topBar}>
          <Text style={type.label}>{greeting()}</Text>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <TopLink label="Journal" onPress={() => router.push('/journal')} />
            <TopLink label="Settings" onPress={() => router.push('/settings')} />
          </View>
        </View>
        <View style={{ marginTop: 10 }} accessibilityRole="header">
          <Wordmark height={62} />
        </View>
        <Text style={[type.dim, { fontSize: 17, marginTop: 4 }]}>Stories that run with you.</Text>

        {/* The one main action: start running, stories come as you pass them. */}
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Go. Start a run. Arielle tells a story whenever you pass a landmark."
          onPress={() => router.push({ pathname: '/run', params: { mode: 'go' } })}
          style={({ pressed }) => [{ marginTop: 18, transform: [{ scale: pressed ? 0.985 : 1 }] }]}
        >
          <LinearGradient colors={['#20402C', '#0F1E15']} style={styles.goCard}>
            <View style={styles.goButton}>
              <Text style={styles.goText}>Go</Text>
            </View>
            <Text style={[type.h2, { marginTop: 18, textAlign: 'center' }]}>Just start running</Text>
            <Text style={[type.dim, { marginTop: 6, textAlign: 'center', maxWidth: 340 }]}>
              Put on your music or a podcast and go wherever you like. Arielle turns it down, tells you a story whenever you pass a landmark, then hands it back.
            </Text>
            <Text style={[type.label, { marginTop: 14, color: colors.accent, textAlign: 'center' }]}>
              {STORY_POOL.length} stories in Central Park, on the Hudson, and in Prospect Park
            </Text>
          </LinearGradient>
        </Pressable>

        <Text style={[type.label, { marginTop: 28, marginBottom: 10 }]}>Or follow a route</Text>
        {ROUTES.map((r) => {
          const fits = fit?.id === r.id;
          return (
          <Pressable
            key={r.id}
            accessibilityRole="button"
            accessibilityLabel={`${r.name}. ${r.stories.length} stories.`}
            onPress={() => router.push({ pathname: '/route/[id]', params: { id: r.id } })}
            style={({ pressed }) => [{ marginBottom: 12, opacity: pressed ? 0.9 : 1 }]}
          >
            <Card style={{ flexDirection: 'row', gap: 14, alignItems: 'center' }}>
              <View style={styles.thumb}>
                <RouteMap route={r} width={64} height={84} compact />
              </View>
              <View style={{ flex: 1 }}>
                {fits && <Text style={[type.label, { color: '#FC5200', marginBottom: 2 }]}>Fits your usual run</Text>}
                <Text style={type.h2}>{r.name}</Text>
                <Text style={[type.dim, { marginTop: 2 }]}>
                  {formatShortDistance(r.officialM, settings.units)} · {r.stories.length} stories
                </Text>
                <Text style={[type.dim, { marginTop: 6, fontSize: 14 }]} numberOfLines={2}>
                  {r.blurb}
                </Text>
              </View>
            </Card>
          </Pressable>
          );
        })}
        <Text style={[type.label, { marginTop: 24, marginBottom: 10 }]}>New here?</Text>
        {/* Hero: demo run */}
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Watch a demo run of the Central Park loop"
          onPress={() => router.push({ pathname: '/run', params: { mode: 'demo', route: loop.id } })}
          style={({ pressed }) => [{ marginTop: 0, transform: [{ scale: pressed ? 0.985 : 1 }] }]}
        >
          <LinearGradient colors={['#20402C', '#0F1E15']} style={styles.hero}>
            <View style={{ flex: 1, justifyContent: 'space-between' }}>
              <View>
                <Text style={[type.label, { color: colors.accent }]}>Try it now</Text>
                <Text style={[type.h1, { marginTop: 6 }]}>Hear a demo run</Text>
                <Text style={[type.dim, { marginTop: 6 }]}>
                  Sit back and watch a sped-up lap of Central Park, with every story told as you would hear it.
                </Text>
              </View>
              <View style={styles.playPill}>
                <Text style={styles.playText}>▶  Start demo</Text>
              </View>
            </View>
            <RouteMap route={loop} width={110} height={190} compact />
          </LinearGradient>
        </Pressable>

        <Text style={[type.dim, { textAlign: 'center', marginTop: 18, fontSize: 13, color: colors.textFaint }]}>
          Outside these parks, Go tells you about whatever you pass, from Wikipedia.
        </Text>
      </View>
    </ScrollView>
  );
}

function TopLink({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} hitSlop={10} style={styles.topLink}>
      <Text style={{ color: colors.text, fontWeight: '700', fontSize: 14 }}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  howRow: { flexDirection: 'row', gap: 12, alignItems: 'flex-start', marginTop: 10 },
  howIcon: { color: colors.accent, fontSize: 16, width: 20, marginTop: 3 },
  topBar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  topLink: { paddingVertical: 8, paddingHorizontal: 14, borderRadius: radius.pill, backgroundColor: colors.bgCard, borderWidth: 1, borderColor: colors.line },
  hero: { borderRadius: radius.lg, padding: 20, flexDirection: 'row', gap: 10, minHeight: 230, borderWidth: 1, borderColor: '#2E5038' },
  playPill: { alignSelf: 'flex-start', backgroundColor: colors.accent, borderRadius: radius.pill, paddingVertical: 12, paddingHorizontal: 18, marginTop: 16 },
  playText: { color: colors.bg, fontWeight: '800', fontSize: 16 },
  goCard: { borderRadius: radius.lg, paddingVertical: 28, paddingHorizontal: 20, alignItems: 'center', borderWidth: 1, borderColor: '#2E5038' },
  goButton: { width: 132, height: 132, borderRadius: 66, backgroundColor: colors.accent, alignItems: 'center', justifyContent: 'center', shadowColor: colors.accent, shadowOpacity: 0.5, shadowRadius: 24, shadowOffset: { width: 0, height: 0 } },
  goText: { color: colors.bg, fontSize: 44, fontWeight: '800', letterSpacing: 0.5 },
  compass: { width: 52, height: 52, borderRadius: 26, backgroundColor: colors.bgRaised, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: colors.line },
  thumb: { width: 72, height: 92, borderRadius: radius.md, backgroundColor: colors.bgRaised, alignItems: 'center', justifyContent: 'center' },
});
