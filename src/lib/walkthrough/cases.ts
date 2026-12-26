import { models, postmillCase, sites } from '../../data/analysis.json';

// Main evaluation runs. After the model, Dashboard group and EFG node,
// each pair is [passed, total] from score.json for UI, network and database.
const evaluations = [
  ['immich', 'Favorite a photo', 'deepseek-v4.1-flash', 1, 72, [4, 5], [23, 23], [6, 6]],
  ['bagisto', 'Apply a coupon', 'gpt-6.1-sol', 5, 43, [11, 14], [11, 18], [0, 16]],
  ['baserow', 'Delete a row', 'gemini-4-neon', 7, 50, [3, 7], [0, 7], [1, 18]],
  ['ckan', 'Follow a group', 'claude-opus-5', 4, 51, [5, 5], [13, 13], [6, 6]],
  ['freescout', 'Send a message', 'gpt-6.1-sol', 2, 3, [9, 9], [12, 12], [21, 21]],
  ['ghostfolio', 'Add to watchlist', 'deepseek-v4.1-flash', 9, 5, [15, 19], [0, 10], [0, 10]],
  ['invoiceshelf', 'Clone an invoice', 'gpt-6.3-astra', 1, 6, [7, 8], [25, 28], [53, 53]],
  ['redmine', 'Watch an issue', 'gpt-6.3-astra', 1, 39, [4, 4], [7, 14], [5, 5]],
  ['vikunja', 'Add a task', 'claude-opus-5', 1, 8, [7, 7], [42, 56], [20, 21]],
] as const;
const comment = postmillCase.chain.find((node) => node.id === 'E000020')!;

export const cases = [
  ...evaluations.map(([slug, action, model, group, node, ...layers]) => ({
    slug,
    action,
    source: models.find((item) => item.id === model)!.label,
    id: 'G' + group + ' · E' + String(node).padStart(6, '0'),
    scores: layers.map(([passed, total]) => ({ passed, total })),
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
