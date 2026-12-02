import './site.js';
import { copy, PUBLIC_BASE } from './site.js';
import { CATEGORIES } from './presets.js';
import { BADGE_CATEGORIES } from './badges.js';
import { LIVE_STATUS_BY_LABEL } from './status-catalog.js';
import { configToHash, badgeConfigToHash } from './tile-engine.js';

const escapeHtml = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const categoryLabel = (target, category) => (
  target === 'badge' && category === 'Stats' ? 'Metric labels' :
    category === 'Status' ? 'Static status' : category
);

function markdownFor(item, folder) {
  const base = PUBLIC_BASE + folder + '/';
  const alt = escapeHtml(item.name);
  const direct = `![${alt}](${base}${item.dark})`;
  const picture = `<picture>\n  <source media="(prefers-color-scheme: light)" srcset="${base}${item.light}">\n  <img src="${base}${item.dark}" alt="${alt}">\n</picture>`;
  return `${direct}\n\n${picture}`;
}

function setup({ target, containerId, filtersId, searchId, categories, url, folder, card, searchable = false, paginationId = null, pageSize = 30 }) {
  const container = document.getElementById(containerId);
  const paginationEl = paginationId ? document.getElementById(paginationId) : null;
  const filtersEl = document.getElementById(filtersId);
  const searchEl = searchId ? document.getElementById(searchId) : null;
  const toggles = document.querySelectorAll(`[data-preview-target="${target}"]`);

  let items = [];
  let category = 'All';
  let query = '';
  let theme = 'dark';
  let page = 1;

  for (const cat of categories) {
    const btn = document.createElement('button');
    btn.className = 'filter';
    btn.textContent = categoryLabel(target, cat);
    btn.setAttribute('aria-pressed', String(cat === category));
    btn.addEventListener('click', () => {
      category = cat;
      page = 1;
      filtersEl.querySelectorAll('.filter').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      render();
    });
    filtersEl.appendChild(btn);
  }

  toggles.forEach((btn) => btn.addEventListener('click', () => {
    theme = btn.dataset.previewTheme;
    toggles.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
    render();
  }));

  if (searchEl) searchEl.addEventListener('input', () => {
    query = searchEl.value.trim().toLowerCase();
    page = 1;
    render();
  });

  function renderPagination(totalPages) {
    if (totalPages <= 1) { paginationEl.innerHTML = ''; return; }
    const start = Math.max(1, Math.min(page - 2, totalPages - 4));
    const end = Math.min(totalPages, start + 4);
    let html = `<button type="button" data-page="prev" aria-label="Previous page"${page === 1 ? ' disabled' : ''}>Prev</button>`;
    for (let n = start; n <= end; n++) {
      html += `<button type="button" data-page="${n}"${n === page ? ' aria-current="page"' : ''}>${n}</button>`;
    }
    html += `<span class="page-info">${page} / ${totalPages}</span>`;
    html += `<button type="button" data-page="next" aria-label="Next page"${page === totalPages ? ' disabled' : ''}>Next</button>`;
    paginationEl.innerHTML = html;
    paginationEl.querySelectorAll('button[data-page]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const value = btn.dataset.page;
        page = value === 'prev' ? Math.max(1, page - 1)
          : value === 'next' ? Math.min(totalPages, page + 1)
          : Number(value);
        render();
        const top = container.getBoundingClientRect().top + window.scrollY - 80;
        window.scrollTo({ top, behavior: 'smooth' });
      });
    });
  }

  function render() {
    const list = items.filter((item) => {
      const inCat = category === 'All' || item.category === category;
      const text = `${item.name} ${item.description || ''} ${item.id} ${(item.tags || []).join(' ')}`.toLowerCase();
      return inCat && (!searchable || text.includes(query));
    });

    if (!list.length) {
      container.innerHTML = '<div class="empty">No results for this search.</div>';
      if (paginationEl) paginationEl.innerHTML = '';
      return;
    }

    const totalPages = paginationEl ? Math.max(1, Math.ceil(list.length / pageSize)) : 1;
    if (page > totalPages) page = totalPages;
    const visible = paginationEl ? list.slice((page - 1) * pageSize, page * pageSize) : list;
    container.innerHTML = visible.map((item) => card(item, theme, PUBLIC_BASE + folder + '/')).join('');
    container.querySelectorAll('.link-row input').forEach((input) => { input.scrollLeft = input.scrollWidth; });
    if (paginationEl) renderPagination(totalPages);

    container.querySelectorAll('[data-copy-md]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const item = items.find((x) => x.id === btn.dataset.copyMd);
        copy(markdownFor(item, folder), 'Markdown copied!');
      });
    });
    container.querySelectorAll('[data-copy-url]').forEach((btn) => {
      btn.addEventListener('click', () => copy(btn.previousElementSibling.value, 'Public link copied!'));
    });

    container.querySelectorAll('[data-config-url]').forEach((cardEl) => {
      const open = () => { window.location.href = cardEl.dataset.configUrl; };
      cardEl.addEventListener('click', (event) => {
        if (event.target.closest('button, input, a')) return;
        open();
      });
      cardEl.addEventListener('keydown', (event) => {
      if (event.target === cardEl && (event.key === 'Enter' || event.key === ' ')) {
          event.preventDefault();
          open();
        }
      });
    });
  }

  fetch(url).then((r) => { if (!r.ok) throw new Error(); return r.json(); })
    .then((data) => { items = data; render(); })
    .catch(() => { container.innerHTML = '<div class="empty">Unable to load the catalog. Serve the site over HTTP (<code>npm run dev</code>).</div>'; });
}

setup({
  target: 'badge',
  containerId: 'badge-gallery',
  filtersId: 'badge-filters',
  searchId: 'badge-search',
  categories: BADGE_CATEGORIES,
  url: 'badges/manifest.json',
  folder: 'badges',
  searchable: true,
  paginationId: 'badge-pagination',
  pageSize: 30,
  card: (item, theme, base) => {
    const src = theme === 'light' ? item.light : item.dark;
    const publicUrl = base + item.dark;
    const liveType = LIVE_STATUS_BY_LABEL.get(item.name);
    return `<article class="badge-card" role="link" tabindex="0" aria-label="Customize ${escapeHtml(item.name)}" data-config-url="configurator.html?mode=badge#c=${badgeConfigToHash(item.config)}">
      <div class="preview" data-gallery-theme="${theme}"><img src="badges/${src}" alt="${escapeHtml(item.name)}" loading="lazy"></div>
      <div class="meta"><h3>${escapeHtml(item.name)}</h3><span class="cat">${escapeHtml(categoryLabel('badge', item.category))}</span></div>
      <div class="link-row">
        <input readonly value="${escapeHtml(publicUrl)}" aria-label="Public link for ${escapeHtml(item.name)}">
        <button type="button" data-copy-url>Copy</button>
      </div>
      <div class="card-actions">
        <button class="btn btn-ghost" data-copy-md="${item.id}">Copy Markdown</button>
        ${liveType ? `<a class="btn btn-ghost" href="status.html?type=${liveType}">Live version</a>` : ''}
      </div>
    </article>`;
  }
});

// Le bandeau d'accueil mène directement au configurateur, avec la vignette chargée.
fetch('badges/manifest.json')
  .then((r) => r.json())
  .then((items) => {
    document.querySelectorAll('.badge-showcase img[data-badge]').forEach((img) => {
      const item = items.find((x) => x.id === img.dataset.badge);
      if (!item) return;
      const href = `configurator.html?mode=badge#c=${badgeConfigToHash(item.config)}`;
      img.setAttribute('role', 'link');
      img.setAttribute('tabindex', '0');
      img.setAttribute('aria-label', `Customize ${item.name}`);
      const open = () => { window.location.href = href; };
      img.addEventListener('click', open);
      img.addEventListener('keydown', (event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          open();
        }
      });
    });
  })
  .catch(() => {});

setup({
  target: 'tile',
  containerId: 'tile-gallery',
  filtersId: 'tile-filters',
  searchId: 'tile-search',
  searchable: true,
  categories: CATEGORIES,
  url: 'tiles/manifest.json',
  folder: 'tiles',
  paginationId: 'tile-pagination',
  pageSize: 12,
  card: (item, theme, base) => {
    const src = theme === 'light' ? item.light : item.dark;
    const publicUrl = base + item.dark;
    const liveType = LIVE_STATUS_BY_LABEL.get(item.name);
    return `<article class="card" role="link" tabindex="0" aria-label="Customize ${escapeHtml(item.name)}" data-config-url="configurator.html#c=${configToHash(item.config)}">
      <div class="card-preview" data-gallery-theme="${theme}"><img src="tiles/${src}" alt="${escapeHtml(item.name)} preview" loading="lazy"></div>
      <div class="card-body">
        <div class="card-top"><h3>${escapeHtml(item.name)}</h3><span class="tag">${escapeHtml(categoryLabel('tile', item.category))}</span></div>
        <p>${escapeHtml(item.description)}</p>
        <div class="link-row">
          <input readonly value="${escapeHtml(publicUrl)}" aria-label="Public link for ${escapeHtml(item.name)}">
          <button type="button" data-copy-url>Copy</button>
        </div>
        <div class="card-actions">
          <button class="btn btn-ghost" data-copy-md="${item.id}">Copy Markdown</button>
          ${liveType ? `<a class="btn btn-ghost" href="status.html?type=${liveType}">Live badge</a>` : ''}
        </div>
      </div>
    </article>`;
  }
});
