export type LatLng = { lat: number; lng: number };

/** Central Rajshahi. Only used when a visitor's location can't be worked out at all. */
export const DEFAULT_CENTER: LatLng = { lat: 24.3672, lng: 88.6006 };

/** How far the first search looks, in metres. */
export const DEFAULT_RADIUS = 2000;
export const MAX_RADIUS = 30_000;

const EARTH_RADIUS = 6_371_000;
const rad = (deg: number) => (deg * Math.PI) / 180;

/** Straight-line distance in metres. */
export function distanceBetween(a: LatLng, b: LatLng): number {
  const dLat = rad(b.lat - a.lat);
  const dLng = rad(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * EARTH_RADIUS * Math.asin(Math.sqrt(h));
}

/** Metres east and north of a center. Accurate enough at city scale. */
export function offsetFrom(center: LatLng, point: LatLng) {
  return {
    east: rad(point.lng - center.lng) * EARTH_RADIUS * Math.cos(rad(center.lat)),
    north: rad(point.lat - center.lat) * EARTH_RADIUS,
  };
}

export function movedBy(center: LatLng, east: number, north: number): LatLng {
  return {
    lat: center.lat + (north / EARTH_RADIUS) * (180 / Math.PI),
    lng: center.lng + (east / (EARTH_RADIUS * Math.cos(rad(center.lat)))) * (180 / Math.PI),
  };
}

export function formatDistance(metres: number): string {
  if (metres < 1000) return `${Math.round(metres / 10) * 10} m`;
  return `${(metres / 1000).toFixed(metres % 1000 === 0 ? 0 : 1)} km`;
}
