import { describe, expect, it } from 'vitest';

import {
  InfeasibleVehicleError,
  massRatio,
  propellantEstimate,
} from './propulsion';

describe('propulsion', () => {
  it('grows the mass ratio with delta-v', () => {
    expect(massRatio(6000, 330)).toBeGreaterThan(massRatio(3000, 330));
    expect(massRatio(3000, 330)).toBeGreaterThan(1);
  });

  it('finds a two stage vehicle feasible', () => {
    const result = propellantEstimate(9600, 330, 5000, 0.08, 2);
    expect(result.propellantMass).toBeGreaterThan(0);
    expect(result.grossLiftoffMass).toBeGreaterThan(result.propellantMass);
    expect(result.stageBreakdown).toHaveLength(2);
  });

  it('finds single stage to orbit infeasible', () => {
    expect(() => propellantEstimate(9600, 330, 5000, 0.08, 1)).toThrow(
      InfeasibleVehicleError,
    );
  });

  it('orders the stage numbers from first to last', () => {
    const result = propellantEstimate(9000, 330, 3000, 0.08, 3);
    expect(result.stageBreakdown.map((stage) => stage.stage)).toEqual([1, 2, 3]);
  });
});
