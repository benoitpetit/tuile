import test from 'node:test';
import assert from 'node:assert/strict';

async function getLayout(width, height, badgeCount) {
  const { getComposerBadgeWallLayout } = await import('../assets/js/composer-wall.js').catch(() => ({}));
  assert.equal(typeof getComposerBadgeWallLayout, 'function', 'Composer wall sizing helper is exported');
  return getComposerBadgeWallLayout(width, height, badgeCount);
}

test('mobile welcome wall bounds the duplicated-strip budget to 176 images', async () => {
  const layout = await getLayout(554, 696, 310);

  assert.deepEqual(layout, { rows: 11, badgesPerTrack: 8 });
  assert.equal(layout.rows * layout.badgesPerTrack * 2, 176);
});

test('desktop welcome wall scales row and badge counts to the available viewport', async () => {
  const layout = await getLayout(1280, 838, 310);

  assert.deepEqual(layout, { rows: 13, badgesPerTrack: 10 });
  assert.equal(layout.rows * layout.badgesPerTrack * 2, 260);
});

test('wall rows do not duplicate more badges than the catalog contains', async () => {
  const layout = await getLayout(320, 600, 4);

  assert.deepEqual(layout, { rows: 10, badgesPerTrack: 4 });
});
