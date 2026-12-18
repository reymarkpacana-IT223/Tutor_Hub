const EARTH_RADIUS_M = 6_371_000;
export const CHECK_IN_RADIUS_M = 200;

const toRad = (deg: number) => (deg * Math.PI) / 180;

/** Haversine distance in meters between two latitude/longitude points. */
export function distanceM(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return 2 * EARTH_RADIUS_M * Math.asin(Math.sqrt(a));
}

export function isWithinCheckIn(meters: number): boolean {
  return meters <= CHECK_IN_RADIUS_M;
}
