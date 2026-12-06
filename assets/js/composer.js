import './site.js';
import { copy, toast } from './site.js';
import { STATUS_CATALOG } from './status-catalog.js';
import {
  createRepositoryRequestGuard,
  fetchGitHubRepository,
  parseGitRepositoryUrl,
  parseGitHubRepositoryUrl,
  recommendRepositoryBadges
} from './composer-github.js';
import { badgeImageUrls, buildComposerSnippet, normalizeComposerLink } from './composer-snippets.js';
import { createComposerEditorUrl, readComposerMessage } from './composer-bridge.js';
import { removeComposerBadge, updateComposerBadge } from './composer-state.js';
import { getComposerBadgeWallLayout } from './composer-wall.js';

const $ = (id) => document.getElementById(id);
const repoImportForm = $('repo-import-form');
const repoUrl = $('repo-url');
const repoStatus = $('repo-status');
const suggestions = $('suggestions');
const composerWelcome = $('composer-welcome');
const badgeWall = $('composer-badge-wall');
const composerLayout = $('composer-layout');
const composerImportPanel = $('composer-import-panel');
const composerImportSlot = $('composer-import-slot');
const composerStartLink = $('composer-start-link');
const catalogSearch = $('catalog-search');
const catalogCategory = $('catalog-category');
const catalogGrid = $('catalog-grid');
const catalogCount = $('catalog-count');
const liveType = $('live-type');
const addLiveBadge = $('add-live-badge');
const selectionEmpty = $('selection-empty');
const selectedList = $('selected-list');
const selectionCount = $('selection-count');
const selectionDisclosure = $('composer-selection');
const alignment = $('alignment');
const layout = $('layout');
const composerPreview = $('composer-preview');
const composerSnippet = $('composer-snippet');
const copySnippet = $('copy-snippet');
const editorDialog = $('editor-dialog');
const editorDialogTitle = $('editor-dialog-title');
const editorFrame = $('editor-frame');

let mobileRepositoryFocusAllowed = false;
function preventMobileRepositoryAutofocus() {
  if (window.matchMedia('(max-width: 900px)').matches && !mobileRepositoryFocusAllowed) repoUrl.blur();
  mobileRepositoryFocusAllowed = false;
}

document.addEventListener('pointerdown', (event) => {
  if (event.target instanceof Element
    && (event.target === repoUrl || event.target.closest('label[for="repo-url"]'))) {
    mobileRepositoryFocusAllowed = true;
  }
}, true);
document.addEventListener('keydown', (event) => {
  if (event.key === 'Tab') mobileRepositoryFocusAllowed = true;
}, true);
repoUrl.addEventListener('focus', preventMobileRepositoryAutofocus);
if (window.matchMedia('(max-width: 900px)').matches && document.activeElement === repoUrl) repoUrl.blur();
if (selectionDisclosure && !window.matchMedia('(max-width: 900px)').matches) {
  selectionDisclosure.open = true;
}

const GITHUB_REPOSITORY_STATUSES = STATUS_CATALOG.filter(({ type, source }) =>
  type !== 'service' && (source.includes('GitHub') || source.startsWith('Codecov'))
);

let badgeManifest = [];
let selectedBadges = [];
let repository = null;
let recommendations = [];
let activeEdit = null;
let focusEditKey = null;
const importGuard = createRepositoryRequestGuard();
let renderedTheme = null;
let renderedWallRows = 0;
let renderedWallBadges = 0;
let renderedWallTheme = null;

const pageTheme = () => document.documentElement.dataset.theme === 'light' ? 'light' : 'dark';

function badgeDescriptor(entry, href = '') {
  return {
    key: `catalog:${entry.id}`,
    kind: 'catalog',
    name: entry.name,
    href,
    catalogId: entry.id,
    config: entry.config,
    darkFile: entry.dark,
    lightFile: entry.light
  };
}

function renderWelcomeBadgeWall() {
  if (!badgeManifest.length) {
    badgeWall.replaceChildren();
    return;
  }

  const { rows: trackCount, badgesPerTrack } = getComposerBadgeWallLayout(
    window.innerWidth,
    composerWelcome.clientHeight,
    badgeManifest.length
  );
  const theme = pageTheme();
  if (trackCount === renderedWallRows
    && badgesPerTrack === renderedWallBadges
    && theme === renderedWallTheme) return;

  badgeWall.replaceChildren();
  badgeWall.style.setProperty('--composer-badge-wall-rows', String(trackCount));
  const rowOffset = Math.max(4, Math.floor(badgesPerTrack / 2));
  for (let trackIndex = 0; trackIndex < trackCount; trackIndex += 1) {
    const track = document.createElement('div');
    track.className = 'composer-badge-wall-track';
    track.dataset.direction = trackIndex % 2 ? 'reverse' : 'forward';

    const entries = Array.from({ length: badgesPerTrack }, (_, index) =>
      badgeManifest[(index + trackIndex * rowOffset) % badgeManifest.length]
    );
    const strip = document.createElement('div');
    strip.className = 'composer-badge-wall-strip';
    for (const entry of entries) {
      const image = document.createElement('img');
      image.src = badgeImageUrls(badgeDescriptor(entry))[theme];
      image.alt = '';
      image.setAttribute('aria-hidden', 'true');
      image.decoding = 'async';
      image.draggable = false;
      strip.append(image);
    }
    track.append(strip, strip.cloneNode(true));
    badgeWall.append(track);
  }

  renderedWallRows = trackCount;
  renderedWallBadges = badgesPerTrack;
  renderedWallTheme = theme;
}

function sourceIdentity(item) {
  if (item?.catalogId) return `catalog:${item.catalogId}`;
  if (item?.kind === 'live-status' && item.statusParams) {
    const { type, user = '', repo = '', host = '' } = item.statusParams;
    return `status:${JSON.stringify([type, user, repo, host])}`;
  }
  return item?.key || '';
}

function isSelected(item) {
  const identity = sourceIdentity(item);
  return selectedBadges.some((selected) => sourceIdentity(selected) === identity);
}

function makeInstance(item) {
  return item.kind === 'live-status'
    ? { ...item, key: `${item.key}:${requestId()}` }
    : item;
}

function renderSelectionViews(focusTarget) {
  renderCatalog();
  renderSuggestions();
  renderSelection();
  if (!focusTarget) return null;
  const [root, dataKey, value] = focusTarget;
  const target = [...root.querySelectorAll(`[${dataKey}]`)]
    .find((element) => element.getAttribute(dataKey) === value);
  target?.focus();
  return target || null;
}

function addBadge(item) {
  if (!item || isSelected(item)) return false;
  selectedBadges = [...selectedBadges, makeInstance(item)];
  renderSelectionViews();
  return true;
}

function toggleBadge(item, focusTarget) {
  if (!item) return;
  const index = selectedBadges.findIndex((selected) => sourceIdentity(selected) === sourceIdentity(item));
  selectedBadges = index < 0
    ? [...selectedBadges, makeInstance(item)]
    : selectedBadges.filter((_, itemIndex) => itemIndex !== index);
  renderSelectionViews(focusTarget);
}

function renderLiveTypes() {
  liveType.replaceChildren(new Option('Choose a live badge type', ''));
  for (const entry of GITHUB_REPOSITORY_STATUSES) {
    liveType.append(new Option(entry.name, entry.type));
  }
}

function renderCatalog() {
  const query = catalogSearch.value.trim().toLowerCase();
  const category = catalogCategory.value;
  const visible = badgeManifest.filter((entry) => {
    const matchesCategory = !category || entry.category === category;
    const searchable = `${entry.name} ${entry.category} ${entry.description || ''}`.toLowerCase();
    return matchesCategory && (!query || searchable.includes(query));
  });

  catalogCount.textContent = `${visible.length} shown`;
  catalogGrid.replaceChildren();
  if (!visible.length) {
    const empty = document.createElement('p');
    empty.className = 'composer-empty composer-catalog-empty';
    empty.textContent = badgeManifest.length ? 'No catalog badges match this filter.' : 'Loading the badge catalog…';
    catalogGrid.append(empty);
    return;
  }

  for (const entry of visible) {
    const descriptor = badgeDescriptor(entry);
    const selected = isSelected(descriptor);
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'composer-catalog-card';
    button.dataset.catalogId = entry.id;
    button.setAttribute('aria-pressed', String(selected));
    button.setAttribute('aria-label', `${selected ? 'Remove' : 'Add'} ${entry.name}`);

    const image = document.createElement('img');
    image.src = badgeImageUrls(descriptor)[pageTheme()];
    image.alt = '';
    image.setAttribute('aria-hidden', 'true');
    const name = document.createElement('span');
    name.className = 'composer-catalog-name';
    name.textContent = entry.name;
    const categoryLabel = document.createElement('span');
    categoryLabel.className = 'composer-catalog-category';
    categoryLabel.textContent = entry.category;
    button.append(image, name, categoryLabel);
    catalogGrid.append(button);
  }
}

function renderSuggestions() {
  suggestions.replaceChildren();
  if (!recommendations.length) return;

  const list = document.createElement('div');
  list.className = 'composer-suggestion-list';
  list.setAttribute('role', 'group');
  list.setAttribute('aria-label', 'Suggested badges');
  for (const item of recommendations) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'composer-catalog-card composer-suggestion';
    button.dataset.suggestionKey = item.key;
    const selected = isSelected(item);
    button.setAttribute('aria-pressed', String(selected));

    const image = document.createElement('img');
    image.src = badgeImageUrls(item)[pageTheme()];
    image.alt = '';
    image.setAttribute('aria-hidden', 'true');
    const label = document.createElement('span');
    label.className = 'composer-catalog-name';
    label.textContent = item.name;
    const action = document.createElement('span');
    action.className = 'composer-catalog-category composer-suggestion-action';
    action.textContent = selected ? 'Added · activate to remove' : 'Add';
    button.append(image, label, action);
    list.append(button);
  }
  suggestions.append(list);
}

function renderSelection() {
  selectedList.replaceChildren();
  selectionEmpty.hidden = selectedBadges.length > 0;
  selectionCount.textContent = `${selectedBadges.length} ${selectedBadges.length === 1 ? 'badge' : 'badges'}`;

  for (const item of selectedBadges) {
    const row = document.createElement('li');
    row.className = 'composer-selected-item';

    const edit = document.createElement('button');
    edit.type = 'button';
    edit.className = 'composer-selected-badge';
    edit.dataset.editKey = item.key;
    edit.setAttribute('aria-label', `Configure ${item.name}`);
    const image = document.createElement('img');
    image.src = badgeImageUrls(item)[pageTheme()];
    image.alt = '';
    image.setAttribute('aria-hidden', 'true');
    const name = document.createElement('span');
    name.textContent = item.name;
    const editHint = document.createElement('span');
    editHint.className = 'composer-edit-hint';
    editHint.textContent = 'Configure';
    edit.append(image, name, editHint);

    const linkLabel = document.createElement('label');
    linkLabel.className = 'composer-link-field';
    linkLabel.textContent = 'Link destination (optional)';
    const linkInput = document.createElement('input');
    linkInput.type = 'url';
    linkInput.placeholder = 'https://…';
    linkInput.value = item.href || '';
    linkInput.dataset.linkKey = item.key;
    linkInput.setAttribute('aria-label', `Link destination for ${item.name}`);
    linkInput.setAttribute('aria-invalid', String(Boolean(item.href && !normalizeComposerLink(item.href))));
    linkLabel.append(linkInput);

    const remove = document.createElement('button');
    remove.type = 'button';
    remove.className = 'btn composer-remove';
    remove.dataset.removeKey = item.key;
    remove.textContent = 'Remove';
    remove.setAttribute('aria-label', `Remove ${item.name}`);
    row.append(edit, linkLabel, remove);
    selectedList.append(row);
  }

  renderPreviewAndSnippet();
}

function makePreviewBadge(item) {
  const image = document.createElement('img');
  image.src = badgeImageUrls(item)[pageTheme()];
  image.alt = item.name;
  image.className = 'composer-preview-badge';

  const href = normalizeComposerLink(item.href);
  if (!href) return image;

  const link = document.createElement('a');
  link.href = href;
  link.style.display = 'inline-block';
  link.style.textDecoration = 'none';
  link.style.lineHeight = '0';
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  link.setAttribute('aria-label', `${item.name} (opens ${new URL(href).hostname} in a new tab)`);
  link.append(image);
  return link;
}

function renderPreviewAndSnippet() {
  const safeAlignment = ['left', 'center', 'right'].includes(alignment.value) ? alignment.value : 'center';
  const safeLayout = ['inline', 'stacked', 'grid'].includes(layout.value) ? layout.value : 'inline';
  composerPreview.dataset.alignment = safeAlignment;
  composerPreview.dataset.layout = safeLayout;
  composerPreview.dataset.previewTheme = pageTheme();
  composerPreview.replaceChildren();

  if (selectedBadges.length) {
    const previewBadges = selectedBadges.map(makePreviewBadge);
    if (safeLayout === 'grid') {
      for (let index = 0; index < previewBadges.length; index += 3) {
        const row = document.createElement('div');
        row.className = 'composer-preview-grid-row';
        row.append(...previewBadges.slice(index, index + 3));
        composerPreview.append(row);
      }
    } else {
      composerPreview.append(...previewBadges);
    }
  } else {
    const empty = document.createElement('p');
    empty.className = 'composer-empty';
    empty.textContent = 'Your preview will appear here.';
    composerPreview.append(empty);
  }

  const snippetItems = selectedBadges.map((item) => ({
    name: item.name,
    ...badgeImageUrls(item),
    href: item.href
  }));
  composerSnippet.value = buildComposerSnippet(snippetItems, {
    alignment: safeAlignment,
    layout: safeLayout
  });
  copySnippet.disabled = selectedBadges.length === 0;
}

function refreshThemeImages() {
  composerPreview.dataset.previewTheme = pageTheme();
  for (const button of catalogGrid.querySelectorAll('[data-catalog-id]')) {
    const entry = badgeManifest.find(({ id }) => id === button.dataset.catalogId);
    const image = button.querySelector('img');
    if (entry && image) image.src = badgeImageUrls(badgeDescriptor(entry))[pageTheme()];
  }
  for (const button of suggestions.querySelectorAll('[data-suggestion-key]')) {
    const item = recommendations.find(({ key }) => key === button.dataset.suggestionKey);
    const image = button.querySelector('img');
    if (item && image) image.src = badgeImageUrls(item)[pageTheme()];
  }
  for (const button of selectedList.querySelectorAll('[data-edit-key]')) {
    const item = selectedBadges.find(({ key }) => key === button.dataset.editKey);
    const image = button.querySelector('img');
    if (item && image) image.src = badgeImageUrls(item)[pageTheme()];
  }
  [...composerPreview.querySelectorAll('.composer-preview-badge')].forEach((image, index) => {
    const item = selectedBadges[index];
    if (item && image) image.src = badgeImageUrls(item)[pageTheme()];
  });
  renderWelcomeBadgeWall();
}

function importErrorMessage(error) {
  if (error === 'invalid-url') return 'Enter a Git repository URL such as https://github.com/owner/repository or https://git.example.com/owner/repository.';
  if (error === 'not-found') return 'Repository not found or private. You can still browse the catalog or add a live badge manually.';
  if (error === 'rate-limited') return 'GitHub API rate limit reached. You can still browse the catalog or add a live badge manually.';
  return 'Could not load this public repository. You can still browse the catalog or add a live badge manually.';
}

function updateRepositoryRecommendations() {
  if (!repository) return;
  recommendations = recommendRepositoryBadges(repository, badgeManifest);
  const catalogCount = recommendations.filter(({ kind }) => kind === 'catalog').length;
  repoStatus.textContent = catalogCount
    ? `Found ${catalogCount} catalog badge suggestions for ${repository.owner}/${repository.repo}.`
    : `No matching catalog badges were found for ${repository.owner}/${repository.repo}; live badges remain available.`;
  renderSuggestions();
}

function startComposer() {
  if (!composerLayout.hidden) return;
  composerImportSlot.append(composerImportPanel);
  composerWelcome.hidden = true;
  composerLayout.hidden = false;
  repoImportForm.querySelector('button[type="submit"]').textContent = 'Suggest badges';
}

function validateRepositoryInput() {
  const value = repoUrl.value.trim();
  const parsedRepository = parseGitRepositoryUrl(value);
  repoUrl.setCustomValidity(!value || parsedRepository
    ? ''
    : 'Enter a Git repository URL from GitHub, Codeberg, GitLab, Bitbucket or a Gitea/Forgejo instance.');
  return parsedRepository;
}

async function analyzeRepository(event) {
  event.preventDefault();
  const parsedRepository = validateRepositoryInput();
  if (!parsedRepository) {
    repoUrl.reportValidity();
    return;
  }

  startComposer();
  const submittedUrl = repoUrl.value.trim();
  const request = importGuard.begin(submittedUrl);
  repository = null;
  recommendations = [];
  addLiveBadge.disabled = !liveType.value;
  renderSuggestions();
  if (parsedRepository.provider !== 'github') {
    addLiveBadge.disabled = true;
    repoStatus.textContent = 'Repository URL accepted. Automatic suggestions are available only for public GitHub repositories; browse the catalog to add badges for this forge.';
    return;
  }
  repoStatus.textContent = 'Analyzing public GitHub repository…';

  const result = await fetchGitHubRepository(submittedUrl);
  if (!importGuard.isCurrent(request, repoUrl.value.trim())) return;

  if (!result.ok) {
    repoStatus.textContent = importErrorMessage(result.error);
    return;
  }

  repository = result.repository;
  updateRepositoryRecommendations();
}

function addSelectedLiveBadge() {
  const parsedRepository = parseGitHubRepositoryUrl(repoUrl.value);
  if (!parsedRepository) {
    repoStatus.textContent = importErrorMessage('invalid-url');
    return;
  }
  const entry = GITHUB_REPOSITORY_STATUSES.find(({ type }) => type === liveType.value);
  if (!entry) {
    liveType.focus();
    return;
  }
  const targetRepository = repository?.url.toLowerCase() === parsedRepository.url.toLowerCase()
    ? repository
    : parsedRepository;
  const added = addBadge({
    key: `status:${entry.type}`,
    kind: 'live-status',
    name: entry.name,
    href: targetRepository.url,
    statusParams: { type: entry.type, user: targetRepository.owner, repo: targetRepository.repo }
  });
  repoStatus.textContent = added
    ? `Added ${entry.name} for ${targetRepository.owner}/${targetRepository.repo}.`
    : `${entry.name} is already selected for ${targetRepository.owner}/${targetRepository.repo}.`;
}

function requestId() {
  return globalThis.crypto?.randomUUID?.()
    || `edit-${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

function openEditor(item) {
  const id = requestId();
  activeEdit = { key: item.key, requestId: id };
  editorDialogTitle.textContent = `Configure ${item.name}`;
  editorFrame.title = `Configure ${item.name}`;
  editorFrame.src = createComposerEditorUrl(item, id);
  editorDialog.showModal();
}

function closeEditor() {
  activeEdit = null;
  editorFrame.removeAttribute('src');
  if (focusEditKey) {
    const key = focusEditKey;
    focusEditKey = null;
    queueMicrotask(() => {
      [...selectedList.querySelectorAll('[data-edit-key]')]
        .find((button) => button.dataset.editKey === key)
        ?.focus();
    });
  }
}

function handleEditorMessage(event) {
  if (!activeEdit || !editorDialog.open) return;
  const patch = readComposerMessage(event, {
    origin: location.origin,
    source: editorFrame.contentWindow,
    requestId: activeEdit.requestId
  });
  if (!patch) return;

  focusEditKey = activeEdit.key;
  selectedBadges = updateComposerBadge(selectedBadges, activeEdit.key, patch);
  renderCatalog();
  renderSuggestions();
  renderSelection();
  editorDialog.close();
}

async function loadCatalog() {
  const response = await fetch('badges/manifest.json');
  if (!response.ok) throw new Error('Badge catalog request failed');
  const manifest = await response.json();
  if (!Array.isArray(manifest)) throw new Error('Badge catalog response was invalid');

  badgeManifest = manifest.filter((entry) => entry?.kind === 'badge'
    && typeof entry.id === 'string'
    && typeof entry.dark === 'string'
    && typeof entry.light === 'string'
    && typeof entry.name === 'string');

  const categories = [...new Set(badgeManifest.map(({ category }) => category).filter(Boolean))].sort();
  for (const category of categories) {
    catalogCategory.append(new Option(category, category));
  }
  renderWelcomeBadgeWall();
  renderCatalog();
  updateRepositoryRecommendations();
}

composerStartLink.addEventListener('click', (event) => {
  event.preventDefault();
  startComposer();
  catalogSearch.focus({ preventScroll: true });
});
repoImportForm.addEventListener('submit', analyzeRepository);
repoUrl.addEventListener('input', () => {
  const value = repoUrl.value.trim();
  const parsedRepository = validateRepositoryInput();
  importGuard.invalidate(value);
  repository = null;
  recommendations = [];
  renderSuggestions();
  addLiveBadge.disabled = !liveType.value || parsedRepository?.provider !== 'github';
  if (!value) {
    repoStatus.textContent = 'Import is optional; the catalog below is ready to browse.';
  } else if (!parsedRepository) {
    repoStatus.textContent = 'Enter a repository URL, not a website, profile or other page.';
  } else if (parsedRepository.provider !== 'github') {
    repoStatus.textContent = 'Repository URL format recognized. Automatic suggestions are available only for public GitHub repositories.';
  } else {
    repoStatus.textContent = 'Submit this repository URL to refresh suggestions.';
  }
});
catalogSearch.addEventListener('input', renderCatalog);
catalogCategory.addEventListener('change', renderCatalog);
liveType.addEventListener('change', () => {
  addLiveBadge.disabled = !liveType.value || !parseGitHubRepositoryUrl(repoUrl.value);
});
addLiveBadge.addEventListener('click', addSelectedLiveBadge);
alignment.addEventListener('change', renderPreviewAndSnippet);
layout.addEventListener('change', renderPreviewAndSnippet);
copySnippet.addEventListener('click', () => {
  if (selectedBadges.length) copy(composerSnippet.value, 'README snippet copied!');
});

catalogGrid.addEventListener('click', (event) => {
  const button = event.target.closest('[data-catalog-id]');
  if (!button) return;
  const entry = badgeManifest.find(({ id }) => id === button.dataset.catalogId);
  if (entry) toggleBadge(badgeDescriptor(entry), [catalogGrid, 'data-catalog-id', entry.id]);
});

suggestions.addEventListener('click', (event) => {
  const button = event.target.closest('[data-suggestion-key]');
  if (!button) return;
  const item = recommendations.find(({ key }) => key === button.dataset.suggestionKey);
  if (item) toggleBadge({ ...item }, [suggestions, 'data-suggestion-key', item.key]);
});

selectedList.addEventListener('click', (event) => {
  const remove = event.target.closest('[data-remove-key]');
  if (remove) {
    const removed = selectedBadges.find(({ key }) => key === remove.dataset.removeKey);
    if (!removed) return;
    const result = removeComposerBadge(selectedBadges, remove.dataset.removeKey);
    selectedBadges = result.items;
    const focusTarget = result.focusKey
      ? [selectedList, 'data-edit-key', result.focusKey]
      : removed.catalogId
        ? [catalogGrid, 'data-catalog-id', removed.catalogId]
        : null;
    const focused = renderSelectionViews(focusTarget);
    if (!focused) (removed.catalogId ? catalogSearch : liveType).focus();
    return;
  }

  const edit = event.target.closest('[data-edit-key]');
  if (edit) {
    const item = selectedBadges.find(({ key }) => key === edit.dataset.editKey);
    if (item) openEditor(item);
  }
});

selectedList.addEventListener('input', (event) => {
  const input = event.target.closest('[data-link-key]');
  if (!input) return;
  const item = selectedBadges.find(({ key }) => key === input.dataset.linkKey);
  if (!item) return;
  item.href = input.value.trim();
  input.setAttribute('aria-invalid', String(Boolean(item.href && !normalizeComposerLink(item.href))));
  renderPreviewAndSnippet();
});

editorDialog.addEventListener('cancel', closeEditor);
editorDialog.addEventListener('close', closeEditor);
$('editor-dialog-close').addEventListener('click', () => editorDialog.close());
window.addEventListener('message', handleEditorMessage);
window.addEventListener('resize', renderWelcomeBadgeWall);
document.querySelectorAll('[data-theme-toggle]').forEach((button) => {
  button.addEventListener('click', () => {});
});

renderedTheme = pageTheme();
new MutationObserver(() => {
  const nextTheme = pageTheme();
  if (nextTheme === renderedTheme) return;
  renderedTheme = nextTheme;
  refreshThemeImages();
}).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

renderLiveTypes();
renderPreviewAndSnippet();
loadCatalog().catch(() => {
  catalogCount.textContent = 'unavailable';
  catalogGrid.replaceChildren();
  const message = document.createElement('p');
  message.className = 'composer-empty composer-catalog-empty';
  message.textContent = 'The badge catalog could not be loaded. Try refreshing the page.';
  catalogGrid.append(message);
  toast('Badge catalog unavailable');
});
