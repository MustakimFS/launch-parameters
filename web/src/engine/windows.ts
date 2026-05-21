/** Launch window timing for Earth orbits. */

import { normalizeDegrees, toDegrees, toRadians } from './angles';
import { J2000_EPOCH_JD } from './constants';

/** Degrees of Earth rotation relative to the stars per day of universal time. */
export const EARTH_ROTATION_DEG_PER_DAY = 360.98564736629;

const MS_PER_DAY = 86400000;

/** Julian date for a date, evaluated in UTC. */
export function julianDate(moment: Date): number {
  let year = moment.getUTCFullYear();
  let month = moment.getUTCMonth() + 1;
  const day = moment.getUTCDate();
  if (month <= 2) {
    year -= 1;
    month += 12;
  }
  const century = Math.floor(year / 100);
  const gregorian = 2 - century + Math.floor(century / 4);
  const dayFraction =
    (moment.getUTCHours() +
      moment.getUTCMinutes() / 60 +
      moment.getUTCSeconds() / 3600 +
      moment.getUTCMilliseconds() / 3.6e6) /
    24;
  return (
    Math.floor(365.25 * (year + 4716)) +
    Math.floor(30.6001 * (month + 1)) +
    day +
    gregorian -
    1524.5 +
    dayFraction
  );
}

/** Greenwich mean sidereal time for a date (degrees). */
export function greenwichSiderealTime(moment: Date): number {
  const days = julianDate(moment) - J2000_EPOCH_JD;
  const centuries = days / 36525;
  const angle =
    280.46061837 +
    EARTH_ROTATION_DEG_PER_DAY * days +
    0.000387933 * centuries ** 2 -
    centuries ** 3 / 38710000;
  return normalizeDegrees(angle);
}

/** Local mean sidereal time at a longitude (degrees). */
export function localSiderealTime(moment: Date, longitudeDeg: number): number {
  return normalizeDegrees(greenwichSiderealTime(moment) + longitudeDeg);
}

export type CrossingType = 'ascending' | 'descending' | 'departure';

export interface LaunchWindow {
  time: Date;
  crossing: CrossingType;
}

/**
 * Times when the launch site crosses a target orbital plane.
 *
 * The site lies in the plane when its local sidereal time reaches the right
 * ascension of the ascending or descending crossing.
 */
export function earthOrbitLaunchWindows(
  start: Date,
  latitudeDeg: number,
  longitudeDeg: number,
  inclinationDeg: number,
  raanDeg = 0,
  count = 4,
): LaunchWindow[] {
  const sinLat = Math.sin(toRadians(latitudeDeg));
  const sinInc = Math.sin(toRadians(inclinationDeg));

  // An equatorial orbit is reachable only from the equator, where the launch
  // site always lies in the orbital plane, so opportunities are continuous.
  if (Math.abs(sinInc) < 1e-9) {
    const windows: LaunchWindow[] = [];
    const step = MS_PER_DAY / count;
    for (let cycle = 0; cycle < count; cycle += 1) {
      windows.push({
        time: new Date(start.getTime() + cycle * step),
        crossing: 'ascending',
      });
    }
    return windows;
  }

  if (Math.abs(sinLat / sinInc) > 1) {
    throw new Error(
      `inclination ${inclinationDeg.toFixed(2)} deg cannot be reached ` +
        `from latitude ${latitudeDeg.toFixed(2)} deg`,
    );
  }
  const offset = toDegrees(Math.asin(sinLat / sinInc));
  const crossings: Array<{ crossing: CrossingType; target: number }> = [
    { crossing: 'ascending', target: normalizeDegrees(raanDeg + offset) },
    { crossing: 'descending', target: normalizeDegrees(raanDeg + 180 - offset) },
  ];
  const current = localSiderealTime(start, longitudeDeg);
  const windows: LaunchWindow[] = [];
  const cycles = Math.ceil(count / 2) + 1;
  for (const { crossing, target } of crossings) {
    const gap = normalizeDegrees(target - current);
    for (let cycle = 0; cycle < cycles; cycle += 1) {
      const waitDegrees = gap + 360 * cycle;
      const waitMs = (waitDegrees / EARTH_ROTATION_DEG_PER_DAY) * MS_PER_DAY;
      windows.push({ time: new Date(start.getTime() + waitMs), crossing });
    }
  }
  windows.sort((a, b) => a.time.getTime() - b.time.getTime());
  return windows.slice(0, count);
}
