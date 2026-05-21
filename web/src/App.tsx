import { useMemo, useState } from 'react';

import type { ScenarioResult } from './engine';
import { GlobeView } from './globe/GlobeView';
import { nearestLaunchSite, type GeoPoint } from './globe/geo';
import {
  DEFAULT_ALTITUDE_KM,
  DEFAULT_PAYLOAD_KG,
  launchAtPoint,
} from './globe/launchAtPoint';
import './App.css';

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="row">
      <dt>{label}</dt>
      <dd>{value}</dd>
    </div>
  );
}

function formatWindow(result: ScenarioResult): string {
  const next = result.launchWindows[0];
  if (!next) {
    return 'unavailable';
  }
  return `${next.time.toISOString().slice(0, 16).replace('T', ' ')} UTC`;
}

export default function App() {
  const [selected, setSelected] = useState<GeoPoint | null>(null);
  const nearest = useMemo(
    () => (selected ? nearestLaunchSite(selected) : null),
    [selected],
  );
  const readout = useMemo(
    () => (selected ? launchAtPoint(selected) : null),
    [selected],
  );

  return (
    <div className="app">
      <div className="globe-layer">
        <GlobeView selected={selected} onSelect={setSelected} />
      </div>
      <div className="hud">
        <header className="hud-header">
          <h1>Launch Parameters</h1>
          <p>Rotate the globe and click any point to get its launch parameters.</p>
        </header>
        <section className="panel">
          {selected && nearest && readout ? (
            <>
              <h2>Selected location</h2>
              <dl className="readout">
                <Row label="Latitude" value={`${selected.lat.toFixed(3)} deg`} />
                <Row
                  label="Longitude"
                  value={`${selected.lng.toFixed(3)} deg`}
                />
                <Row label="Nearest site" value={nearest.site.name} />
                <Row
                  label="Distance to site"
                  value={`${Math.round(nearest.distanceKm).toLocaleString()} km`}
                />
              </dl>
              {readout.ok && readout.result ? (
                <>
                  <h2 className="panel-subhead">Launch parameters</h2>
                  <dl className="readout">
                    <Row
                      label="Orbit inclination"
                      value={`${Math.abs(selected.lat).toFixed(2)} deg`}
                    />
                    <Row
                      label="Launch azimuth"
                      value={`${readout.result.launchAzimuth.toFixed(2)} deg`}
                    />
                    <Row
                      label="Rotation assist"
                      value={`${readout.result.rotationAssist.toFixed(0)} m/s`}
                    />
                    <Row
                      label="Total delta-v"
                      value={`${(readout.result.totalDeltaV / 1000).toFixed(2)} km/s`}
                    />
                    <Row
                      label="Propellant mass"
                      value={`${Math.round(
                        readout.result.propellant.propellantMass,
                      ).toLocaleString()} kg`}
                    />
                    <Row
                      label="Next launch window"
                      value={formatWindow(readout.result)}
                    />
                  </dl>
                  <p className="note">
                    Default mission: {DEFAULT_PAYLOAD_KG.toLocaleString()} kg
                    payload to a {DEFAULT_ALTITUDE_KM} km orbit at the minimum
                    inclination. Adjustable controls arrive in the next feature.
                  </p>
                </>
              ) : (
                <p className="hint">{readout.message}</p>
              )}
              <button
                className="clear-button"
                type="button"
                onClick={() => setSelected(null)}
              >
                Clear selection
              </button>
            </>
          ) : (
            <>
              <h2>Launch site</h2>
              <p className="hint">
                No location selected. Click anywhere on the globe, or click a
                marked launch site.
              </p>
            </>
          )}
        </section>
      </div>
    </div>
  );
}
