import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

// First Central Park stories. Each has a GPS point and a target length in seconds.
// The real build plays pre-rendered audio when the runner reaches each point.
type Story = { id: string; title: string; lat: number; lng: number; seconds: number };

const CENTRAL_PARK_LOOP: Story[] = [
  { id: 'bethesda', title: 'The Angel of the Waters', lat: 40.7740, lng: -73.9708, seconds: 35 },
  { id: 'bow-bridge', title: 'Bow Bridge, built of cast iron in 1862', lat: 40.7756, lng: -73.9719, seconds: 30 },
  { id: 'harlem-hill', title: 'Harlem Hill and the first NYC Marathon', lat: 40.7979, lng: -73.9556, seconds: 40 },
  { id: 'reservoir', title: 'The Reservoir that once watered the city', lat: 40.7856, lng: -73.9626, seconds: 45 },
];

export default function App() {
  const [running, setRunning] = useState(false);

  return (
    <View style={styles.container}>
      <Text style={styles.brand}>Arielle</Text>
      <Text style={styles.tagline}>Stories that run with you.</Text>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Central Park Loop</Text>
        <Text style={styles.cardMeta}>6.1 mi · {CENTRAL_PARK_LOOP.length} stories so far</Text>
        {CENTRAL_PARK_LOOP.map((s) => (
          <Text key={s.id} style={styles.story}>
            • {s.title} <Text style={styles.seconds}>({s.seconds}s)</Text>
          </Text>
        ))}
      </View>

      <Pressable
        accessibilityRole="button"
        onPress={() => setRunning((r) => !r)}
        style={[styles.button, running && styles.buttonActive]}
      >
        <Text style={styles.buttonText}>{running ? 'End run' : 'Start run'}</Text>
      </Pressable>
      {running && <Text style={styles.hint}>Location tracking comes next. Stories will play as you pass each point.</Text>}
      <StatusBar style="light" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0E1A14', padding: 24, paddingTop: 80 },
  brand: { color: '#F4EFE6', fontSize: 44, fontWeight: '700', letterSpacing: 1 },
  tagline: { color: '#9FB8A8', fontSize: 16, marginTop: 4, marginBottom: 32 },
  card: { backgroundColor: '#16271E', borderRadius: 16, padding: 20, marginBottom: 32 },
  cardTitle: { color: '#F4EFE6', fontSize: 20, fontWeight: '600' },
  cardMeta: { color: '#9FB8A8', marginTop: 4, marginBottom: 12 },
  story: { color: '#DCE6DF', fontSize: 15, marginVertical: 4 },
  seconds: { color: '#6F8A7A' },
  button: { backgroundColor: '#E8A33D', borderRadius: 999, paddingVertical: 18, alignItems: 'center' },
  buttonActive: { backgroundColor: '#C0583A' },
  buttonText: { color: '#0E1A14', fontSize: 18, fontWeight: '700' },
  hint: { color: '#9FB8A8', textAlign: 'center', marginTop: 16 },
});
