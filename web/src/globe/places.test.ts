import { describe, expect, it } from 'vitest';

import { PLACES } from './places';

describe('places dataset', () => {
  it('includes all three label tiers', () => {
    const tiers = new Set(PLACES.map((place) => place.tier));
    expect(tiers.has('country')).toBe(true);
    expect(tiers.has('region')).toBe(true);
    expect(tiers.has('city')).toBe(true);
  });

  it('has valid coordinates and names', () => {
    for (const place of PLACES) {
      expect(place.lat).toBeGreaterThanOrEqual(-90);
      expect(place.lat).toBeLessThanOrEqual(90);
      expect(place.lng).toBeGreaterThanOrEqual(-180);
      expect(place.lng).toBeLessThanOrEqual(180);
      expect(place.name.length).toBeGreaterThan(0);
    }
  });
});
