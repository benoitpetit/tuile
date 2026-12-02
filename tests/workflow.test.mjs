import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

test('GitHub Pages workflow pins Node 24-compatible action releases', async () => {
  const workflow = await readFile(new URL('../.github/workflows/deploy.yml', import.meta.url), 'utf8');
  for (const [action, sha, version] of [
    ['actions/checkout', '3d3c42e5aac5ba805825da76410c181273ba90b1', 'v7.0.1'],
    ['actions/configure-pages', '45bfe0192ca1faeb007ade9deae92b16b8254a0d', 'v6.0.0'],
    ['actions/upload-pages-artifact', 'fc324d3547104276b827a68afc52ff2a11cc49c9', 'v5.0.0'],
    ['actions/deploy-pages', '368f82528645a54fb793d4d04e342629a3f51346', 'v5.0.1']
  ]) {
    assert.match(workflow, new RegExp(`uses: ${action}@${sha} # ${version}`));
  }
});
