import * as Location from 'expo-location';

/** Location during a run, web version: the page has to stay open. */
type Fix = { lat: number; lng: number; at: number; speed: number | null; accuracy: number | null };

export async function startRunLocation(onFix: (fix: Fix) => void): Promise<{ remove(): void }> {
  const sub = await Location.watchPositionAsync(
    { accuracy: Location.Accuracy.BestForNavigation, distanceInterval: 3, timeInterval: 1000 },
    (loc) =>
      onFix({ lat: loc.coords.latitude, lng: loc.coords.longitude, at: loc.timestamp || Date.now(), speed: loc.coords.speed, accuracy: loc.coords.accuracy }),
  );
  return sub;
}
