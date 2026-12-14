import * as Location from 'expo-location';
import * as TaskManager from 'expo-task-manager';

/**
 * Location during a run, phone version. Uses a background location task so updates keep
 * coming with the screen locked or while another app (Spotify, say) is in front, and
 * Arielle can still cut in at a landmark. iOS shows the blue location pill; Android shows
 * a small "Arielle is following your run" notification. Only "while using" permission is
 * needed, because the run is started by the runner in the app.
 */
const TASK = 'arielle-run-location';

type Fix = { lat: number; lng: number; at: number; speed: number | null; accuracy: number | null };
let listener: ((fix: Fix) => void) | undefined;

TaskManager.defineTask<{ locations: Location.LocationObject[] }>(TASK, async ({ data, error }) => {
  if (error || !data?.locations?.length || !listener) return;
  for (const loc of data.locations) {
    listener({
      lat: loc.coords.latitude,
      lng: loc.coords.longitude,
      at: loc.timestamp || Date.now(),
      speed: loc.coords.speed,
      accuracy: loc.coords.accuracy,
    });
  }
});

export async function startRunLocation(onFix: (fix: Fix) => void): Promise<{ remove(): void }> {
  listener = onFix;
  if (await Location.hasStartedLocationUpdatesAsync(TASK).catch(() => false)) {
    await Location.stopLocationUpdatesAsync(TASK).catch(() => {});
  }
  try {
    await Location.startLocationUpdatesAsync(TASK, {
      accuracy: Location.Accuracy.BestForNavigation,
      distanceInterval: 3,
      timeInterval: 1000,
      activityType: Location.ActivityType.Fitness,
      pausesUpdatesAutomatically: false,
      showsBackgroundLocationIndicator: true,
      foregroundService: {
        notificationTitle: 'Arielle is following your run',
        notificationBody: 'Stories play as you pass each place.',
        notificationColor: '#0B1510',
      },
    });
  } catch {
    // Some devices refuse background updates (e.g. Expo Go). Fall back to foreground only.
    const sub = await Location.watchPositionAsync(
      { accuracy: Location.Accuracy.BestForNavigation, distanceInterval: 3, timeInterval: 1000 },
      (loc) =>
        onFix({ lat: loc.coords.latitude, lng: loc.coords.longitude, at: loc.timestamp || Date.now(), speed: loc.coords.speed, accuracy: loc.coords.accuracy }),
    );
    return { remove: () => { listener = undefined; sub.remove(); } };
  }
  return {
    remove: () => {
      if (listener === onFix) listener = undefined;
      Location.stopLocationUpdatesAsync(TASK).catch(() => {});
    },
  };
}
