import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import analysis from '../src/data/analysis.json' with { type: 'json' };

const source = process.argv[2];
const load = (file) => JSON.parse(readFileSync(join(source, file), 'utf8'));
const { websites, application_domains } = load('language-matrix.json');
const { icons } = load('icons/manifest.json');
const byName = new Map(analysis.sites.map((site) => [site.display, site]));
const bytes = Object.fromEntries(websites.map((row) => [byName.get(row.website).slug, row.language_bytes]));
const groups = Object.fromEntries(
  application_domains.map((d) => [
    d.label,
    {
      heading: d.display_label,
      border: d.border_color,
      fill: d.header_fill,
      sites: d.websites.map((name) => byName.get(name).slug),
    },
  ]),
);
const prevalence = (lang) => websites.filter((s) => s.language_bytes[lang] > 0).length;
const languages = Object.keys(icons)
  .sort((a, b) => prevalence(b) - prevalence(a) || a.localeCompare(b, 'en'))
  .map((name) => ({ name, icon: icons[name].slug, color: icons[name].color }));
mkdirSync('public/languages', { recursive: true });
for (const file of ['LICENSE', 'LICENSE-devicon', ...languages.map(({ icon }) => icon + '.svg')]) {
  copyFileSync(join(source, 'icons', file), join('public/languages', file));
}
writeFileSync(
  'src/data/language-matrix.json',
  JSON.stringify({ groups, languages, bytes }, null, 2) + '\n',
);
