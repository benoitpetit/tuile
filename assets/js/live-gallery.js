import { retryAll } from './resilient-image.js';

/** Filtre une galerie live par famille, puis par texte libre (label, groupe, description). */
export function filterLiveEntries(entries, group = 'All', query = '') {
  const needle = String(query ?? '').trim().toLowerCase();
  return entries.filter((entry) => {
    if (group !== 'All' && entry.group !== group) return false;
    if (!needle) return true;
    return [entry.label, entry.group, entry.description]
      .some((value) => typeof value === 'string' && value.toLowerCase().includes(needle));
  });
}

export function mountLiveGallery({ id, entries, base, page, wide = false }) {
  const gallery = document.getElementById(`${id}-gallery`);
  const filters = document.getElementById(`${id}-filters`);
  if (!gallery || !filters) return;
  const themes = [...document.querySelectorAll(`[data-preview-target="${id}"]`)];
  let filter = 'All';
  let theme = 'dark';
  let query = '';

  const searchId = `${id}-search`;
  const searchLabel = `Search ${id} examples`;
  let search = document.getElementById(searchId);
  if (!search) {
    const searchBox = document.createElement('div');
    searchBox.className = 'search';
    const label = document.createElement('label');
    label.className = 'live-search-label';
    label.setAttribute('for', searchId);
    label.textContent = searchLabel;
    search = document.createElement('input');
    search.type = 'search';
    search.id = searchId;
    search.placeholder = searchLabel;
    search.setAttribute('aria-label', searchLabel);
    search.setAttribute('aria-controls', `${id}-gallery`);
    searchBox.append(label, search);
    filters.before(searchBox);
  }
  query = search.value || '';
  search.addEventListener('input', () => {
    query = search.value || '';
    render();
  });

  for (const name of ['All', ...new Set(entries.map(({ group }) => group))]) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'filter';
    button.textContent = name;
    button.setAttribute('aria-pressed', String(name === filter));
    button.addEventListener('click', () => {
      filter = name;
      for (const option of filters.children) option.setAttribute('aria-pressed', String(option === button));
      render();
    });
    filters.append(button);
  }

  for (const button of themes) {
    button.addEventListener('click', () => {
      theme = button.dataset.previewTheme;
      for (const option of themes) option.setAttribute('aria-pressed', String(option === button));
      render();
    });
  }

  function render() {
    const cards = filterLiveEntries(entries, filter, query).map((entry) => {
      const { label, group, description, previewDark, previewLight, ...values } = entry;
      const params = new URLSearchParams({ ...values, theme });
      const card = document.createElement('a');
      card.className = wide ? 'card' : 'badge-card';
      card.href = `${page}?${params}`;
      const preview = document.createElement('div');
      preview.className = wide ? 'card-preview' : 'preview';
      preview.dataset.galleryTheme = theme;
      const image = new Image();
      image.loading = 'lazy';
      image.alt = `${label} preview`;
      image.src = (theme === 'light' ? previewLight : previewDark) || `${base}?${params}`;
      preview.append(image);
      const body = document.createElement('div');
      body.className = wide ? 'card-body' : 'meta';
      const title = document.createElement('h3');
      title.textContent = label;
      const category = document.createElement('span');
      category.className = wide ? 'tag' : 'cat';
      category.textContent = description || group;
      body.append(title, category);
      card.append(preview, body);
      return card;
    });
    gallery.replaceChildren(...cards);
    retryAll(gallery);
  }
  render();
}
