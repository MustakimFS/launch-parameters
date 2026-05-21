import { solve } from './engine';
import type { LaunchScenario } from './engine';
import './App.css';

const scenario: LaunchScenario = {
  site: { name: 'Kennedy Space Center', latitude: 28.5729, longitude: -80.649 },
  payloadMass: 5000,
  target: { kind: 'orbit', altitude: 400000, inclination: 51.6 },
  launchEpoch: new Date('2026-01-01T00:00:00Z'),
};

export default function App() {
  const result = solve(scenario);
  const rows: Array<[string, string]> = [
    ['Launch azimuth', `${result.launchAzimuth.toFixed(2)} deg`],
    ['Flight azimuth', `${result.flightAzimuth.toFixed(2)} deg`],
    ['Rotation assist', `${result.rotationAssist.toFixed(1)} m/s`],
    ['Total delta-v', `${(result.totalDeltaV / 1000).toFixed(2)} km/s`],
    [
      'Propellant mass',
      `${Math.round(result.propellant.propellantMass).toLocaleString()} kg`,
    ],
    [
      'Gross liftoff mass',
      `${Math.round(result.propellant.grossLiftoffMass).toLocaleString()} kg`,
    ],
  ];

  return (
    <div className="app">
      <header>
        <h1>Launch Parameters</h1>
        <p>Web foundation: the orbital engine running in the browser.</p>
      </header>
      <section className="panel">
        <h2>{scenario.site.name} to a 400 km orbit at 51.6 deg</h2>
        <dl className="readout">
          {rows.map(([label, value]) => (
            <div className="row" key={label}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      </section>
      <footer>
        <p>
          The interactive globe, mission controls, and charts arrive in later
          features.
        </p>
      </footer>
    </div>
  );
}
