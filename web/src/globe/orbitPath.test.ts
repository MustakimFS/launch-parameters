import { describe, expect, it } from 'vitest';

import { GLOBE_RADIUS } from './geo';
import {
  ascentPoints,
  orbitDisplayRadius,
  orbitFrame,
  ringPoints,
} from './orbitPath';

describe('trajectory geometry', () => {
  it('keeps the orbit radius above the globe surface', () => {
    expect(orbitDisplayRadius(400)).toBeGreaterThan(GLOBE_RADIUS);
  });

  it('places higher orbits farther out', () => {
    expect(orbitDisplayRadius(36000)).toBeGreaterThan(orbitDisplayRadius(400));
  });

  it('builds a ring at a constant orbit radius', () => {
    const frame = orbitFrame({ lat: 28.5, lng: -80 }, 51.6, 400);
    for (const point of ringPoints(frame)) {
      expect(point.length()).toBeCloseTo(frame.radius, 4);
    }
  });

  it('starts the ascent at the globe surface', () => {
    const frame = orbitFrame({ lat: 28.5, lng: -80 }, 51.6, 400);
    const ascent = ascentPoints({ lat: 28.5, lng: -80 }, frame);
    expect(ascent[0].length()).toBeCloseTo(GLOBE_RADIUS, 4);
    expect(ascent[ascent.length - 1].length()).toBeCloseTo(frame.radius, 4);
  });
});
