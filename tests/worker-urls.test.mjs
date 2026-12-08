import test from 'node:test';
import assert from 'node:assert/strict';
import {
  FALLBACK_BADGE_PATH, LOCAL_WORKER_BASE, PROD_PAGES_BASE, PROD_WORKER_BASE,
  isLocalHost, localWorkerBlocked, localWorkerMode, publicBase, workerBase, fallbackBadgeUrl
} from '../assets/js/worker-urls.js';

function withLocation(value, fn) {
  const original = globalThis.location;
  Object.defineProperty(globalThis, 'location', { configurable: true, value });
  try {
    return fn();
  } finally {
    if (original) Object.defineProperty(globalThis, 'location', { configurable: true, value: original });
    else delete globalThis.location;
  }
}

test('worker URLs use the production service by default', () => {
  assert.equal(localWorkerMode(), false);
  assert.equal(workerBase('/svg'), `${PROD_WORKER_BASE}/svg`);
  assert.equal(workerBase('/status'), `${PROD_WORKER_BASE}/status`);
  assert.equal(workerBase(''), `${PROD_WORKER_BASE}/`);
  assert.equal(publicBase(), 'https://benoitpetit.github.io/tuile/');
});

test('?local=1 switches the Worker and the public base to localhost', () => {
  withLocation({ search: '?local=1', origin: 'http://localhost:4173', hostname: 'localhost' }, () => {
    assert.equal(localWorkerMode(), true);
    assert.equal(isLocalHost(), true);
    assert.equal(localWorkerBlocked(), false);
    assert.equal(workerBase('/svg'), `${LOCAL_WORKER_BASE}/svg`);
    assert.equal(publicBase(), 'http://localhost:4173/');
  });
});

test('?local=1 on a LAN dev origin keeps the fallback on the same origin', () => {
  withLocation(
    { search: '?local=1', origin: 'http://192.168.1.198:4173', hostname: '192.168.1.198' },
    () => {
      assert.equal(localWorkerBlocked(), true);
      assert.equal(publicBase(), 'http://192.168.1.198:4173/');
      assert.equal(
        fallbackBadgeUrl(publicBase()),
        'http://192.168.1.198:4173/assets/fallback/local-mode-fallback.svg'
      );
    }
  );
});

test('?local=1 on a non-local host is blocked and falls back to production', () => {
  withLocation(
    { search: '?local=1', origin: 'https://benoitpetit.github.io/tuile', hostname: 'benoitpetit.github.io' },
    () => {
      assert.equal(localWorkerMode(), true);
      assert.equal(isLocalHost(), false);
      assert.equal(localWorkerBlocked(), true);
      // Les pages dynamiques retombent sur le Worker de production.
      assert.equal(workerBase('/svg'), `${PROD_WORKER_BASE}/svg`);
      assert.equal(publicBase(), PROD_PAGES_BASE);
      // Le configurateur peut utiliser le badge de secours à la place du lien local.
      assert.equal(
        fallbackBadgeUrl(publicBase()),
        `${PROD_PAGES_BASE}${FALLBACK_BADGE_PATH}`
      );
    }
  );
});