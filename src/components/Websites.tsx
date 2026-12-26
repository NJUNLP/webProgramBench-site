import { useEffect, useRef, useState } from 'react';
import { ArrowDown, X } from 'lucide-react';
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

export function websiteLanguages(site: Site) {
  return [...composition.get(site.slug)!.keys()];
}

export function LanguageMatrix({ filtered, inspect }: { filtered: Site[]; inspect: (s: Site) => void }) {
  const visible = new Set(filtered.map((s) => s.slug));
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
      <figcaption>
        <span>
          Select a column for website details and model scores. Large percentages show each domain’s share
          of sites.
        </span>
        <span className="language-scale">
          Language share by bytes <span>0%</span>
          <i style={{ background: gradient }} />
          100%
        </span>
      </figcaption>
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
          {Object.entries(groups).map(([domain, group]) => (
            <div
              className="language-group"
              key={domain}
              role="group"
              aria-label={domain}
              style={{ borderColor: group.border, flexGrow: group.sites.length }}
            >
              <h3 style={{ background: group.fill, borderColor: group.border }}>{group.heading}</h3>
              <span className="domain-share" style={{ color: group.border }}>
                {(group.sites.length * 100) / sites.length}
                <sup>%</sup>
              </span>
              <div className="language-columns">
                {group.sites.map((slug) => {
                  const site = bySlug.get(slug)!;
                  const shares = composition.get(slug)!;
                  return (
                    <button
                      key={slug}
                      disabled={!visible.has(slug)}
                      aria-label={site.display}
                      aria-haspopup="dialog"
                      onClick={() => {
                        hideTip();
                        inspect(site);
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
                              if (e.pointerType === 'touch' || !visible.has(slug)) return;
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
          ))}
        </div>
      </div>
      <div hidden className="language-tip" ref={tooltip} aria-hidden="true" />
    </figure>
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
  const [sort, setSort] = useState(metric);
  const scores = models
    .map((model) => ({ model, row: result(site, model)! }))
    .sort((a, b) => b.row[sort] - a.row[sort]);
  const shares = composition.get(site.slug)!;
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
            <tbody>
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
