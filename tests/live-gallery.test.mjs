import test from 'node:test';
import assert from 'node:assert/strict';
import { filterLiveEntries, mountLiveGallery } from '../assets/js/live-gallery.js';

const entries = [
  { label: 'Serif header', group: 'Headers', description: '960 × 200 tile', user: 'benoitpetit' },
  { label: 'flat badge', group: 'Badges', description: 'Animated badge', user: 'octocat' },
  { label: 'Production deployment', group: 'Delivery & health', description: 'Production environment' },
  { label: 'No description', group: 'Badges' }
];

const labels = (result) => result.map(({ label }) => label);

test('an empty filter and query keep every entry in order', () => {
  const result = filterLiveEntries(entries, 'All', '');
  assert.deepEqual(labels(result), labels(entries));
  assert.strictEqual(result[0], entries[0]);
  assert.deepEqual(labels(filterLiveEntries(entries, 'All', '   ')), labels(entries));
  assert.deepEqual(labels(filterLiveEntries(entries)), labels(entries));
});

test('the group filter still selects a single family', () => {
  assert.deepEqual(labels(filterLiveEntries(entries, 'Badges', '')), ['flat badge', 'No description']);
  assert.deepEqual(labels(filterLiveEntries(entries, 'Headers', '')), ['Serif header']);
});

test('the query matches label, group and description case-insensitively', () => {
  assert.deepEqual(labels(filterLiveEntries(entries, 'All', '  SERIF  ')), ['Serif header']);
  assert.deepEqual(labels(filterLiveEntries(entries, 'All', 'delivery')), ['Production deployment']);
  assert.deepEqual(labels(filterLiveEntries(entries, 'All', 'environment')), ['Production deployment']);
  assert.deepEqual(labels(filterLiveEntries(entries, 'All', 'ANIMATED')), ['flat badge']);
  assert.deepEqual(labels(filterLiveEntries(entries, 'All', 'no description')), ['No description']);
});

test('the query does not search unrelated fields and combines with the group filter', () => {
  assert.deepEqual(filterLiveEntries(entries, 'All', 'octocat'), []);
  assert.deepEqual(labels(filterLiveEntries(entries, 'Badges', 'flat')), ['flat badge']);
  assert.deepEqual(filterLiveEntries(entries, 'Headers', 'badge'), []);
});

/* DOM minimal : aucun jsdom, seulement ce que mountLiveGallery utilise. */
class El {
  constructor(tag = 'div') {
    this.tagName = tag.toUpperCase();
    this.children = [];
    this.parent = null;
    this.attributes = {};
    this.dataset = {};
    this.listeners = {};
    this.className = '';
    this.textContent = '';
    this.type = '';
    this.id = '';
    this.value = '';
    this.src = '';
    this.alt = '';
    this.loading = '';
  }
  append(...nodes) {
    for (const node of nodes) {
      node.parent = this;
      this.children.push(node);
    }
  }
  replaceChildren(...nodes) {
    this.children = [];
    this.append(...nodes);
  }
  before(node) {
    const index = this.parent.children.indexOf(this);
    this.parent.children.splice(index, 0, node);
    node.parent = this.parent;
  }
  setAttribute(name, value) {
    this.attributes[name] = String(value);
  }
  getAttribute(name) {
    return this.attributes[name];
  }
  addEventListener(type, listener) {
    (this.listeners[type] ||= []).push(listener);
  }
  dispatch(type) {
    for (const listener of this.listeners[type] || []) listener();
  }
  querySelectorAll(selector) {
    const found = [];
    const walk = (node) => {
      for (const child of node.children) {
        if (selector === 'img' && child.tagName === 'IMG') found.push(child);
        walk(child);
      }
    };
    walk(this);
    return found;
  }
}

function setupDom(t) {
  const tools = new El('div');
  tools.className = 'gallery-tools';
  const filters = new El('div');
  filters.id = 'demo-filters';
  const gallery = new El('div');
  gallery.id = 'demo-gallery';
  const dark = new El('button');
  dark.dataset.previewTarget = 'demo';
  dark.dataset.previewTheme = 'dark';
  dark.setAttribute('aria-pressed', 'true');
  const light = new El('button');
  light.dataset.previewTarget = 'demo';
  light.dataset.previewTheme = 'light';
  light.setAttribute('aria-pressed', 'false');
  tools.append(filters, dark, light);

  const document = {
    byId: { [filters.id]: filters, [gallery.id]: gallery },
    roots: [tools],
    createElement(tag) { return new El(tag); },
    getElementById(id) {
      if (this.byId[id]) return this.byId[id];
      let found = null;
      const walk = (node) => {
        for (const child of node.children) {
          if (child.id === id) found = child;
          walk(child);
        }
      };
      for (const root of this.roots) walk(root);
      return found;
    },
    querySelectorAll(selector) {
      const match = selector.match(/^\[data-preview-target="(.+)"\]$/);
      const found = [];
      const walk = (node) => {
        for (const child of node.children) {
          if (match && child.dataset.previewTarget === match[1]) found.push(child);
          walk(child);
        }
      };
      for (const root of this.roots) walk(root);
      return found;
    }
  };
  globalThis.document = document;
  globalThis.Image = class extends El { constructor() { super('img'); } };
  globalThis.location = { href: 'https://example.test/' };
  t.after(() => {
    delete globalThis.document;
    delete globalThis.Image;
    delete globalThis.location;
  });
  return { filters, gallery, dark, light, tools };
}

function cardTitles(gallery) {
  return gallery.children.map((card) => card.children[1].children[0].textContent);
}

test('mountLiveGallery adds an accessible search field before the group filters', (t) => {
  const { tools, filters, gallery } = setupDom(t);
  mountLiveGallery({ id: 'demo', entries, base: 'https://svg.test/demo', page: 'demo.html' });

  const search = globalThis.document.getElementById('demo-search');
  assert.ok(search, 'search input created without changing the HTML pages');
  assert.equal(search.tagName, 'INPUT');
  assert.equal(search.type, 'search');
  const label = search.parent.children.find((child) => child.tagName === 'LABEL');
  assert.ok(label, 'search input has a real label');
  assert.equal(label.getAttribute('for'), 'demo-search');
  assert.match(label.textContent, /search/i);
  assert.match(search.getAttribute('aria-label') || '', /search/i);
  assert.equal(search.getAttribute('aria-controls'), 'demo-gallery');
  assert.ok(tools.children.indexOf(search.parent) < tools.children.indexOf(filters), 'search before filters');
  assert.deepEqual(cardTitles(gallery), labels(entries));
});

test('search, group filters and previews compose; theme survives filtering', (t) => {
  const { gallery, filters, light } = setupDom(t);
  mountLiveGallery({ id: 'demo', entries, base: 'https://svg.test/demo', page: 'demo.html' });
  const search = globalThis.document.getElementById('demo-search');

  search.value = 'SERIF';
  search.dispatch('input');
  assert.deepEqual(cardTitles(gallery), ['Serif header']);

  const badges = filters.children[2];
  assert.equal(badges.textContent, 'Badges');
  badges.dispatch('click');
  assert.deepEqual(cardTitles(gallery), [], 'group filter applies on top of the query');
  assert.equal(badges.getAttribute('aria-pressed'), 'true');

  search.value = 'flat';
  search.dispatch('input');
  assert.deepEqual(cardTitles(gallery), ['flat badge']);
  filters.children[0].dispatch('click');
  assert.deepEqual(cardTitles(gallery), ['flat badge'], 'All resets the group, not the query');

  search.value = '';
  search.dispatch('input');
  assert.equal(gallery.children.length, entries.length);

  light.dispatch('click');
  assert.equal(light.getAttribute('aria-pressed'), 'true');
  for (const card of gallery.children) {
    const image = card.children[0].children[0];
    assert.match(image.src, /theme=light/);
    assert.equal(card.children[0].dataset.galleryTheme, 'light');
  }

  search.value = 'production';
  search.dispatch('input');
  assert.deepEqual(cardTitles(gallery), ['Production deployment']);
  assert.match(gallery.children[0].children[0].children[0].src, /theme=light/, 'theme kept while searching');
});
