import { useEffect, useRef, useState } from 'react';
import { ArrowDown, Expand, X } from 'lucide-react';
import { sites, models } from '../data/analysis.json';
import { groups, languages, bytes } from '../data/language-matrix.json';
import {
  type Site,
  type Metric,
  modelIcon,
  number,
  metrics,
  metricKeys,
  percent,
  result,
} from '../lib/results';
import { useRowMotion } from '../lib/useRowMotion';
import { gradient, shade } from '../lib/colorScale';
import '../styles/websites.css';

type Language = (typeof languages)[number];
const bySlug = new Map(sites.map((s) => [s.slug, s]));
const composition = new Map(
  Object.entries(bytes).map(([slug, counts]) => {
    const total = Object.values(counts).reduce((sum, n) => sum + n, 0);
    return [slug, new Map(Object.entries(counts).map(([name, count]) => [name, count / total]))];
  }),
);

function shareLabel(share: number) {
  return share < 0.00005 ? '<0.01%' : percent(share);
}

function LanguageIcon({ lang }: { lang: Language }) {
  const src = import.meta.env.BASE_URL + '/languages/' + lang.icon + '.svg';
  if (!lang.color || lang.icon === 'javascript')
    return <img src={src} alt="" width="16" height="16" style={{ background: lang.color }} />;
  return <i className="lang-icon" style={{ maskImage: 'url(' + src + ')', background: lang.color }} />;
}

const domains = Object.entries(groups).map(([name, group]) => ({
  ...group,
  name,
  share: Number(((group.sites.length * 100) / sites.length).toFixed(1)),
  members: group.sites.map((slug) => bySlug.get(slug)!),
}));
type Domain = (typeof domains)[number];

function ExpansionProgress() {
  const goal = 100;
  const inDevelopment = 10;
  const released = sites.length;
  if (released >= goal) return null;
  return (
    <div className="site-progress">
      <div className="progress-heading">
        <h3>Expanding to {goal} websites</h3>
        <div className="progress-key">
          <span>
            <i className="released" />
            <strong>{released}</strong> released
          </span>
          <span>
            <i className="building" />
            Tests in development for <strong>{inDevelopment} more websites</strong>
          </span>
          <span>
            <i />
            <strong>{goal - released - inDevelopment}</strong> beyond this batch
          </span>
        </div>
      </div>
      <div className="progress-track" aria-hidden="true">
        {Array.from({ length: goal }, (_, i) => (
          <i
            key={i}
            className={i < released ? 'released' : i < released + inDevelopment ? 'building' : ''}
          />
        ))}
      </div>
    </div>
  );
}

function LanguageMatrix({
  group,
  active,
  visible,
  choose,
}: {
  group: Domain;
  active: Site;
  visible: Set<Site>;
  choose: (site: Site) => void;
}) {
  const tooltip = useRef<HTMLDivElement>(null);
  function showTip(cell: HTMLElement, text: string) {
    const tip = tooltip.current!;
    const frame = tip.parentElement!.getBoundingClientRect();
    const box = cell.getBoundingClientRect();
    tip.textContent = text;
    tip.hidden = false;
    tip.style.left =
      Math.max(
        0,
        Math.min(frame.width - tip.offsetWidth, box.left - frame.left + (box.width - tip.offsetWidth) / 2),
      ) + 'px';
    tip.style.top = box.top - frame.top - tip.offsetHeight - 5 + 'px';
  }
  function hideTip() {
    tooltip.current!.hidden = true;
  }
  return (
    <figure className="language-figure">
      <div className="scroll" onScroll={hideTip} onPointerLeave={hideTip}>
        <div className="language-chart">
          <div className="language-axis">
            {languages.map((lang) => (
              <div key={lang.name}>
                <LanguageIcon lang={lang} />
                {lang.name}
              </div>
            ))}
          </div>
          <div
            className="language-group"
            role="group"
            aria-label={group.name}
            style={{ borderColor: group.border }}
          >
            <h3 style={{ background: group.fill, borderColor: group.border }}>{group.heading}</h3>
            <span className="domain-share" style={{ color: group.border }} aria-hidden="true">
              {group.share}
              <sup>%</sup>
            </span>
            <div className="language-columns">
              {group.members.map((site, index) => {
                const shares = composition.get(site.slug)!;
                return (
                  <button
                    key={site.slug}
                    style={{ animationDelay: Math.min(index, 10) * 22 + 'ms' }}
                    disabled={!visible.has(site)}
                    aria-label={site.display}
                    aria-pressed={site === active}
                    onClick={() => {
                      hideTip();
                      choose(site);
                    }}
                    onPointerLeave={hideTip}
                  >
                    {languages.map((lang) => {
                      const share = shares.get(lang.name);
                      return (
                        <span
                          key={lang.name}
                          className="language-cell"
                          onPointerEnter={(e) => {
                            if (e.pointerType === 'touch' || !visible.has(site)) return;
                            showTip(
                              e.currentTarget,
                              site.display + ' · ' + lang.name + ' ' + (share ? shareLabel(share) : '—'),
                            );
                          }}
                        >
                          {share && <i style={{ backgroundColor: shade(share) }} />}
                        </span>
                      );
                    })}
                    <span className="site-label" onPointerEnter={hideTip}>
                      {site.display}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
      <div hidden className="language-tip" ref={tooltip} aria-hidden="true" />
    </figure>
  );
}

function LanguageShares({ site }: { site: Site }) {
  const shares = composition.get(site.slug)!;
  return (
    <ul className="site-languages">
      {languages
        .filter((l) => shares.has(l.name))
        .sort((a, b) => shares.get(b.name)! - shares.get(a.name)!)
        .map((lang) => (
          <li key={lang.name}>
            <LanguageIcon lang={lang} />
            {lang.name} <strong>{shareLabel(shares.get(lang.name)!)}</strong>
          </li>
        ))}
    </ul>
  );
}

function sortedScores(site: Site, metric: Metric) {
  return models
    .map((model) => ({ model, row: result(site, model)! }))
    .sort((a, b) => b.row[metric] - a.row[metric]);
}

interface DetailsProps {
  site: Site;
  metric: Metric;
  inspect: (site: Site) => void;
}

function SiteSummary({ site, metric, inspect }: DetailsProps) {
  const body = useRowMotion();
  return (
    <aside className="site-summary panel" aria-label="Selected website">
      <div className="summary-heading">
        <h3 aria-live="polite">{site.display}</h3>
        <button className="btn" aria-haspopup="dialog" onClick={() => inspect(site)}>
          <Expand size={14} />
          Full details
        </button>
      </div>
      <p className="summary-domain">{site.domain}</p>
      <div className="summary-overview">
        <img
          className="summary-image"
          key={site.slug}
          src={import.meta.env.BASE_URL + '/sites/' + site.slug + '.jpg'}
          alt=""
          width="432"
          height="160"
        />
        <div>
          <p>{site.desc}</p>
          <p className="summary-meta">
            {site.frontend} · {site.backend}
            <br />
            {number(site.endpoints)} endpoints · {number(site.valid_tests)} validated tests
          </p>
        </div>
      </div>
      <h4>{metrics[metric]}</h4>
      <table aria-label={site.display + ' model scores'}>
        <tbody ref={body}>
          {sortedScores(site, metric).map(({ model, row }) => (
            <tr key={model.id}>
              <th scope="row">
                <img src={modelIcon(model)} width="16" height="16" alt="" />
                {model.label}
              </th>
              <td>{percent(row[metric])}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <h4>Language share by bytes</h4>
      <LanguageShares site={site} />
    </aside>
  );
}

interface ExplorerProps {
  selected: Site[];
  query: string;
  metric: Metric;
  inspect: (site: Site) => void;
  clear: () => void;
}
export function WebsiteExplorer({ selected, query, metric, inspect, clear }: ExplorerProps) {
  const [chosen, setChosen] = useState(domains[0].members[0]);
  const search = query.trim().toLowerCase();
  const matches = selected.filter((s) =>
    [s.display, s.slug, s.domain, s.frontend, s.backend, s.desc, ...composition.get(s.slug)!.keys()]
      .join(' ')
      .toLowerCase()
      .includes(search),
  );
  const visible = new Set(matches);
  const filtering = !!search || selected.length !== sites.length;
  const options = domains.map((group) => ({
    group,
    found: group.members.filter((site) => visible.has(site)),
  }));
  const current =
    options.find(({ group, found }) => group.name === chosen.domain && found.length) ||
    options.find(({ found }) => found.length);
  const active = visible.has(chosen) ? chosen : current?.found[0];

  function choose(site: Site) {
    setChosen(site);
    if (window.matchMedia('(max-width: 850px)').matches) inspect(site);
  }
  return (
    <>
      <ExpansionProgress />
      <div className="explorer-heading">
        <h3>Explore by domain</h3>
        <span className="language-scale">
          Language share by bytes <span>0%</span>
          <i style={{ background: gradient }} />
          100%
        </span>
      </div>
      <div className="domain-options" role="group" aria-label="Website domain">
        {options.map(({ group, found }) => {
          const pressed = current?.group === group;
          return (
            <button
              key={group.name}
              disabled={!found.length}
              aria-pressed={pressed}
              style={pressed ? { background: group.fill, borderColor: group.border } : undefined}
              onClick={() => setChosen(found[0])}
            >
              {group.heading}
              <span>
                {filtering
                  ? found.length + ' of ' + group.members.length + ' match'
                  : group.members.length + ' websites · ' + group.share + '%'}
              </span>
            </button>
          );
        })}
      </div>
      {filtering && (
        <div className="site-matches">
          <span aria-live="polite">
            {matches.length ? matches.length + ' of ' + sites.length + ' websites' : 'No matching websites'}
          </span>
          <button className="btn" onClick={clear}>
            Clear filters
          </button>
          {matches.map((site) => (
            <button
              className="btn"
              key={site.slug}
              aria-pressed={site === active}
              onClick={() => choose(site)}
            >
              {site.display}
            </button>
          ))}
        </div>
      )}
      {current && active && (
        <div className="domain-layout">
          <LanguageMatrix
            key={current.group.name}
            group={current.group}
            active={active}
            visible={visible}
            choose={choose}
          />
          <SiteSummary key={active.slug} site={active} metric={metric} inspect={inspect} />
        </div>
      )}
    </>
  );
}

export function WebsiteDialog({
  site,
  metric,
  dismiss,
}: {
  site: Site;
  metric: Metric;
  dismiss: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const body = useRowMotion();
  const [sort, setSort] = useState(metric);
  const scores = sortedScores(site, sort);
  useEffect(() => {
    ref.current!.showModal();
  }, []);
  return (
    <dialog
      className="site-dialog"
      ref={ref}
      aria-labelledby="site-name"
      onClose={dismiss}
      onClick={(e) => {
        if (e.target === e.currentTarget) e.currentTarget.close();
      }}
    >
      <article>
        <header>
          <h2 id="site-name">{site.display}</h2>
          <span>{site.domain}</span>
          <button className="btn" onClick={() => ref.current!.close()} aria-label="Close website details">
            <X size={19} />
          </button>
        </header>
        <div className="site-overview">
          <img
            src={import.meta.env.BASE_URL + '/sites/' + site.slug + '.jpg'}
            alt=""
            width="432"
            height="160"
          />
          <div>
            <p>{site.desc}</p>
            <dl>
              <div>
                <dt>Frontend</dt>
                <dd>{site.frontend}</dd>
              </div>
              <div>
                <dt>Backend</dt>
                <dd>{site.backend}</dd>
              </div>
              <div>
                <dt>Version</dt>
                <dd>{site.version.replaceAll('\\_', '_')}</dd>
              </div>
            </dl>
          </div>
        </div>
        <dl className="site-stats">
          {Object.entries({
            'Validated tests': site.valid_tests,
            Endpoints: site.endpoints,
            'Lines of code': site.net_loc,
            Files: site.files,
          }).map(([label, value]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{number(value)}</dd>
            </div>
          ))}
        </dl>
        <h3>Language share by bytes</h3>
        <LanguageShares site={site} />
        <h3>Model scores</h3>
        <div className="scroll">
          <table aria-label={site.display + ' scores'}>
            <thead>
              <tr>
                <th>Model</th>
                <th>Passed</th>
                {metricKeys.map((key) => (
                  <th key={key} aria-sort={key === sort ? 'descending' : undefined}>
                    <button onClick={() => setSort(key)}>
                      {metrics[key]} {key === sort && <ArrowDown size={13} />}
                    </button>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody ref={body}>
              {scores.map(({ model, row }) => (
                <tr key={model.id}>
                  <th scope="row">
                    <img src={modelIcon(model)} width="18" height="18" alt="" />
                    {model.label}
                  </th>
                  <td>
                    {row.passed}/{row.total}
                  </td>
                  {metricKeys.map((key) => (
                    <td className={key === sort ? 'chosen' : ''} key={key}>
                      {percent(row[key])}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </article>
    </dialog>
  );
}
