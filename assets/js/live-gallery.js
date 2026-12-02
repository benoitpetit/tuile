import { retryAll } from './resilient-image.js';

export function mountLiveGallery({ id, entries, base, page, wide = false }) {
  const gallery = document.getElementById(`${id}-gallery`);
  const filters = document.getElementById(`${id}-filters`);
  if (!gallery || !filters) return;
  const themes = [...document.querySelectorAll(`[data-preview-target="${id}"]`)];
  let filter = 'All';
  let theme = 'dark';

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
    const cards = entries.filter(({ group }) => filter === 'All' || group === filter).map((entry) => {
      const { label, group, description, ...values } = entry;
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
      image.src = `${base}?${params}`;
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
