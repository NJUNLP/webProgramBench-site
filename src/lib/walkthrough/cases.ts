import { postmillCase, sites } from '../../data/analysis.json';

// Golden evaluations. Each tuple holds the Dashboard group, EFG node and
// passing UI, network and database check counts from score.json, in order.
const golden = [
  ['immich', 'Favorite a photo', 1, 72, 5, 23, 6],
  ['bagisto', 'Apply a coupon', 5, 43, 14, 18, 16],
  ['baserow', 'Delete a row', 7, 50, 7, 7, 18],
  ['ckan', 'Unfollow a dataset', 2, 57, 9, 12, 6],
  ['freescout', 'Send a message', 1, 9, 12, 20, 19],
  ['ghostfolio', 'Add to watchlist', 2, 6, 9, 11, 3],
  ['invoiceshelf', 'Clone an invoice', 1, 6, 8, 28, 53],
  ['redmine', 'Watch an issue', 1, 39, 4, 14, 5],
  ['vikunja', 'Add a task', 1, 8, 7, 56, 21],
] as const;
const comment = postmillCase.chain.find((node) => node.id === 'E000020')!;

export const cases = [
  ...golden.map(([slug, action, group, node, ui, network, database]) => ({
    slug,
    action,
    source: 'Reference',
    id: 'G' + group + ' · E' + String(node).padStart(6, '0'),
    scores: [ui, network, database].map((total) => ({ passed: total, total })),
  })),
  {
    slug: 'postmill' as const,
    action: 'Add a comment',
    source: postmillCase.model,
    id: comment.id,
    scores: [comment.ui, comment.service, comment.persistence].map(({ passed, total }) => ({
      passed,
      total,
    })),
  },
].map((example) => {
  const focus = sites.findIndex((site) => site.slug === example.slug);
  return { ...example, focus, name: sites[focus].display };
});
export type Example = (typeof cases)[number];
