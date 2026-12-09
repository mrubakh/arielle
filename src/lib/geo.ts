export type LatLng = { lat: number; lng: number };

const R = 6371000;
const toRad = (d: number) => (d * Math.PI) / 180;

export function distance(a: LatLng, b: LatLng): number {
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const s =
    Math.sin(dLat / 2) ** 2 + Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(s));
}

export function pathLength(path: LatLng[]): number {
  let d = 0;
  for (let i = 1; i < path.length; i++) d += distance(path[i - 1], path[i]);
  return d;
}

/** Local flat projection in meters around a reference point. */
function toXY(p: LatLng, ref: LatLng) {
  return {
    x: toRad(p.lng - ref.lng) * R * Math.cos(toRad(ref.lat)),
    y: toRad(p.lat - ref.lat) * R,
  };
}

/** Projects a point onto a path. Returns distance along the path and offset from it, in meters. */
export function projectOnPath(p: LatLng, path: LatLng[]): { along: number; offset: number } {
  let best = { along: 0, offset: Infinity };
  let acc = 0;
  for (let i = 1; i < path.length; i++) {
    const a = toXY(path[i - 1], p);
    const b = toXY(path[i], p);
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const len2 = dx * dx + dy * dy;
    const t = len2 === 0 ? 0 : Math.max(0, Math.min(1, -(a.x * dx + a.y * dy) / len2));
    const cx = a.x + t * dx;
    const cy = a.y + t * dy;
    const off = Math.hypot(cx, cy);
    const seg = Math.sqrt(len2);
    if (off < best.offset) best = { along: acc + t * seg, offset: off };
    acc += seg;
  }
  return best;
}

/** Point at a given distance along a path (wraps for loops). */
export function pointAt(path: LatLng[], along: number, loop: boolean): LatLng {
  const total = pathLength(path);
  let d = loop ? ((along % total) + total) % total : Math.max(0, Math.min(total, along));
  for (let i = 1; i < path.length; i++) {
    const seg = distance(path[i - 1], path[i]);
    if (d <= seg) {
      const t = seg === 0 ? 0 : d / seg;
      return {
        lat: path[i - 1].lat + (path[i].lat - path[i - 1].lat) * t,
        lng: path[i - 1].lng + (path[i].lng - path[i - 1].lng) * t,
      };
    }
    d -= seg;
  }
  return path[path.length - 1];
}

/** Fits points into a box, optionally rotated (degrees) so long parks stand upright. */
export function makeProjector(points: LatLng[], width: number, height: number, rotateDeg = 0, pad = 16) {
  const ref = points[0];
  const th = toRad(rotateDeg);
  const rot = (p: LatLng) => {
    const { x, y } = toXY(p, ref);
    return { x: x * Math.cos(th) - y * Math.sin(th), y: x * Math.sin(th) + y * Math.cos(th) };
  };
  const pts = points.map(rot);
  const minX = Math.min(...pts.map((p) => p.x));
  const maxX = Math.max(...pts.map((p) => p.x));
  const minY = Math.min(...pts.map((p) => p.y));
  const maxY = Math.max(...pts.map((p) => p.y));
  const scale = Math.min((width - pad * 2) / (maxX - minX || 1), (height - pad * 2) / (maxY - minY || 1));
  const offX = (width - (maxX - minX) * scale) / 2;
  const offY = (height - (maxY - minY) * scale) / 2;
  return (p: LatLng) => {
    const r = rot(p);
    return { x: offX + (r.x - minX) * scale, y: height - (offY + (r.y - minY) * scale) };
  };
}

export function formatDistance(m: number, units: 'mi' | 'km'): string {
  return units === 'mi' ? `${(m / 1609.344).toFixed(2)} mi` : `${(m / 1000).toFixed(2)} km`;
}

export function formatShortDistance(m: number, units: 'mi' | 'km'): string {
  if (units === 'mi') {
    const mi = m / 1609.344;
    return mi < 0.1 ? `${Math.round(m * 3.28084)} ft` : `${mi.toFixed(1)} mi`;
  }
  return m < 1000 ? `${Math.round(m)} m` : `${(m / 1000).toFixed(1)} km`;
}

export function formatDuration(s: number): string {
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = Math.floor(s % 60);
  const mm = h ? String(m).padStart(2, '0') : String(m);
  return `${h ? h + ':' : ''}${mm}:${String(sec).padStart(2, '0')}`;
}

/** Pace from meters per second, as min per mile or km. */
export function formatPace(mps: number, units: 'mi' | 'km'): string {
  if (!mps || mps < 0.5) return '--:--';
  const secPer = (units === 'mi' ? 1609.344 : 1000) / mps;
  const m = Math.floor(secPer / 60);
  const s = Math.round(secPer % 60);
  return `${m}:${String(s === 60 ? 0 : s).padStart(2, '0')}`;
}
