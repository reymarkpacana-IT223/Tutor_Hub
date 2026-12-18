import { distanceM, isWithinCheckIn } from '@/utils/distance';

describe('distanceM', () => {
  it('is zero for the same point', () => {
    expect(distanceM(8.4542, 124.6319, 8.4542, 124.6319)).toBe(0);
  });

  it('measures about 111 km for one degree of latitude', () => {
    expect(distanceM(0, 0, 1, 0)).toBeCloseTo(111_195, -2);
  });

  it('measures two campus buildings about 100 m apart', () => {
    const d = distanceM(8.4542, 124.6319, 8.4549, 124.6325);
    expect(d).toBeGreaterThan(90);
    expect(d).toBeLessThan(110);
  });

  it('allows check-in at 200 m and refuses past it', () => {
    expect(isWithinCheckIn(200)).toBe(true);
    expect(isWithinCheckIn(201)).toBe(false);
  });
});
