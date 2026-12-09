import type { LatLng } from './geo';

export type NearbyPlace = {
  id: string;
  title: string;
  at: LatLng;
  text: string;
  distanceM: number;
};

/** Finds Wikipedia articles near a point and returns their opening sentences. Free, no key. */
export async function fetchNearby(at: LatLng, radiusM = 400): Promise<NearbyPlace[]> {
  const params = new URLSearchParams({
    action: 'query',
    format: 'json',
    origin: '*',
    generator: 'geosearch',
    ggscoord: `${at.lat}|${at.lng}`,
    ggsradius: String(Math.min(10000, radiusM)),
    ggslimit: '15',
    prop: 'extracts|coordinates',
    exintro: '1',
    explaintext: '1',
    exsentences: '3',
    exlimit: '15',
  });
  const res = await fetch(`https://en.wikipedia.org/w/api.php?${params.toString()}`);
  if (!res.ok) throw new Error(`Wikipedia returned ${res.status}`);
  const json = await res.json();
  const pages: any[] = Object.values(json?.query?.pages ?? {});
  const R = 6371000;
  const rad = (d: number) => (d * Math.PI) / 180;
  return pages
    .filter((p) => p.coordinates?.[0] && p.extract)
    .map((p) => {
      const c = { lat: p.coordinates[0].lat, lng: p.coordinates[0].lon };
      const d =
        2 *
        R *
        Math.asin(
          Math.sqrt(
            Math.sin(rad(c.lat - at.lat) / 2) ** 2 +
              Math.cos(rad(at.lat)) * Math.cos(rad(c.lat)) * Math.sin(rad(c.lng - at.lng) / 2) ** 2,
          ),
        );
      return {
        id: `wiki-${p.pageid}`,
        title: p.title as string,
        at: c,
        text: cleanExtract(p.extract as string),
        distanceM: d,
      };
    })
    .filter((p) => p.text.length > 40)
    .sort((a, b) => a.distanceM - b.distanceM);
}

function cleanExtract(s: string): string {
  return s
    .replace(/\s*\([^)]*\)/g, '') // drop parentheticals like pronunciations and dates in brackets
    .replace(/\s+/g, ' ')
    .trim();
}
