import report from '../data/analysis.json';
import data from '../data/data.json';

export const metrics = {
  pass: 'Pass rate',
  cross: 'Cross-layer',
  ui: 'Interface',
  service: 'Service',
  persistence: 'Persistence',
};
export type Metric = keyof typeof metrics;
export const metricKeys = Object.keys(metrics) as Metric[];
export type Model = (typeof report.models)[number];
export type Site = (typeof report.sites)[number];
export const percent = (value: number) => (value * 100).toFixed(2) + '%';
export const number = (value: number) => value.toLocaleString('en-US');

export const modelIcon = (model: Model) =>
  import.meta.env.BASE_URL + '/brand/' + model.id.split('-')[0] + '.png';

type Result = Record<Metric, number> & { passed: number; total: number };
type Row = [string, string, string, number, number, number, number, number, number, number];

const scores = new Map<string, Result>();
for (const [site, model, , pass, cross, total, ui, service, persistence, passed] of data as Row[]) {
  scores.set(site + '/' + model, { pass, cross, total, ui, service, persistence, passed });
}

export function result(site: Site, model: Model) {
  return scores.get(site.slug + '/' + model.id);
}

export function ranking(sites: Site[], metric: Metric) {
  return report.models
    .map((model) => {
      const rows = sites.map((site) => result(site, model)).filter((row) => row !== undefined);
      const mean = rows.length ? rows.reduce((sum, row) => sum + row[metric], 0) / rows.length : null;
      const count = (min: number) => rows.filter((row) => row.pass >= min).length;
      return { model, mean, n: rows.length, solved: count(1), almost: count(0.95) };
    })
    .sort((a, b) => (b.mean ?? -1) - (a.mean ?? -1));
}
