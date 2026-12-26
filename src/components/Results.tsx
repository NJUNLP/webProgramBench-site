import { type ReactNode, useLayoutEffect, useRef, useState } from 'react';
import { ArrowDown, Search } from 'lucide-react';
import { sites } from '../data/analysis.json';
import { type Metric, modelIcon, type Site, metricKeys, metrics, ranking, percent } from '../lib/results';
import { useRowMotion } from '../lib/useRowMotion';
import Pareto from './Pareto';
import { WebsiteExplorer, WebsiteDialog } from './Websites';
import Heatmap from './Heatmap';
import '../styles/results.css';

function Leaderboard({ selected, metric }: { selected: Site[]; metric: Metric }) {
  const body = useRowMotion();
  const rows = ranking(selected, metric);
  return (
    <div className="scroll">
      <table className="ranking" aria-label="Model ranking">
        <thead>
          <tr>
            <th>#</th>
            <th>Model</th>
            <th>Solved</th>
            <th>Almost</th>
            <th className="plot">Mean across websites</th>
            <th aria-sort="descending">
              {metrics[metric]} <ArrowDown size={14} />
            </th>
            <th>Sites</th>
          </tr>
        </thead>
        <tbody ref={body}>
          {rows.map(({ model, mean, solved, almost, n }, i) => (
            <tr key={model.id}>
              <td>
                <span>{i + 1}</span>
              </td>
              <th scope="row">
                <img src={modelIcon(model)} alt="" width="21" height="21" />
                {model.label}
                <span className="mobile-counts">
                  Solved {solved}/{n} · Almost {almost}/{n}
                </span>
              </th>
              <td>
                {solved}/{n}
              </td>
              <td>
                {almost}/{n}
              </td>
              <td className="plot">
                <div>
                  <div style={{ width: (mean ?? 0) * 100 + '%' }} />
                </div>
              </td>
              <td className="score">{mean == null ? '—' : percent(mean)}</td>
              <td>
                {n}/{selected.length}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Range({ min, change }: { min: number; change: (value: number) => void }) {
  return (
    <select aria-label="Minimum endpoints" value={min} onChange={(e) => change(Number(e.target.value))}>
      <option value={0}>All websites ({sites.length})</option>
      {[50, 150, 250].map((n) => (
        <option key={n} value={n}>
          ≥ {n} endpoints
        </option>
      ))}
    </select>
  );
}

export default function Results({ children }: { children: ReactNode }) {
  const [pareto, setPareto] = useState(false);
  const view = useRef<HTMLDivElement>(null);
  const previousHeight = useRef(0);
  function changeView(next: boolean) {
    if (pareto === next) return;
    previousHeight.current = view.current!.getBoundingClientRect().height;
    setPareto(next);
  }

  useLayoutEffect(() => {
    if (!previousHeight.current || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const element = view.current!;
    for (const animation of element.getAnimations()) animation.cancel();
    element.animate([{ height: previousHeight.current + 'px' }, { height: element.offsetHeight + 'px' }], {
      duration: 320,
      easing: 'cubic-bezier(.2,.75,.22,1)',
    });
  }, [pareto]);
  const [metric, setMetric] = useState<Metric>('pass');
  const [min, setMin] = useState(0);
  const [query, setQuery] = useState('');
  const [target, inspect] = useState<Site | null>(null);
  const selected = sites.filter((s) => s.endpoints >= min);

  return (
    <>
      <section className="section" id="results">
        <div className="heading">
          <h2>Leaderboard</h2>
          <div className="switch" role="group" aria-label="Leaderboard view">
            <button aria-pressed={!pareto} onClick={() => changeView(false)}>
              Table
            </button>
            <button aria-pressed={pareto} onClick={() => changeView(true)}>
              Pareto
            </button>
          </div>
        </div>
        <div ref={view} className="ranking-view">
          {pareto ? (
            <Pareto />
          ) : (
            <>
              <div className="panel">
                <div className="toolbar">
                  <div className="metrics" role="group" aria-label="Ranking metric">
                    {metricKeys.map((key) => (
                      <button key={key} aria-pressed={key === metric} onClick={() => setMetric(key)}>
                        {metrics[key]}
                      </button>
                    ))}
                  </div>
                  <Range min={min} change={setMin} />
                </div>
                <Leaderboard selected={selected} metric={metric} />
              </div>
              <p className="note" aria-live="polite">
                Each of the {selected.length} selected websites has equal weight. <strong>Solved</strong>{' '}
                means 100% of tests passed. <strong>Almost</strong> includes every site at or above 95%,
                including solved sites.
              </p>
            </>
          )}
        </div>
      </section>
      <Heatmap metric={metric} setMetric={setMetric} inspect={inspect} />
      {children}
      <section className="section" id="sites">
        <div className="heading">
          <h2>Websites</h2>
          <div className="filters">
            <label className="search">
              <Search size={16} />
              <input
                type="search"
                aria-label="Search websites"
                placeholder="Search websites or stack"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </label>
            <Range min={min} change={setMin} />
          </div>
        </div>
        <WebsiteExplorer
          selected={selected}
          query={query}
          metric={metric}
          inspect={inspect}
          clear={() => {
            setMin(0);
            setQuery('');
          }}
        />
      </section>
      {target && <WebsiteDialog site={target} metric={metric} dismiss={() => inspect(null)} />}
    </>
  );
}
