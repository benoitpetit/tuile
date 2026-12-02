import { renderFromSearchParams } from './handler.js';

const IMAGE_HEADERS = {
  'Content-Type': 'image/svg+xml; charset=utf-8',
  'Cache-Control': 'public, max-age=31536000, immutable',
  'Access-Control-Allow-Origin': '*'
};

export default {
  fetch(request) {
    const url = new URL(request.url);
    if (request.method !== 'GET' && request.method !== 'HEAD') {
      return new Response('Method not allowed', { status: 405 });
    }
    if (url.pathname !== '/' && url.pathname !== '/svg') {
      return new Response('Not found', { status: 404 });
    }

    const rendered = renderFromSearchParams(url.searchParams);
    if (!rendered) {
      return new Response('Invalid or missing configuration', {
        status: 400,
        headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' }
      });
    }

    return new Response(request.method === 'HEAD' ? null : rendered.svg, {
      status: 200,
      headers: IMAGE_HEADERS
    });
  }
};
