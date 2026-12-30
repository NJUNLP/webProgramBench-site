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
The heatmap keeps the report's full website order. In Websites, choose a domain
and select a column to compare the five models on the current metric. Open
**Full details** to see all metrics and sort by a column. On small screens,
selecting a website opens these details directly. The same dialog opens from
the heatmap. Closing it preserves the filters.

The expansion tracker counts released websites from the report. Update the target
and the number of additional websites under test development in
[ExpansionProgress](src/components/Websites.tsx). The tracker does not add
unreleased websites to any chart or score calculation.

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

Open [the local site](http://localhost:4321/).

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

## Introduction video

**Watch intro** scrolls to the player beside About. Selecting its preview opens the same
view. The FAQ scrolls independently while the video plays, and the player stays open
after playback ends. **Exit video** restores the preview and resets playback.

Replace `src/assets/intro.mp4` to update the video. Astro gives the published MP4
a content hash in its filename and updates the player URL at build time.
Refresh the preview and player poster with a frame
that works with a centered play button. The current title card
is at 00:16.67. To extract it with FFmpeg, run

```sh
ffmpeg -y -ss 16.666667 -i src/assets/intro.mp4 -frames:v 1 -vf scale=1440:810:flags=lanczos -c:v libwebp -quality 92 public/intro-poster.webp
```

## Hero animation

The browser draws the walkthrough on a canvas. Each cycle visits ten websites
in random order, returning to a fixed overview of the full benchmark between tests.
Choose a test below the animation to jump to a specific example. With reduced motion
enabled, the walkthrough opens on a static result and waits for Play.

[The example list](src/lib/walkthrough/cases.ts) features two reconstructions per
model. Each card shows the passed and total checks for one test, not a site average.
For the nine group-based examples, use the model's main evaluation and look up the
displayed group and EFG node in `score.json` under `per_node`. Postmill uses the
report's Gemini case study. These examples illustrate a range of outcomes and are
not a representative sample. The [miniature windows](src/lib/walkthrough/windows.ts)
illustrate the recorded actions and outcomes with simplified text and artwork. The overview uses the
report's Figure 1 thumbnails in `public/sites/`, named by website slug.

After building, run `npx playwright install chromium` once and then
`node scripts/check-walkthrough.mjs` to check two cycles, playback controls and reduced motion.

The title uses the report's Space Grotesk subset under the
[Open Font License](public/fonts/OFL-SpaceGrotesk.txt). The NJUNLP mark is a vector
redrawing of the [organization avatar](https://github.com/NJUNLP), and the
SenseTime logo uses the report's English artwork.

## Static hosting

Run `npm ci` and `npm run build` on the build machine. To include a canonical URL,
set `SITE_URL` to the public origin when building, for example
`SITE_URL=https://bench.example.org npm run build`.

Serve the contents of `dist/` at the domain root with a static web server such as
Nginx or Caddy. Keep the directory structure intact and enable HTTP range requests
for video seeking. The server needs no Node.js process, API or database.
