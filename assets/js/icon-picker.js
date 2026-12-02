/** Sélecteur d'icônes visuel partagé par les pages live (mêmes classes que le configurateur). */
import { ICONS } from './tile-engine.js';
import { BRAND_ICONS } from './brand-icons.js';

export const brandAccent = (key) => BRAND_ICONS[key]?.hex || '';

const PAGE_SIZE = 32;
const escAttr = (value) => String(value).replace(/"/g, '&quot;').replace(/'/g, '&#39;');

const genericItems = Object.entries(ICONS).map(([key, path]) => ({ key, path, title: key === 'none' ? 'No icon' : key }));
const brandItems = Object.entries(BRAND_ICONS).map(([key, icon]) => ({
  key, path: `<path d="${icon.path}"/>`, title: icon.title
}));

function buttonHTML(item, brand, selected) {
  const attrs = brand
    ? 'fill="currentColor"'
    : 'fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"';
  const svg = item.path
    ? `<svg viewBox="0 0 24 24" ${attrs}>${item.path}</svg>`
    : '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M5 5h14v14H5z"/></svg>';
  return `<button type="button" class="icon-choice" data-icon="${item.key}" aria-pressed="${selected}" title="${escAttr(item.title)}" aria-label="Icon ${escAttr(item.title)}">${svg}</button>`;
}

export function createIconPicker({ generic, brand, pager, label, search, input, initial = '', onSelect }) {
  if (!generic || !brand || !input) return { setSelected() {}, render() {} };
  let page = 1;
  let selected = initial || '';

  function render() {
    const query = (search?.value || '').trim().toLowerCase();
    const match = (item) => !query || (item.key + ' ' + item.title).toLowerCase().includes(query);
    generic.innerHTML = genericItems.filter(match)
      .map((item) => buttonHTML(item, false, item.key === selected)).join('')
      || '<div class="icon-group-label">No icons found</div>';

    const list = brandItems.filter(match);
    const pages = Math.max(1, Math.ceil(list.length / PAGE_SIZE));
    if (page > pages) page = pages;
    brand.innerHTML = list.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)
      .map((item) => buttonHTML(item, true, item.key === selected)).join('');
    if (label) label.hidden = list.length === 0;

    if (!pager) return;
    if (pages <= 1) { pager.innerHTML = ''; return; }
    const start = Math.max(1, Math.min(page - 2, pages - 4));
    const end = Math.min(pages, start + 4);
    let html = `<button type="button" data-page="prev" aria-label="Previous page"${page === 1 ? ' disabled' : ''}>Prev</button>`;
    for (let n = start; n <= end; n++) {
      html += `<button type="button" data-page="${n}"${n === page ? ' aria-current="page"' : ''}>${n}</button>`;
    }
    html += `<span class="page-info">${page} / ${pages}</span>`;
    html += `<button type="button" data-page="next" aria-label="Next page"${page === pages ? ' disabled' : ''}>Next</button>`;
    pager.innerHTML = html;
    pager.querySelectorAll('button[data-page]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const value = btn.dataset.page;
        page = value === 'prev' ? Math.max(1, page - 1)
          : value === 'next' ? Math.min(pages, page + 1) : Number(value);
        render();
      });
    });
  }

  function select(key) {
    selected = key === selected ? '' : key;
    input.value = selected;
    document.querySelectorAll('.icon-choice').forEach((btn) => {
      btn.setAttribute('aria-pressed', String(btn.dataset.icon === selected));
    });
    if (onSelect) onSelect(selected, !!BRAND_ICONS[selected]);
  }

  for (const grid of [generic, brand]) {
    grid.addEventListener('click', (event) => {
      const btn = event.target.closest('.icon-choice');
      if (btn) select(btn.dataset.icon);
    });
  }
  search?.addEventListener('input', () => { page = 1; render(); });

  render();
  return {
    render,
    setSelected(key) { selected = key || ''; input.value = selected; render(); }
  };
}
