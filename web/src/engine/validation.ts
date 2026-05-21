/** Input validation for launch scenarios. */

/** Raised when a launch scenario input is outside its valid range. */
export class ValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ValidationError';
  }
}

export function validateLatitude(latitudeDeg: number): number {
  if (!(latitudeDeg >= -90 && latitudeDeg <= 90)) {
    throw new ValidationError(
      `latitude must be between -90 and 90 degrees, got ${latitudeDeg}`,
    );
  }
  return latitudeDeg;
}

export function validateLongitude(longitudeDeg: number): number {
  if (!(longitudeDeg >= -180 && longitudeDeg <= 180)) {
    throw new ValidationError(
      `longitude must be between -180 and 180 degrees, got ${longitudeDeg}`,
    );
  }
  return longitudeDeg;
}

export function validatePayloadMass(massKg: number): number {
  if (massKg <= 0) {
    throw new ValidationError(`payload mass must be positive, got ${massKg} kg`);
  }
  return massKg;
}

export function validateAltitude(altitudeM: number): number {
  if (altitudeM <= 0) {
    throw new ValidationError(
      `orbit altitude must be positive, got ${altitudeM} m`,
    );
  }
  if (altitudeM < 100000) {
    throw new ValidationError(
      `orbit altitude ${altitudeM} m is below the 100 km threshold ` +
        `for a sustainable orbit`,
    );
  }
  return altitudeM;
}

export function validateInclination(inclinationDeg: number): number {
  if (!(inclinationDeg >= 0 && inclinationDeg <= 180)) {
    throw new ValidationError(
      `inclination must be between 0 and 180 degrees, got ${inclinationDeg}`,
    );
  }
  return inclinationDeg;
}

export function validateInclinationReachable(
  inclinationDeg: number,
  latitudeDeg: number,
): number {
  const minimum = Math.abs(latitudeDeg);
  if (!(inclinationDeg >= minimum && inclinationDeg <= 180 - minimum)) {
    throw new ValidationError(
      `inclination ${inclinationDeg.toFixed(2)} deg cannot be reached from ` +
        `latitude ${latitudeDeg.toFixed(2)} deg with a direct launch; the ` +
        `reachable range is ${minimum.toFixed(2)} to ` +
        `${(180 - minimum).toFixed(2)} deg`,
    );
  }
  return inclinationDeg;
}

export function validateSpecificImpulse(specificImpulseS: number): number {
  if (specificImpulseS <= 0) {
    throw new ValidationError(
      `specific impulse must be positive, got ${specificImpulseS} s`,
    );
  }
  return specificImpulseS;
}

export function validateStructuralRatio(structuralRatio: number): number {
  if (!(structuralRatio > 0 && structuralRatio < 1)) {
    throw new ValidationError(
      `structural ratio must be between 0 and 1, got ${structuralRatio}`,
    );
  }
  return structuralRatio;
}

export function validateStages(stages: number): number {
  if (!Number.isInteger(stages) || stages < 1) {
    throw new ValidationError(
      `stage count must be a positive integer, got ${stages}`,
    );
  }
  return stages;
}
