import type { ScenarioResult } from '../engine';
import type { SweepPoint } from './sweep';

interface Segment {
  label: string;
  value: number;
  color: string;
}

function StackedBar({ segments }: { segments: Segment[] }) {
  const total = segments.reduce((sum, segment) => sum + segment.value, 0);
  let offset = 0;
  return (
    <div className="chart">
      <svg
        className="chart-bar"
        viewBox="0 0 100 10"
        preserveAspectRatio="none"
      >
        {segments.map((segment) => {
          const width = total > 0 ? (segment.value / total) * 100 : 0;
          const x = offset;
          offset += width;
          return (
            <rect
              key={segment.label}
              x={x}
              y={0}
              width={width}
              height={10}
              fill={segment.color}
            />
          );
        })}
      </svg>
      <div className="chart-legend">
        {segments.map((segment) => (
          <span key={segment.label} className="legend-item">
            <span
              className="legend-swatch"
              style={{ background: segment.color }}
            />
            {segment.label}
          </span>
        ))}
      </div>
    </div>
  );
}

function LineChart({ data }: { data: SweepPoint[] }) {
  const width = 220;
  const height = 96;
  const pad = 8;
  const xs = data.map((point) => point.payloadKg);
  const ys = data.map((point) => point.propellantKg);
  const xMin = Math.min(...xs);
  const xMax = Math.max(...xs);
  const yMax = Math.max(...ys);

  const projectX = (x: number) =>
    pad + ((x - xMin) / (xMax - xMin)) * (width - 2 * pad);
  const projectY = (y: number) =>
    height - pad - (y / yMax) * (height - 2 * pad);

  const path = data
    .map(
      (point, index) =>
        `${index === 0 ? 'M' : 'L'}${projectX(point.payloadKg).toFixed(1)},` +
        `${projectY(point.propellantKg).toFixed(1)}`,
    )
    .join(' ');

  return (
    <svg className="chart-line" viewBox={`0 0 ${width} ${height}`}>
      <path d={path} fill="none" stroke="#9a9aa0" strokeWidth={2} />
      {data.map((point) => (
        <circle
          key={point.payloadKg}
          cx={projectX(point.payloadKg)}
          cy={projectY(point.propellantKg)}
          r={2.6}
          fill="#9a9aa0"
        />
      ))}
    </svg>
  );
}

interface ChartsPanelProps {
  result: ScenarioResult;
  sweep: SweepPoint[];
}

/** Analysis charts for the selected mission. */
export function ChartsPanel({ result, sweep }: ChartsPanelProps) {
  const ascent = result.ascentDeltaV;
  const transfer = result.transferDeltaV;
  const payload = result.propellant.payloadMass;
  const propellant = result.propellant.propellantMass;
  const structure =
    result.propellant.grossLiftoffMass - payload - propellant;

  return (
    <section className="panel charts-panel" id="panel-analysis">
      <h2>Analysis</h2>

      <div className="chart-block">
        <span className="chart-title">Delta-v budget</span>
        <StackedBar
          segments={[
            {
              label: `Ascent ${(ascent / 1000).toFixed(1)} km/s`,
              value: ascent,
              color: '#5a5a62',
            },
            {
              label: `Transfer ${(transfer / 1000).toFixed(1)} km/s`,
              value: Math.max(transfer, 1),
              color: '#a8a8b0',
            },
          ]}
        />
      </div>

      <div className="chart-block">
        <span className="chart-title">Liftoff mass breakdown</span>
        <StackedBar
          segments={[
            { label: 'Payload', value: payload, color: '#4a4a52' },
            { label: 'Propellant', value: propellant, color: '#7a7a82' },
            { label: 'Structure', value: structure, color: '#a8a8b0' },
          ]}
        />
      </div>

      {sweep.length >= 2 ? (
        <div className="chart-block">
          <span className="chart-title">Propellant against payload</span>
          <LineChart data={sweep} />
        </div>
      ) : null}
    </section>
  );
}
