import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { svgToPng } from '../worker/src/raster.js';
import worker from '../worker/src/index.js';
import { parseBadgePath } from '../worker/src/live-badge.js';

const SVG = '<svg xmlns="http://www.w3.org/2000/svg" width="120" height="40"><rect width="120" height="40" fill="#22c55e"/></svg>';
const PNG_SIGNATURE = [137, 80, 78, 71, 13, 10, 26, 10];

function pngHeader(png) {
  assert.ok(png instanceof Uint8Array, 'png is a Uint8Array');
  assert.deepEqual(Array.from(png.subarray(0, 8)), PNG_SIGNATURE, 'PNG signature');
  assert.equal(String.fromCharCode(...png.subarray(12, 16)), 'IHDR', 'IHDR chunk');
  const view = new DataView(png.buffer, png.byteOffset, png.byteLength);
  return { width: view.getUint32(16), height: view.getUint32(20) };
}

test('svgToPng returns a real PNG with the SVG dimensions', async () => {
  const png = await svgToPng(SVG);
  assert.deepEqual(pngHeader(png), { width: 120, height: 40 });
  assert.equal(String.fromCharCode(...png.subarray(png.byteLength - 8, png.byteLength - 4)), 'IEND');
});

test('width option resizes the raster while keeping the aspect ratio', async () => {
  const png = await svgToPng(SVG, { width: 60 });
  assert.deepEqual(pngHeader(png), { width: 60, height: 20 });
});

test('the embedded font renders text without a system font', async () => {
  const textSvg = '<svg xmlns="http://www.w3.org/2000/svg" width="120" height="40">'
    + '<text x="6" y="26" font-family="sans-serif" font-size="20">BUILD</text></svg>';
  const withFont = await svgToPng(textSvg);
  const withoutFont = await svgToPng(textSvg, { fontBuffers: [] });
  assert.ok(withFont.byteLength > withoutFont.byteLength, 'text adds pixels only with a font');
});

test('invalid SVG is rejected with an explicit error', async () => {
  await assert.rejects(svgToPng('definitely not an svg'), /svg/i);
  await assert.rejects(svgToPng(''), /svg/i);
  await assert.rejects(svgToPng('<svg xmlns="http://www.w3.org/2000/svg"><rect'), /svg/i);
});

test('oversized SVG input is rejected before rendering', async () => {
  const huge = `<svg xmlns="http://www.w3.org/2000/svg" width="10" height="10"><desc>${'x'.repeat(1024 * 1024)}</desc></svg>`;
  await assert.rejects(svgToPng(huge), /(too large|limit|1 MB)/i);
});

test('remote images in the SVG are rejected', async () => {
  const remote = '<svg xmlns="http://www.w3.org/2000/svg" width="10" height="10"><image href="https://example.com/a.png"/></svg>';
  await assert.rejects(svgToPng(remote), /(remote|external|image)/i);
});

test('a .png badge path is parsed and served as real PNG bytes', async () => {
  assert.equal(parseBadgePath('/badge/build-passing-green.png').color, 'green');
  const previousCaches = globalThis.caches;
  globalThis.caches = { default: { async match() { return null; }, async put() {} } };
  try {
    const response = await worker.fetch(new Request('https://worker.test/badge/build-passing-green.png'), {});
    assert.equal(response.headers.get('content-type'), 'image/png');
    const png = new Uint8Array(await response.arrayBuffer());
    assert.deepEqual(Array.from(png.subarray(0, 8)), PNG_SIGNATURE);
  } finally {
    if (previousCaches === undefined) delete globalThis.caches;
    else globalThis.caches = previousCaches;
  }
});

test('format=png works on the static badge endpoint', async () => {
  const previousCaches = globalThis.caches;
  globalThis.caches = { default: { async match() { return null; }, async put() {} } };
  try {
    const response = await worker.fetch(new Request(
      'https://worker.test/badge?label=build&message=passing&color=green&format=png'
    ), {});
    assert.equal(response.headers.get('content-type'), 'image/png');
  } finally {
    if (previousCaches === undefined) delete globalThis.caches;
    else globalThis.caches = previousCaches;
  }
});

test('the renderer imports in a Workers-like context without fs access', () => {
  const rasterUrl = new URL('../worker/src/raster.js', import.meta.url).href;
  const loader = `
    export function resolve(specifier, context, nextResolve) {
      if (['fs', 'node:fs', 'fs/promises', 'node:fs/promises'].includes(specifier)) {
        throw new Error('fs is not available in Workers');
      }
      return nextResolve(specifier, context);
    }
  `;
  const script = `
    import { register } from 'node:module';
    register('data:text/javascript,${encodeURIComponent(loader).replace(/'/g, '%27')}', import.meta.url);
    const { svgToPng } = await import(${JSON.stringify(rasterUrl)});
    const png = await svgToPng(${JSON.stringify(SVG)});
    process.stdout.write(String.fromCharCode(...png.subarray(0, 4)));
  `;
  const result = spawnSync(process.execPath, ['--input-type=module', '-e', script], {
    cwd: fileURLToPath(new URL('..', import.meta.url)),
    encoding: 'utf8'
  });
  assert.equal(result.status, 0, `subprocess failed: ${result.stderr}`);
  assert.equal(result.stdout, '\x89PNG');
});
