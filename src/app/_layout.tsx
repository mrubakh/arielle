import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';

import { loadStrava, syncStrava } from '../lib/strava';
// Registers the run's background location task at startup, as the task manager requires.
import '../lib/runLocation';

import { colors } from '../theme';

export default function RootLayout() {
  // Keep the runner's usual pace fresh, at most every six hours.
  useEffect(() => {
    loadStrava().then((s) => {
      if (s && (!s.syncedAt || Date.now() - s.syncedAt > 6 * 3600 * 1000)) syncStrava().catch(() => {});
    });
  }, []);
  return (
    <>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: colors.bg },
          animation: 'slide_from_right',
        }}
      >
        <Stack.Screen name="run" options={{ animation: 'fade', gestureEnabled: false }} />
        <Stack.Screen name="onboarding" options={{ animation: 'fade' }} />
      </Stack>
    </>
  );
}
