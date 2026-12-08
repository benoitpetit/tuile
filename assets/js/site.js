/** Comportements partagés entre les pages. */

import { LOCAL_WORKER_BASE, localWorkerBlocked, localWorkerMode, publicBase, workerBase } from './worker-urls.js';

/** URL publique de destination, même pendant le développement local. */
export const PUBLIC_BASE = publicBase();

/** Service de rendu à la volée des configurations personnalisées (Worker Cloudflare). */
export const SVG_BASE = workerBase('/svg');

/** Statistiques GitHub en direct, servies par le même Worker. */
export const STATS_BASE = workerBase('/stats');

/** Graphiques d'activité et de données GitHub. */
export const CHART_BASE = workerBase('/chart');

const root = document.documentElement;
const systemTheme = () => window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
const storedTheme = localStorage.getItem('tuile-theme');

export function setTheme(theme, persist = true) {
  root.dataset.theme = theme;
  if (persist) localStorage.setItem('tuile-theme', theme);
  syncThemeImages(theme);
  document.querySelectorAll('[data-theme-toggle]').forEach((btn) => {
    btn.setAttribute('aria-label', theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme');
    btn.innerHTML = theme === 'dark'
      ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="4.2"/><path d="M12 2v2m0 16v2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M2 12h2m16 0h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>'
      : '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5Z"/></svg>';
  });
}

const initialTheme = storedTheme === 'light' || storedTheme === 'dark' ? storedTheme : systemTheme();
setTheme(initialTheme, false);

if (localWorkerBlocked() && document.body) {
  const banner = document.createElement('div');
  banner.className = 'local-worker-banner local-worker-banner--warn';
  banner.innerHTML = 'Local mode blocked · this is not a local host. Public badge links use a fallback badge. Dynamic data needs the Worker. Remove <code>?local=1</code> or run <code>npm run dev:worker</code>.';
  document.body.prepend(banner);
} else if (localWorkerMode() && document.body) {
  const banner = document.createElement('div');
  banner.className = 'local-worker-banner';
  banner.innerHTML = `Local worker mode · <a href="${LOCAL_WORKER_BASE}/" target="_blank" rel="noreferrer">${LOCAL_WORKER_BASE}</a> · generated links point here`;
  document.body.prepend(banner);
}

window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
  if (!localStorage.getItem('tuile-theme')) setTheme(systemTheme(), false);
});

document.querySelectorAll('[data-theme-toggle]').forEach((btn) => {
  btn.addEventListener('click', () => setTheme(root.dataset.theme === 'dark' ? 'light' : 'dark'));
});

document.querySelectorAll('[data-copy-code]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const code = btn.closest('.code-block')?.querySelector('code');
    if (code) copy(code.textContent, 'Snippet copied!');
  });
});

/* ---------- Navigation mobile ---------- */
const navToggle = document.querySelector('.nav-toggle');
const siteNav = document.getElementById('site-nav');
if (navToggle && siteNav) {
  const backdrop = document.createElement('div');
  backdrop.className = 'nav-backdrop';
  document.body.appendChild(backdrop);
  const navGroups = [...siteNav.querySelectorAll('.nav-group')];
  const closeGroups = () => navGroups.forEach((group) => { group.open = false; });

  const setMenu = (open) => {
    navToggle.setAttribute('aria-expanded', String(open));
    navToggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    siteNav.classList.toggle('open', open);
    backdrop.classList.toggle('show', open);
    if (!open) closeGroups();
  };

  backdrop.addEventListener('click', () => setMenu(false));
  navToggle.addEventListener('click', () => setMenu(navToggle.getAttribute('aria-expanded') !== 'true'));
  navGroups.forEach((group) => {
    group.querySelector('summary')?.addEventListener('click', () => {
      navGroups.forEach((other) => { if (other !== group) other.open = false; });
    });
    group.addEventListener('toggle', () => {
      if (group.open) navGroups.forEach((other) => { if (other !== group) other.open = false; });
    });
  });
  siteNav.querySelectorAll('a').forEach((link) => link.addEventListener('click', () => setMenu(false)));
  document.addEventListener('click', (event) => {
    if (!siteNav.contains(event.target)) closeGroups();
  });
  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape') return;
    const openGroup = navGroups.find((group) => group.open);
    if (openGroup) {
      openGroup.open = false;
      openGroup.querySelector('summary')?.focus();
    }
    if (navToggle.getAttribute('aria-expanded') === 'true') {
      setMenu(false);
      navToggle.focus();
    }
  });
  window.addEventListener('resize', () => { if (window.innerWidth > 1100) setMenu(false); });
}

function syncThemeImages(theme) {
  document.querySelectorAll('img[data-tile]').forEach((img) => {
    img.src = `tiles/${img.dataset.tile}-${theme}.svg`;
  });
  document.querySelectorAll('img[data-badge]').forEach((img) => {
    img.src = `badges/${img.dataset.badge}-${theme}.svg`;
  });
}

let toastTimer;
export function toast(message) {
  let el = document.querySelector('.toast');
  if (!el) {
    el = document.createElement('div');
    el.className = 'toast';
    document.body.appendChild(el);
  }
  el.textContent = message;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2000);
}

export async function copy(text, message = 'Copied!') {
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    ta.remove();
  }
  toast(message);
}

export function download(filename, content, type = 'image/svg+xml') {
  const blob = new Blob([content], { type: type + ';charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/** Préfixe GitHub Pages de la page courante (ex. https://user.github.io/tuile/). */
export function siteBase() {
  return location.href.split('/').slice(0, 3).join('/') + location.pathname.replace(/[^/]*$/, '');
}
