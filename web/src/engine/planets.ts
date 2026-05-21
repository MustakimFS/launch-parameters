/** Reference data for the Sun, the planets, and the Moon. */

export interface Planet {
  name: string;
  primary: string;
  mu: number;
  mass: number;
  equatorialRadius: number;
  orbitalRadius: number;
  orbitalPeriod: number;
  meanLongitudeJ2000: number;
}

export const PLANETS: Planet[] = [
  {
    name: 'Sun',
    primary: 'Sun',
    mu: 1.32712440018e20,
    mass: 1.9885e30,
    equatorialRadius: 6.957e8,
    orbitalRadius: 0,
    orbitalPeriod: 0,
    meanLongitudeJ2000: 0,
  },
  {
    name: 'Mercury',
    primary: 'Sun',
    mu: 2.2032e13,
    mass: 3.3011e23,
    equatorialRadius: 2439700,
    orbitalRadius: 5.7909227e10,
    orbitalPeriod: 7600530,
    meanLongitudeJ2000: 252.25,
  },
  {
    name: 'Venus',
    primary: 'Sun',
    mu: 3.24859e14,
    mass: 4.8675e24,
    equatorialRadius: 6051800,
    orbitalRadius: 1.0820948e11,
    orbitalPeriod: 19414166,
    meanLongitudeJ2000: 181.98,
  },
  {
    name: 'Earth',
    primary: 'Sun',
    mu: 3.986004418e14,
    mass: 5.972168e24,
    equatorialRadius: 6378137,
    orbitalRadius: 1.495978707e11,
    orbitalPeriod: 31558150,
    meanLongitudeJ2000: 100.46,
  },
  {
    name: 'Mars',
    primary: 'Sun',
    mu: 4.282837e13,
    mass: 6.4171e23,
    equatorialRadius: 3396200,
    orbitalRadius: 2.2793664e11,
    orbitalPeriod: 59355072,
    meanLongitudeJ2000: 355.43,
  },
  {
    name: 'Jupiter',
    primary: 'Sun',
    mu: 1.26686534e17,
    mass: 1.8982e27,
    equatorialRadius: 71492000,
    orbitalRadius: 7.78479e11,
    orbitalPeriod: 374335690,
    meanLongitudeJ2000: 34.4,
  },
  {
    name: 'Saturn',
    primary: 'Sun',
    mu: 3.7931187e16,
    mass: 5.6834e26,
    equatorialRadius: 60268000,
    orbitalRadius: 1.432041e12,
    orbitalPeriod: 929596608,
    meanLongitudeJ2000: 49.94,
  },
  {
    name: 'Uranus',
    primary: 'Sun',
    mu: 5.793939e15,
    mass: 8.681e25,
    equatorialRadius: 25559000,
    orbitalRadius: 2.867043e12,
    orbitalPeriod: 2651486400,
    meanLongitudeJ2000: 313.23,
  },
  {
    name: 'Neptune',
    primary: 'Sun',
    mu: 6.836529e15,
    mass: 1.02413e26,
    equatorialRadius: 24764000,
    orbitalRadius: 4.514953e12,
    orbitalPeriod: 5200416000,
    meanLongitudeJ2000: 304.88,
  },
  {
    name: 'Moon',
    primary: 'Earth',
    mu: 4.9048695e12,
    mass: 7.342e22,
    equatorialRadius: 1737400,
    orbitalRadius: 3.844e8,
    orbitalPeriod: 2360592,
    meanLongitudeJ2000: 0,
  },
];

const PLANETS_BY_NAME: Record<string, Planet> = Object.fromEntries(
  PLANETS.map((planet) => [planet.name, planet]),
);

/** Return a single planet record by name. */
export function getPlanet(name: string): Planet {
  const planet = PLANETS_BY_NAME[name];
  if (!planet) {
    const known = PLANETS.map((item) => item.name).join(', ');
    throw new Error(`unknown planet '${name}'; known planets: ${known}`);
  }
  return planet;
}
