import { useState } from 'react';
import { gradient, shade } from '../lib/colorScale';
import { sites, heatmapOrder, models } from '../data/analysis.json';
import { type Site, type Metric, metrics, metricKeys, percent, result } from '../lib/results';

const ordered = heatmapOrder.map((slug) => sites.find((s) => s.slug === slug)!);
// Black and white have equal contrast at this point on the shared purple scale.
const textCrossover = 0.836;

interface Props {
  metric: Metric;
  setMetric: (key: Metric) => void;
  inspect: (site: Site) => void;
}

export default function Heatmap({ metric, setMetric, inspect }: Props) {
  const [tip, setTip] = useState('');
  return (
    <section className="section" id="heatmap">
      <div className="heading">
        <h2>Score heatmap</h2>
        <div className="filters">
          <span className="scale">
            0% <i style={{ background: gradient }} /> 100%
          </span>
          <select
            aria-label="Heatmap metric"
            value={metric}
            onChange={(e) => setMetric(e.target.value as Metric)}
          >
            {metricKeys.map((key) => (
              <option value={key} key={key}>
                {metrics[key]}
              </option>
            ))}
          </select>
        </div>
      </div>
      <p className="intro">
        All {ordered.length} websites, from fewest to most validated tests. Hover or focus for exact scores.
        Select a cell to open the website’s results.
      </p>
      <div className="panel">
        <div className="scroll">
          <table className="matrix" aria-label={'Website scores by ' + metrics[metric]}>
            <thead>
              <tr>
                <th>Model</th>
                {ordered.map((site) => (
                  <th key={site.slug} scope="col">
                    <span>{site.display}</span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {models.map((model) => (
                <tr key={model.id}>
                  <th scope="row">{model.label}</th>
                  {ordered.map((site) => {
                    const score = result(site, model);
                    if (!score) return <td key={site.slug}>—</td>;
                    const value = score[metric];
                    const detail = [
                      site.display,
                      model.label,
                      score.passed + '/' + score.total + ' tests',
                      ...metricKeys.map((k) => metrics[k] + ' ' + percent(score[k])),
                    ].join(' · ');
                    return (
                      <td key={site.slug}>
                        <button
                          aria-label={detail}
                          onPointerEnter={() => setTip(detail)}
                          onFocus={() => setTip(detail)}
                          onClick={() => inspect(site)}
                          style={{ background: shade(value), color: value >= textCrossover ? '#fff' : '#000' }}
                        >
                          {Math.round(value * 100)}
                        </button>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="tip" aria-live="polite">
          {tip || 'Cells show rounded percentages. The metric follows the leaderboard table.'}
        </div>
      </div>
    </section>
  );
}
