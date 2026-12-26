import { useState } from 'react';
import { models, sites, trajectory } from '../data/analysis.json';
import { modelIcon, number } from '../lib/results';
import '../styles/pareto.css';

const axes = {
  turns: { label: 'Model turns', unit: 'Turns', step: 100, ticks: 4 },
  tokens: { label: 'Output tokens', unit: 'Tokens', step: 100000, ticks: 6 },
  cmds: { label: 'Atomic commands', unit: 'Commands', step: 500, ticks: 5 },
};
type Effort = keyof typeof axes;
const points = models.map((model) => ({
  ...trajectory.points.find((row) => row.model === model.label)!,
  ...model,
}));

export default function Pareto() {
  const [axis, setAxis] = useState<Effort>('turns');
  const [highlight, setHighlight] = useState('');
  const { label, unit, ticks, step } = axes[axis];
  const x = (value: number) => (100 * value) / (ticks * step);
  const y = (rate: number) => 100 - 2 * rate;
  const format = (value: number) =>
    axis === 'tokens'
      ? number(value)
      : value.toLocaleString('en-US', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  function interactions(id: string) {
    return {
      'data-active': highlight === id,
      onMouseEnter: () => setHighlight(id),
      onMouseLeave: () => setHighlight(''),
      onFocus: () => setHighlight(id),
      onBlur: () => setHighlight(''),
      onClick: () => setHighlight(id),
    };
  }
  const frontier = points
    .filter(
      (p) =>
        !points.some(
          (q) =>
            q[axis] <= p[axis] &&
            q.passRate >= p.passRate &&
            (q[axis] < p[axis] || q.passRate > p.passRate),
        ),
    )
    .sort((a, b) => a[axis] - b[axis]);

  return (
    <>
      <div className="panel pareto">
        <div className="toolbar">
          <div className="metrics" role="group" aria-label="Agent effort per website">
            {(Object.keys(axes) as Effort[]).map((key) => (
              <button key={key} aria-pressed={axis === key} onClick={() => setAxis(key)}>
                {axes[key].label}
              </button>
            ))}
          </div>
          <span className="front-key">Pareto frontier</span>
        </div>
        <div className="comparison">
          <figure aria-label={'Test pass rate by ' + label.toLowerCase()}>
            <figcaption>Test pass rate ↑</figcaption>
            <div className="scatter" data-axis={axis}>
              {[0, 10, 20, 30, 40, 50].map((rate) => (
                <div className="y-grid" key={rate} style={{ top: y(rate) + '%' }}>
                  <span>{rate}%</span>
                </div>
              ))}
              {Array.from({ length: ticks + 1 }, (_, i) => (
                <div className="x-grid" key={i} style={{ left: x(step * i) + '%' }}>
                  <span>{axis === 'tokens' && i ? (i * step) / 1000 + 'k' : number(i * step)}</span>
                </div>
              ))}
              <svg key={axis} viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
                <polyline
                  vectorEffect="non-scaling-stroke"
                  points={frontier.map((p) => x(p[axis]) + ',' + y(p.passRate)).join(' ')}
                />
              </svg>
              {points.map((p) => {
                const optimal = frontier.includes(p);
                return (
                  <button
                    key={p.id}
                    className={'point ' + (optimal ? 'optimal' : '')}
                    data-side={x(p[axis]) > 80 ? 'right' : 'left'}
                    style={{ left: x(p[axis]) + '%', top: y(p.passRate) + '%' }}
                    aria-label={
                      p.label +
                      ', ' +
                      p.passRate.toFixed(2) +
                      '% pass rate, ' +
                      format(p[axis]) +
                      ' ' +
                      label.toLowerCase() +
                      ' per website' +
                      (optimal ? ', on frontier' : '')
                    }
                    {...interactions(p.id)}
                  >
                    <img src={modelIcon(p)} alt="" width="20" height="20" />
                    <span className={p.passRate > 25 ? 'above' : 'below'}>
                      {p.label.split(' Flash')[0]}
                    </span>
                  </button>
                );
              })}
            </div>
            <div className="x-label">← Fewer {label.toLowerCase()} per website</div>
          </figure>
          <div className="effort-list">
            <div className="effort-row">
              <span>Model</span>
              <span>{unit}</span>
              <span>Pass rate</span>
            </div>
            {points.map((p) => (
              <button key={p.id} className="effort-row" {...interactions(p.id)}>
                <span>
                  <img src={modelIcon(p)} alt="" width="18" height="18" />
                  {p.label}
                </span>
                <span className="effort-value" key={axis}>
                  {format(p[axis])}
                </span>
                <strong>{p.passRate.toFixed(2)}%</strong>
              </button>
            ))}
          </div>
        </div>
      </div>
      <p className="note">
        Figure 12 · Each point averages all {sites.length} websites. The dashed line connects models that
        offer the best pass rate for their level of effort. The upper left is better.
      </p>
    </>
  );
}
