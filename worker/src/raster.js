import { Resvg } from '@cf-wasm/resvg';
import { BADGE_FONT } from './font-data.js';

const MAX_INPUT_BYTES = 1024 * 1024;
const PNG_SIGNATURE = [137, 80, 78, 71, 13, 10, 26, 10];
const encoder = new TextEncoder();

const SVG_ROOT = /^\uFEFF?\s*(?:<\?xml\b[^?]*\?>\s*)?(?:<!--[\s\S]*?-->\s*)*(?:<!DOCTYPE[^>]*>\s*)?<svg(?=[\s/>])/i;
const REMOTE_REFERENCE = /(?:\b(?:href|xlink:href)\s*=\s*["']\s*|\burl\(\s*["']?\s*)(?:https?:)?\/\//i;

function inputSize(svg) {
  if (typeof svg === 'string') return encoder.encode(svg).byteLength;
  if (svg instanceof Uint8Array) return svg.byteLength;
  if (svg instanceof ArrayBuffer) return svg.byteLength;
  throw new TypeError('SVG input must be a string or a byte array');
}

function validateSvg(svg) {
  if (typeof svg !== 'string' && !(svg instanceof Uint8Array) && !(svg instanceof ArrayBuffer)) {
    throw new TypeError('SVG input must be a string or a byte array');
  }
  const size = inputSize(svg);
  if (size === 0) throw new TypeError('Invalid SVG: empty input');
  if (size > MAX_INPUT_BYTES) {
    throw new RangeError(`SVG input is too large: ${size} bytes (limit ${MAX_INPUT_BYTES} bytes)`);
  }
  const source = typeof svg === 'string' ? svg : new TextDecoder().decode(svg);
  if (!SVG_ROOT.test(source)) throw new TypeError('Invalid SVG: expected an <svg> root element');
  if (REMOTE_REFERENCE.test(source)) {
    throw new TypeError('Invalid SVG: remote images and external references are not allowed');
  }
  return source;
}

function renderOptions(options) {
  const { width, height, fontBuffers, ...rest } = options;
  const render = { ...rest };
  if (width !== undefined) render.fitTo = { mode: 'width', value: width };
  else if (height !== undefined) render.fitTo = { mode: 'height', value: height };
  if (fontBuffers !== undefined) {
    render.font = { ...render.font, fontBuffers, loadSystemFonts: false };
  }
  return render;
}

/**
 * Rasterize an SVG string to PNG inside a Cloudflare Worker or Node.js.
 *
 * `@cf-wasm/resvg` selects the right backend through conditional exports:
 * Workers get a statically imported, precompiled Wasm module, while Node uses
 * an inlined module. Neither path reads the filesystem or calls a remote service.
 *
 * @param {string | Uint8Array | ArrayBuffer} svg
 * @param {{ width?: number, height?: number, fontBuffers?: Uint8Array[] } & Record<string, unknown>} options
 * @returns {Promise<Uint8Array>} PNG bytes
 */
export async function svgToPng(svg, options = {}) {
  const source = validateSvg(svg);
  if (options === null || typeof options !== 'object') {
    throw new TypeError('svgToPng options must be an object');
  }

  let raster;
  let image;
  try {
    // Resvg ships no system font: embed one so <text> is actually rasterized.
    const withFont = options.fontBuffers === undefined
      ? { ...options, fontBuffers: [BADGE_FONT] }
      : options;
    raster = await Resvg.async(source, renderOptions(withFont));
    image = raster.render();
    const png = new Uint8Array(image.asPng());
    if (png.byteLength < 24 || PNG_SIGNATURE.some((byte, i) => png[i] !== byte)) {
      throw new Error('Renderer did not return a valid PNG');
    }
    return png;
  } catch (error) {
    throw new Error(`Failed to rasterize SVG: ${error instanceof Error ? error.message : String(error)}`, { cause: error });
  } finally {
    image?.free();
    raster?.free();
  }
}

export { MAX_INPUT_BYTES };
