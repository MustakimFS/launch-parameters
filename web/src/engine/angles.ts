/** Angle helpers shared across the orbital engine. */

export const toRadians = (degrees: number): number => (degrees * Math.PI) / 180;

export const toDegrees = (radians: number): number => (radians * 180) / Math.PI;

export const clamp = (value: number, low: number, high: number): number =>
  Math.max(low, Math.min(high, value));

/** Wrap an angle into the 0 to 360 degree range. */
export const normalizeDegrees = (degrees: number): number =>
  ((degrees % 360) + 360) % 360;
