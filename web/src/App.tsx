import { useCallback, useMemo, useRef, useState } from 'react';

import { ChartsPanel } from './charts/Charts';
import { payloadSweep } from './charts/sweep';
import type { ScenarioResult } from './engine';
import { GlobeView } from './globe/GlobeView';
import { nearestLaunchSite, type GeoPoint } from './globe/geo';
import type { TrajectoryPlan } from './globe/orbitPath';
import { lookupSite, type SiteInfo } from './livedata/lookup';
import { DEFAULT_MISSION_CONFIG, type MissionConfig } from './mission/missionConfig';
import { MissionControls } from './mission/MissionControls';
import { solveMission } from './mission/solveMission';
import './App.css';

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="row">
      <dt>{label}</dt>
      <dd>{value}</dd>
    </div>
  );
}

type PanelName = 'site' | 'mission' | 'analysis';

/** Small screens show one panel at a time; these tabs choose which. */
const PANEL_TABS: { name: PanelName; label: string }[] = [
  { name: 'site', label: 'Site' },
  { name: 'mission', label: 'Mission' },
  { name: 'analysis', label: 'Analysis' },
];

function formatWindow(result: ScenarioResult): string {
  const next = result.launchWindows[0];
  if (!next) {
    return 'unavailable';
  }
  return `${next.time.toISOString().slice(0, 16).replace('T', ' ')} UTC`;
}

export default function App() {
  const [selected, setSelected] = useState<GeoPoint | null>(null);
  const [config, setConfig] = useState<MissionConfig>(DEFAULT_MISSION_CONFIG);
  const [siteInfo, setSiteInfo] = useState<SiteInfo | null>(null);
  const [siteLoading, setSiteLoading] = useState(false);
  const [panel, setPanel] = useState<PanelName | null>('site');
  const lookupId = useRef(0);

  const handleSelect = useCallback((point: GeoPoint) => {
    setSelected(point);
    // a tap while tuning keeps the sliders open, otherwise show the new site
    setPanel((open) => (open === 'mission' ? open : 'site'));
    setSiteInfo(null);
    setSiteLoading(true);
    lookupId.current += 1;
    const id = lookupId.current;
    lookupSite(point).then((info) => {
      if (id === lookupId.current) {
        setSiteInfo(info);
        setSiteLoading(false);
      }
    });
  }, []);

  const handleClear = useCallback(() => {
    setSelected(null);
    setSiteInfo(null);
    setSiteLoading(false);
    lookupId.current += 1;
  }, []);

  const elevationM = siteInfo?.elevationM ?? 0;
  const minInclination = selected ? Math.abs(selected.lat) : 0;
  const nearest = useMemo(
    () => (selected ? nearestLaunchSite(selected) : null),
    [selected],
  );
  const readout = useMemo(
    () => (selected ? solveMission(selected, config, elevationM) : null),
    [selected, config, elevationM],
  );
  const sweep = useMemo(
    () =>
      selected && readout?.ok
        ? payloadSweep(selected, config, elevationM)
        : [],
    [selected, config, elevationM, readout],
  );
  const trajectory = useMemo<TrajectoryPlan | null>(() => {
    if (!selected) {
      return null;
    }
    if (config.destination.kind === 'orbit') {
      const minInc = Math.abs(selected.lat);
      const inclination = Math.min(
        Math.max(config.destination.inclinationDeg, minInc),
        180 - minInc,
      );
      return {
        point: selected,
        altitudeKm: config.destination.altitudeKm,
        inclinationDeg: inclination,
        mode: 'orbit',
      };
    }
    return {
      point: selected,
      altitudeKm: 200,
      inclinationDeg: Math.abs(selected.lat),
      mode: 'escape',
    };
  }, [selected, config]);

  const placeValue = siteLoading
    ? 'Resolving...'
    : (siteInfo?.placeName ?? 'Unknown area');
  const elevationValue = siteLoading
    ? '...'
    : siteInfo && siteInfo.elevationM !== null
      ? `${Math.round(siteInfo.elevationM)} m`
      : 'unavailable';

  const solved = readout?.ok ? readout.result : undefined;
  const openPanel = panel === 'analysis' && !solved ? 'site' : panel;
  const summary = solved
    ? `${(solved.totalDeltaV / 1000).toFixed(2)} km/s delta-v, ${Math.round(
        solved.propellant.propellantMass,
      ).toLocaleString()} kg propellant`
    : selected
      ? (readout?.message ?? '')
      : 'Pick a point on the globe to see the result.';

  return (
    <div className="app" data-panel={openPanel ?? 'none'}>
      <div className="globe-layer">
        <GlobeView
          selected={selected}
          trajectory={trajectory}
          onSelect={handleSelect}
        />
      </div>
      <div className="hud">
        <header className="hud-header">
          <h1>Launch Parameters</h1>
          <p>Click any point on the globe, then tune the mission.</p>
        </header>

        <MissionControls
          config={config}
          minInclination={minInclination}
          summary={summary}
          onChange={setConfig}
        />

        <section className="panel info-panel" id="panel-site">
          {selected && nearest && readout ? (
            <>
              <h2>Selected location</h2>
              <dl className="readout">
                <Row label="Place" value={placeValue} />
                <Row label="Latitude" value={`${selected.lat.toFixed(3)} deg`} />
                <Row
                  label="Longitude"
                  value={`${selected.lng.toFixed(3)} deg`}
                />
                <Row label="Elevation" value={elevationValue} />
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
                    {readout.inclinationUsed !== undefined ? (
                      <Row
                        label="Orbit inclination"
                        value={`${readout.inclinationUsed.toFixed(1)} deg`}
                      />
                    ) : null}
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
                  {readout.result.interplanetary ? (
                    <dl className="readout">
                      <Row
                        label="Transfer time"
                        value={`${(
                          readout.result.interplanetary.transferTime / 86400
                        ).toFixed(0)} days`}
                      />
                      <Row
                        label="Departure phase"
                        value={`${readout.result.interplanetary.phaseAngle.toFixed(1)} deg`}
                      />
                    </dl>
                  ) : null}
                </>
              ) : (
                <p className="hint">{readout.message}</p>
              )}
              <button
                className="clear-button"
                type="button"
                onClick={handleClear}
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

        {readout?.ok && readout.result ? (
          <ChartsPanel result={readout.result} sweep={sweep} />
        ) : null}

        <nav className="panel-tabs" aria-label="Panels">
          {PANEL_TABS.map(({ name, label }) => (
            <button
              key={name}
              type="button"
              className={openPanel === name ? 'panel-tab-on' : ''}
              aria-expanded={openPanel === name}
              aria-controls={`panel-${name}`}
              disabled={name === 'analysis' && !solved}
              onClick={() => setPanel(openPanel === name ? null : name)}
            >
              {label}
            </button>
          ))}
        </nav>
      </div>
    </div>
  );
}
