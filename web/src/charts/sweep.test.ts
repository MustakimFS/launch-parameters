import { describe, expect, it } from 'vitest';

import { DEFAULT_MISSION_CONFIG } from '../mission/missionConfig';
import { payloadSweep } from './sweep';

describe('payloadSweep', () => {
  it('computes propellant across a range of payloads', () => {
    const sweep = payloadSweep({ lat: 28.5, lng: -80 }, DEFAULT_MISSION_CONFIG);
    expect(sweep.length).toBeGreaterThan(1);
  });

  it('raises propellant mass as payload grows', () => {
    const sweep = payloadSweep({ lat: 28.5, lng: -80 }, DEFAULT_MISSION_CONFIG);
    for (let i = 1; i < sweep.length; i += 1) {
      expect(sweep[i].propellantKg).toBeGreaterThan(sweep[i - 1].propellantKg);
      expect(sweep[i].grossKg).toBeGreaterThan(sweep[i - 1].grossKg);
    }
  });
});
