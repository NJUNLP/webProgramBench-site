# webProgramBench-site

The WebProgramBench project website is built with Astro, React, and TypeScript.
Astro generates static HTML. React keeps the leaderboard, heatmap, and website directory in sync.
The published site runs entirely in the browser without a separate API.

## Benchmark data

Keep the report files in `src/data/` in sync when refreshing the results.
`analysis.json` provides website and model metadata, analysis tables, and the citation.
`data.json` contains one row per website and model. The column mapping and aggregation
live in [src/lib/results.ts](src/lib/results.ts).

The leaderboard, heatmap and website details use the five models in Table 3.
The leaderboard averages website scores with equal weight. Solved and Almost always use
the test pass rate. The minimum endpoint count applies to the leaderboard and directory.
The heatmap keeps the report's full website order. Select a heatmap cell or a
column in Websites to inspect the website and compare all five models. Select
a metric in the dialog to sort the scores. Closing it preserves the filters.

The Websites matrix follows Figure 2. Shading shows each language’s fraction of
the website’s reported code bytes. Domain percentages use the full set of
websites, even when filters dim some columns. To refresh the figure data and
icons from the technical report, run this from the site repository root with Node.js 24.

```sh
node scripts/import-matrix.mjs /path/to/figure-sources/fig2-language-matrix
```

The generated files in `src/data/language-matrix.json` and `public/languages/`
include everything the site needs from Figure 2. The icon licenses are included
alongside the SVG files.

The Pareto view uses the per-model means in `analysis.json` under `trajectory.points`
from Figure 12. It compares test pass rate with model turns, output tokens or
atomic commands per website. These averages cover all 40 sites, so endpoint
filters apply only to the ranking table and directory.

## Local development

Use Node.js 24 and npm. From the repository root, run

```sh
npm ci
npm run dev
```

Open [the local site](http://localhost:4321/webProgramBench-site/). The path is case-sensitive.

- Add routes in `src/pages/` and shared page structure in `src/layouts/`.
- Put interactive components in `src/components/`. Use an Astro client directive only when the component needs browser-side JavaScript.
- Place static files in `public/` and use `import.meta.env.BASE_URL` for their URLs.

## Check and preview

```sh
npm run check
npm run build
npm run preview
```

The build writes the static site to `dist/`. Preview uses the same project path as development.

## Hero animation

The browser draws the walkthrough on a canvas. Each cycle visits ten websites
in random order, returning to a fixed overview of the full benchmark between tests.
Choose a test below the animation to jump to a specific example. With reduced motion
enabled, the walkthrough opens on a static result and waits for Play.

[The example list](src/lib/walkthrough/cases.ts) records the group, EFG node and
three check counts for nine passing reference tests. The Postmill example uses the
Gemini reconstruction from the report. The [miniature windows](src/lib/walkthrough/windows.ts)
replay selected actions with illustrative text and artwork. The overview uses the
report's Figure 1 thumbnails in `public/sites/`, named by website slug.

After building, run `npx playwright install chromium` once and then
`node scripts/check-walkthrough.mjs` to check two cycles, playback controls and reduced motion.

The title uses the report's Space Grotesk subset under the
[Open Font License](public/fonts/OFL-SpaceGrotesk.txt). The NJUNLP mark is a vector
redrawing of the [organization avatar](https://github.com/NJUNLP), and the
SenseTime logo uses the report's English artwork.

## GitHub Pages

In **Settings → Pages → Build and deployment**, set **Source** to **GitHub Actions**.
The [Pages workflow](.github/workflows/pages.yml) builds and deploys on pushes to
`main` and supports manual runs. The target URL is
[https://njunlp.github.io/webProgramBench-site/](https://njunlp.github.io/webProgramBench-site/).
Keep `site` and `base` in `astro.config.mjs` aligned with the organization and repository name.
