import type { MissionConfig } from './missionConfig';
import { PLANET_OPTIONS } from './missionConfig';

interface SliderProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  format: (value: number) => string;
  onChange: (value: number) => void;
}

function Slider({ label, value, min, max, step, format, onChange }: SliderProps) {
  return (
    <label className="control">
      <span className="control-head">
        <span>{label}</span>
        <span className="control-value">{format(value)}</span>
      </span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
      />
    </label>
  );
}

interface MissionControlsProps {
  config: MissionConfig;
  minInclination: number;
  /** One line with the current result, shown where the readout is hidden. */
  summary: string;
  onChange: (config: MissionConfig) => void;
}

/** Panel of controls for payload, destination, and vehicle. */
export function MissionControls({
  config,
  minInclination,
  summary,
  onChange,
}: MissionControlsProps) {
  const { destination } = config;

  const chooseOrbit = () =>
    onChange({
      ...config,
      destination: {
        kind: 'orbit',
        altitudeKm: 400,
        inclinationDeg: Math.max(51.6, minInclination),
      },
    });
  const choosePlanet = () =>
    onChange({
      ...config,
      destination: { kind: 'planet', planet: 'Mars' },
    });

  return (
    <section className="panel controls-panel" id="panel-mission">
      <h2>Mission</h2>
      <p className="mission-summary">{summary}</p>

      <Slider
        label="Payload mass"
        value={config.payloadKg}
        min={100}
        max={40000}
        step={100}
        format={(v) => `${v.toLocaleString()} kg`}
        onChange={(v) => onChange({ ...config, payloadKg: v })}
      />

      <div className="control">
        <span className="control-head">
          <span>Destination</span>
        </span>
        <div className="segmented">
          <button
            type="button"
            className={destination.kind === 'orbit' ? 'segmented-on' : ''}
            onClick={chooseOrbit}
          >
            Earth orbit
          </button>
          <button
            type="button"
            className={destination.kind === 'planet' ? 'segmented-on' : ''}
            onClick={choosePlanet}
          >
            Planet
          </button>
        </div>
      </div>

      {destination.kind === 'orbit' ? (
        <>
          <Slider
            label="Orbit altitude"
            value={destination.altitudeKm}
            min={150}
            max={36000}
            step={50}
            format={(v) => `${v.toLocaleString()} km`}
            onChange={(v) =>
              onChange({
                ...config,
                destination: { ...destination, altitudeKm: v },
              })
            }
          />
          <Slider
            label="Inclination"
            value={Math.max(destination.inclinationDeg, minInclination)}
            min={Math.ceil(minInclination)}
            max={Math.floor(180 - minInclination)}
            step={0.5}
            format={(v) => `${v.toFixed(1)} deg`}
            onChange={(v) =>
              onChange({
                ...config,
                destination: { ...destination, inclinationDeg: v },
              })
            }
          />
        </>
      ) : (
        <label className="control">
          <span className="control-head">
            <span>Target planet</span>
          </span>
          <select
            value={destination.planet}
            onChange={(event) =>
              onChange({
                ...config,
                destination: { kind: 'planet', planet: event.target.value },
              })
            }
          >
            {PLANET_OPTIONS.map((planet) => (
              <option key={planet} value={planet}>
                {planet}
              </option>
            ))}
          </select>
        </label>
      )}

      <h2 className="panel-subhead">Vehicle</h2>
      <Slider
        label="Specific impulse"
        value={config.specificImpulse}
        min={250}
        max={460}
        step={5}
        format={(v) => `${v} s`}
        onChange={(v) => onChange({ ...config, specificImpulse: v })}
      />
      <Slider
        label="Structural ratio"
        value={config.structuralRatio}
        min={0.05}
        max={0.15}
        step={0.005}
        format={(v) => v.toFixed(3)}
        onChange={(v) => onChange({ ...config, structuralRatio: v })}
      />
      <Slider
        label="Stages"
        value={config.stages}
        min={1}
        max={4}
        step={1}
        format={(v) => `${v}`}
        onChange={(v) => onChange({ ...config, stages: v })}
      />
    </section>
  );
}
