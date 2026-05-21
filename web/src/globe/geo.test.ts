import { describe, expect, it } from 'vitest';

import {
  GLOBE_RADIUS,
  greatCircleDistanceKm,
  latLngToVector3,
  nearestLaunchSite,
  vector3ToLatLng,
} from './geo';

describe('geo helpers', () => {
  it('round trips latitude and longitude through a vector', () => {
    const samples = [
      { lat: 0, lng: 0 },
      { lat: 28.5729, lng: -80.649 },
      { lat: -39.261, lng: 177.865 },
      { lat: 62.927, lng: 40.578 },
    ];
    for (const sample of samples) {
      const vector = latLngToVector3(sample.lat, sample.lng, GLOBE_RADIUS);
      const back = vector3ToLatLng(vector);
      expect(back.lat).toBeCloseTo(sample.lat, 4);
      expect(back.lng).toBeCloseTo(sample.lng, 4);
    }
  });

  it('places points on the globe surface', () => {
    const vector = latLngToVector3(45, 120, GLOBE_RADIUS);
    expect(vector.length()).toBeCloseTo(GLOBE_RADIUS, 6);
  });

  it('measures a quarter of the equator', () => {
    const distance = greatCircleDistanceKm(
      { lat: 0, lng: 0 },
      { lat: 0, lng: 90 },
    );
    expect(distance).toBeGreaterThan(9900);
    expect(distance).toBeLessThan(10100);
  });

  it('finds the nearest catalogued launch site', () => {
    const nearest = nearestLaunchSite({ lat: 28.6, lng: -80.6 });
    expect(nearest.site.name).toBe('Kennedy Space Center');
    expect(nearest.distanceKm).toBeLessThan(50);
  });
});
