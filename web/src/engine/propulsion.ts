/** Rocket equation calculations for propellant and staging. */

import { STANDARD_GRAVITY } from './constants';

/** Raised when a vehicle cannot deliver the required delta-v. */
export class InfeasibleVehicleError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'InfeasibleVehicleError';
  }
}

/** Initial to final mass ratio from the Tsiolkovsky rocket equation. */
export function massRatio(deltaV: number, specificImpulse: number): number {
  if (specificImpulse <= 0) {
    throw new Error('specific impulse must be positive');
  }
  return Math.exp(deltaV / (specificImpulse * STANDARD_GRAVITY));
}

export interface StageBreakdown {
  stage: number;
  deltaV: number;
  propellantMass: number;
  structuralMass: number;
  ignitionMass: number;
}

export interface PropellantEstimate {
  propellantMass: number;
  grossLiftoffMass: number;
  payloadMass: number;
  stages: number;
  deltaV: number;
  stageBreakdown: StageBreakdown[];
}

function stagePropellant(
  upperMass: number,
  stageMassRatio: number,
  structuralRatio: number,
): { propellant: number; structure: number } {
  const limit = 1 / structuralRatio;
  if (stageMassRatio >= limit) {
    throw new InfeasibleVehicleError(
      `stage mass ratio ${stageMassRatio.toFixed(2)} exceeds the structural ` +
        `limit ${limit.toFixed(2)}; add stages or improve the structural ratio`,
    );
  }
  const structuralFactor = structuralRatio / (1 - structuralRatio);
  const propellant =
    ((stageMassRatio - 1) * upperMass) /
    (1 - (stageMassRatio - 1) * structuralFactor);
  const structure = structuralFactor * propellant;
  return { propellant, structure };
}

/**
 * Estimate propellant and gross liftoff mass for a staged vehicle.
 *
 * The total delta-v is split evenly across the stages. Each stage carries the
 * payload and every stage above it. The breakdown is ordered from the first
 * stage to ignite to the last.
 */
export function propellantEstimate(
  deltaV: number,
  specificImpulse: number,
  payloadMass: number,
  structuralRatio = 0.08,
  stages = 2,
): PropellantEstimate {
  if (stages < 1) {
    throw new Error('a vehicle needs at least one stage');
  }
  if (!(structuralRatio > 0 && structuralRatio < 1)) {
    throw new Error('structural ratio must be between 0 and 1');
  }
  if (payloadMass <= 0) {
    throw new Error('payload mass must be positive');
  }

  const deltaVPerStage = deltaV / stages;
  const stageRatio = massRatio(deltaVPerStage, specificImpulse);

  let upperMass = payloadMass;
  let totalPropellant = 0;
  const breakdown: StageBreakdown[] = [];
  for (let index = 0; index < stages; index += 1) {
    const { propellant, structure } = stagePropellant(
      upperMass,
      stageRatio,
      structuralRatio,
    );
    totalPropellant += propellant;
    breakdown.push({
      stage: 0,
      deltaV: deltaVPerStage,
      propellantMass: propellant,
      structuralMass: structure,
      ignitionMass: upperMass + propellant + structure,
    });
    upperMass = upperMass + propellant + structure;
  }

  breakdown.reverse();
  breakdown.forEach((stage, index) => {
    stage.stage = index + 1;
  });

  return {
    propellantMass: totalPropellant,
    grossLiftoffMass: upperMass,
    payloadMass,
    stages,
    deltaV,
    stageBreakdown: breakdown,
  };
}
