import { renderBadge } from '../../assets/js/tile-engine.js';
import {
  liveConfig, palette, fontFamily, animationClass, animationCss, iconMarkup, speedSeconds
} from './live-config.js';

const PALETTES = {
  dark: {
    bg: '#0d1117', text: '#f3f6fa', muted: '#93a1b3',
    line: '#32322f', accent: '#e3b341'
  },
  light: {
    bg: '#fbf7f3', text: '#1d1b19', muted: '#6d645c',
    line: '#d4d4ce', accent: '#b45309'
  }
};

const esc = (value) => String(value ?? '')
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;').replace(/'/g, '&#39;');

const defaults = () => liveConfig(new URLSearchParams());

/** Coupe une légende trop longue pour qu'elle n'empiète pas sur les compteurs. */
const truncate = (value, max) => {
  const text = String(value || '');
  if (text.length <= max) return text;
  const cut = text.slice(0, max - 1);
  const space = cut.lastIndexOf(' ');
  return (space > max / 2 ? cut.slice(0, space) : cut).trimEnd() + '…';
};

/** Palette et options de rendu partagées par toutes les vues stats. */
function resolve(theme, cfg) {
  const conf = cfg || defaults();
  const anim = animationClass('gs', conf);
  const attr = anim ? ` class="${anim}"` : '';
  return {
    conf,
    p: palette(PALETTES[theme] || PALETTES.dark, conf),
    sans: fontFamily(conf.font),
    mono: fontFamily('mono'),
    attr,
    glow: ['pulse', 'breath'].includes(conf.animation) ? attr : '',
    motion: ['float', 'orbit', 'wobble', 'spin'].includes(conf.animation) ? attr : '',
    frame: conf.animation === 'trace' ? attr : '',
    blink: conf.animation === 'blink' ? attr : ''
  };
}

/** Feuille d'animation ; le balayage a besoin d'une course proportionnelle à la largeur. */
function stylesheet(conf, width) {
  const rules = animationCss('gs', conf);
  if (conf.animation === 'shimmer') {
    rules.splice(rules.findIndex((rule) => rule.includes('prefers-reduced-motion')), 0,
      `@keyframes gs-sweep{to{transform:translateX(${width * 2}px)}}`);
  }
  return `<style>${rules.join('')}</style>`;
}

/** Balayage lumineux en travers de la vignette (shimmer, alias scan). */
function sweep(conf, attr, width, height) {
  if (conf.animation !== 'shimmer') return { defs: '', rect: '' };
  return {
    defs: '<linearGradient id="gs-shine" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".3"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>',
    rect: `<rect x="${-width}" y="0" width="${width}" height="${height}" fill="url(#gs-shine)"${attr} style="animation:gs-sweep ${speedSeconds(conf, 3)}s linear infinite"/>`
  };
}

/** Enveloppe un pictogramme dans un groupe animé ; sans classe, le SVG reste intact. */
const wrap = (svg, attr) => svg && attr ? `<g${attr}>${svg}</g>` : svg;

/**
 * `chips` renomme les trois métriques fixes (followers, repos, stars) ;
 * il ne change jamais les valeurs affichées. Moins de trois libellés sont ignorés.
 */
const metricLabels = (conf) => conf.chips.length >= 3
  ? conf.chips.map((c) => c.toUpperCase().slice(0, 14))
  : ['FOLLOWERS', 'REPOS', 'STARS'];

/** 942 → "942", 1200 → "1.2k", 1250000 → "1.3M". */
export function formatCount(value) {
  const n = Number(value) || 0;
  const abs = Math.abs(n);
  if (abs >= 1e6) return (n / 1e6).toFixed(1).replace(/\.0$/, '') + 'M';
  if (abs >= 1e3) return (n / 1e3).toFixed(1).replace(/\.0$/, '') + 'k';
  return String(n);
}

/**
 * Lit le profil public d'un compte GitHub et additionne les étoiles/forks
 * de ses dépôts publics. Un GITHUB_TOKEN optionnel élève la limite d'appels.
 * @returns {object|null} null si le compte n'existe pas
 */
export async function fetchGitHubStats(username, env = {}, fetchImpl = fetch) {
  const login = String(username || '').trim().replace(/^@/, '');
  if (!/^[A-Za-z0-9-]{1,39}$/.test(login)) return null;

  const token = env.GITHUB_TOKEN ? String(env.GITHUB_TOKEN) : '';
  const headersFor = (authenticated) => ({
    Accept: 'application/vnd.github+json',
    'User-Agent': 'tuile-stats',
    'X-GitHub-Api-Version': '2022-11-28',
    ...(authenticated && token ? { Authorization: `Bearer ${token}` } : {})
  });

  // Le token offre 5000 req/h ; si GitHub le refuse (révocation, limite
  // secondaire, incident), on retente en anonyme sur les 60 req/h publiques.
  const attempts = token ? [true, false] : [false];
  let profile = null;
  let repos = null;
  let lastError = null;

  for (const authenticated of attempts) {
    const headers = headersFor(authenticated);
    try {
      const profileRes = await fetchImpl(`https://api.github.com/users/${login}`, { headers });
      if (profileRes.status === 404) return null;
      if (!profileRes.ok) throw new Error(`profile ${profileRes.status}`);
      profile = await profileRes.json();
      repos = [];
      let next = `https://api.github.com/users/${login}/repos?per_page=100&type=owner`;
      // GitHub paginates at 100 repositories: following Link keeps star totals correct.
      for (let page = 0; next && page < 10; page++) {
        const reposRes = await fetchImpl(next, { headers });
        if (!reposRes.ok) throw new Error(`repos ${reposRes.status}`);
        const batch = await reposRes.json();
        if (!Array.isArray(batch)) break;
        repos.push(...batch);
        const link = reposRes.headers?.get?.('link') || '';
        next = /<([^>]+)>;\s*rel="next"/.exec(link)?.[1] || '';
      }
      break;
    } catch (error) {
      lastError = error;
    }
  }
  if (!profile) throw lastError || new Error('GitHub API unavailable');

  let stars = 0;
  let forks = 0;
  if (Array.isArray(repos)) {
    for (const repo of repos) {
      stars += repo.stargazers_count || 0;
      forks += repo.forks_count || 0;
    }
  }

  return {
    login: profile.login || login,
    name: profile.name || profile.login || login,
    bio: profile.bio || '',
    followers: profile.followers || 0,
    repos: profile.public_repos || 0,
    stars,
    forks,
    gists: profile.public_gists || 0
  };
}

/**
 * Compte les issues et PR ouvertes d'un compte via l'API Search (per_page=1,
 * seul total_count compte). Même repli token → anonyme que fetchGitHubStats.
 * @returns {{issues: number, prs: number}|null} null si un des comptes échoue
 */
export async function fetchOpenCounts(login, env = {}, fetchImpl = fetch) {
  const user = String(login || '').trim().replace(/^@/, '');
  if (!/^[A-Za-z0-9-]{1,39}$/.test(user)) return null;

  const token = env.GITHUB_TOKEN ? String(env.GITHUB_TOKEN) : '';
  const headersFor = (authenticated) => ({
    Accept: 'application/vnd.github+json',
    'User-Agent': 'tuile-stats',
    'X-GitHub-Api-Version': '2022-11-28',
    ...(authenticated && token ? { Authorization: `Bearer ${token}` } : {})
  });
  const countOf = async (kind, authenticated) => {
    const query = new URLSearchParams({ q: `user:${user} is:${kind} is:open`, per_page: '1' });
    const res = await fetchImpl(`https://api.github.com/search/issues?${query}`, {
      headers: headersFor(authenticated)
    });
    if (!res.ok) throw new Error(`search ${kind} ${res.status}`);
    const body = await res.json();
    if (!Number.isFinite(body.total_count)) throw new Error(`search ${kind} payload`);
    return body.total_count;
  };
  const attempts = token ? [true, false] : [false];

  for (const authenticated of attempts) {
    try {
      const issues = await countOf('issue', authenticated);
      const prs = await countOf('pr', authenticated);
      return { issues, prs };
    } catch {
      // Repli sur la tentative anonyme, puis sur null.
    }
  }
  return null;
}

/** Tuile d'en-tête 960 × 200 affichant les compteurs d'un profil. */
export function renderStatsTile(stats, theme = 'dark', cfg) {
  const { conf, p, sans, mono, attr, glow, motion, frame, blink } = resolve(theme, cfg);
  const login = stats.login || 'github';
  const name = stats.name || login;
  const title = conf.title || `@${login}`;
  const shine = sweep(conf, attr, 960, 200);
  const live = conf.animation === 'blink';
  const subtitle = truncate(conf.subtitle || stats.bio || name, 44);
  const labels = metricLabels(conf);
  const values = [formatCount(stats.followers), formatCount(stats.repos), formatCount(stats.stars)];

  const metrics = values.map((value, i) => {
    const x = 470 + i * 160;
    return `<text x="${x}" y="86" font-family="${mono}" font-size="38" font-weight="700" fill="${p.text}">${esc(value)}</text>\n`
      + `  <text x="${x}" y="112" font-family="${mono}" font-size="11" letter-spacing="2" fill="${p.muted}">${esc(labels[i])}</text>`;
  }).join('\n  ');

  return `<svg xmlns="http://www.w3.org/2000/svg" width="960" height="200" viewBox="0 0 960 200" role="img" aria-labelledby="gs-title gs-desc">
<title id="gs-title">${esc(conf.title || `${name} (@${login}) — GitHub stats`)}</title>
<desc id="gs-desc">${esc(conf.subtitle || 'Followers, repositories and stars from GitHub')}</desc>
<defs><linearGradient id="gs-hub" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${p.accent}"/><stop offset="1" stop-color="${p.accent2}"/></linearGradient>${shine.defs}</defs>
${stylesheet(conf, 960)}
<rect width="960" height="200" fill="${p.bg}"/>
<circle cx="900" cy="0" r="190" fill="${p.accent}" fill-opacity=".08"${glow}/>
${live ? `<circle cx="26" cy="26" r="3" fill="${p.accent}"${blink}/>` : ''}<text x="${live ? 44 : 34}" y="30" font-family="${mono}" font-size="11" letter-spacing="2" fill="${p.muted}">GITHUB / LIVE</text>
${conf.icon ? `<circle cx="56" cy="88" r="19" fill="url(#gs-hub)"${glow}/>` : ''}
${wrap(iconMarkup(conf, 56, 88, 22, '#ffffff'), motion)}
<text x="${conf.icon ? 88 : 34}" y="94" font-family="${sans}" font-size="36" font-weight="700" fill="${p.text}">${esc(title)}</text>
<text x="${conf.icon ? 88 : 34}" y="126" font-family="${sans}" font-size="15" fill="${p.muted}">${esc(subtitle)}</text>
<text x="34" y="156" font-family="${mono}" font-size="13" fill="${p.accent}">${formatCount(stats.forks)} forks · ${formatCount(stats.gists)} gists</text>
  ${metrics}${shine.rect}
<rect x=".5" y=".5" width="959" height="199" rx="6" fill="none" stroke="${p.line}" stroke-width="1"${frame}/>
</svg>`;
}

/** Carte de profil 480 × 200 : identité et trois compteurs en liste. */
export function renderStatsCard(stats, theme = 'dark', cfg) {
  const { conf, p, sans, mono, attr, glow, motion, frame } = resolve(theme, cfg);
  const login = stats.login || 'github';
  const name = stats.name || login;
  const bio = truncate(conf.subtitle || stats.bio || '', 42);
  const shine = sweep(conf, attr, 480, 200);
  const labels = metricLabels(conf);
  const rows = [
    [labels[0], formatCount(stats.followers)],
    [labels[1], formatCount(stats.repos)],
    [labels[2], formatCount(stats.stars)]
  ].map(([label, value], i) => {
    const y = 146 + i * 20;
    return `<text x="28" y="${y}" font-family="${mono}" font-size="10" letter-spacing="1.5" fill="${p.muted}">${label}</text>`
      + `<text x="452" y="${y}" text-anchor="end" font-family="${mono}" font-size="14" font-weight="700" fill="${p.text}">${esc(value)}</text>`;
  }).join('\n  ');

  return `<svg xmlns="http://www.w3.org/2000/svg" width="480" height="200" viewBox="0 0 480 200" role="img" aria-labelledby="gc-title gc-desc">
<title id="gc-title">${esc(conf.title || `${name} (@${login})`)}</title>
<desc id="gc-desc">${esc(conf.subtitle || 'GitHub profile stats')}</desc>
${stylesheet(conf, 480)}${shine.defs ? `<defs>${shine.defs}</defs>` : ''}
<rect width="480" height="200" fill="${p.bg}"/>
<circle cx="58" cy="56" r="28" fill="${p.accent}" fill-opacity=".25"${glow}/>
${wrap(iconMarkup(conf, 58, 56, 26, p.accent) || `<text x="58" y="65" text-anchor="middle" font-family="${mono}" font-size="26" font-weight="700" fill="${p.accent}">${esc(login[0].toUpperCase())}</text>`, motion)}
<text x="102" y="52" font-family="${sans}" font-size="22" font-weight="700" fill="${p.text}">${esc(conf.title || `@${login}`)}</text>
<text x="102" y="74" font-family="${sans}" font-size="13" fill="${p.muted}">${esc(name)}</text>
<text x="28" y="116" font-family="${sans}" font-size="13" fill="${p.muted}">${esc(bio)}</text>
<line x1="28" y1="126" x2="452" y2="126" stroke="${p.line}"/>
  ${rows}${shine.rect}
<rect x=".5" y=".5" width="479" height="199" rx="6" fill="none" stroke="${p.line}" stroke-width="1"${frame}/>
</svg>`;
}

/** Bandeau compact 960 × 120 : une seule ligne de compteurs. */
export function renderStatsCompact(stats, theme = 'dark', cfg) {
  const { conf, p, sans, mono, attr, glow, motion, frame } = resolve(theme, cfg);
  const login = stats.login || 'github';
  const labels = metricLabels(conf);
  const shine = sweep(conf, attr, 960, 120);
  const metrics = [
    [labels[0], formatCount(stats.followers)],
    [labels[1], formatCount(stats.repos)],
    [labels[2], formatCount(stats.stars)]
  ].map(([label, value], i) => {
    const x = 470 + i * 165;
    return `<text x="${x}" y="56" font-family="${mono}" font-size="30" font-weight="700" fill="${p.text}">${esc(value)}</text>`
      + `<text x="${x}" y="80" font-family="${mono}" font-size="10" letter-spacing="1.5" fill="${p.muted}">${label}</text>`;
  }).join('\n  ');

  return `<svg xmlns="http://www.w3.org/2000/svg" width="960" height="120" viewBox="0 0 960 120" role="img" aria-labelledby="gs-title gs-desc">
<title id="gs-title">${esc(conf.title || `@${login} — GitHub stats`)}</title>
<desc id="gs-desc">${esc(conf.subtitle || 'Followers, repositories and stars')}</desc>
${stylesheet(conf, 960)}${shine.defs ? `<defs>${shine.defs}</defs>` : ''}
<rect width="960" height="120" fill="${p.bg}"/>
<circle cx="920" cy="0" r="140" fill="${p.accent}" fill-opacity=".08"${glow}/>
${wrap(iconMarkup(conf, 22, 60, 22, p.accent), motion)}
<text x="${conf.icon ? 42 : 34}" y="54" font-family="${sans}" font-size="28" font-weight="700" fill="${p.text}">${esc(conf.title || `@${login}`)}</text>
<text x="${conf.icon ? 42 : 34}" y="82" font-family="${sans}" font-size="13" fill="${p.muted}">${esc(truncate(conf.subtitle || stats.bio || stats.name || '', 46))}</text>
  ${metrics}${shine.rect}
<rect x=".5" y=".5" width="959" height="119" rx="6" fill="none" stroke="${p.line}" stroke-width="1"${frame}/>
</svg>`;
}

/** Bandeau minimal 960 × 100 : identité et compteurs sur une seule ligne. */
export function renderStatsSpark(stats, theme = 'dark', cfg) {
  const { conf, p, sans, mono, attr, glow, motion, frame } = resolve(theme, cfg);
  const login = stats.login || 'github';
  const labels = metricLabels(conf);
  const values = [formatCount(stats.followers), formatCount(stats.repos), formatCount(stats.stars)];
  const shine = sweep(conf, attr, 960, 100);
  const metrics = values.map((value, i) => {
    const x = 470 + i * 165;
    return `<text x="${x}" y="52" font-family="${mono}" font-size="30" font-weight="700" fill="${p.text}">${esc(value)}</text>`
      + `<text x="${x}" y="74" font-family="${mono}" font-size="10" letter-spacing="1.5" fill="${p.muted}">${esc(labels[i])}</text>`;
  }).join('\n  ');

  return `<svg xmlns="http://www.w3.org/2000/svg" width="960" height="100" viewBox="0 0 960 100" role="img" aria-labelledby="gs-title gs-desc">
<title id="gs-title">${esc(conf.title || `@${login} — GitHub stats`)}</title>
<desc id="gs-desc">${esc(conf.subtitle || 'Followers, repositories and stars')}</desc>
${stylesheet(conf, 960)}${shine.defs ? `<defs>${shine.defs}</defs>` : ''}
<rect width="960" height="100" fill="${p.bg}"/>
<circle cx="930" cy="0" r="130" fill="${p.accent}" fill-opacity=".08"${glow}/>
${wrap(iconMarkup(conf, 22, 46, 20, p.accent), motion)}
<text x="${conf.icon ? 40 : 34}" y="46" font-family="${sans}" font-size="24" font-weight="700" fill="${p.text}">${esc(conf.title || `@${login}`)}</text>
<text x="${conf.icon ? 40 : 34}" y="70" font-family="${sans}" font-size="12" fill="${p.muted}">${esc(truncate(conf.subtitle || stats.bio || stats.name || '', 38))}</text>
  ${metrics}${shine.rect}
<rect x=".5" y=".5" width="959" height="99" rx="6" fill="none" stroke="${p.line}" stroke-width="1"${frame}/>
</svg>`;
}

/** Image de repli lisible quand le profil ou l'API n'est pas disponible. */
export function renderUnavailable(kind, theme = 'dark', message = 'Unavailable') {
  const p = PALETTES[theme] || PALETTES.dark;
  const sizes = { tile: [960, 200], card: [480, 200], compact: [960, 120], spark: [960, 100], badge: [240, 34] };
  const [w, h] = sizes[kind] || sizes.tile;
  const cy = h / 2;
  const mono = "ui-monospace,SFMono-Regular,Menlo,Consolas,'Liberation Mono',monospace";
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-labelledby="na-title">
<title id="na-title">${esc(message)}</title>
<rect width="${w}" height="${h}" fill="${p.bg}"/>
<circle cx="${kind === 'card' ? 34 : 44}" cy="${cy}" r="10" fill="none" stroke="${p.accent}" stroke-width="2"/>
<text x="${kind === 'card' ? 34 : 44}" y="${cy + 4}" text-anchor="middle" font-family="${mono}" font-size="13" fill="${p.accent}">!</text>
<text x="${kind === 'card' ? 56 : 66}" y="${cy + 5}" font-family="${mono}" font-size="${kind === 'badge' ? 12 : 15}" fill="${p.muted}">${esc(message)}</text>
<rect x=".5" y=".5" width="${w - 1}" height="${h - 1}" rx="6" fill="none" stroke="${p.line}" stroke-width="1"/>
</svg>`;
}

/** Petit badge 34 px avec le nombre d'étoiles, rendu par le moteur commun. */
export function renderStatsBadge(stats, theme = 'dark', cfg) {
  const conf = cfg || defaults();
  const metrics = {
    stars: ['stars', 'star'], followers: ['followers', 'heart'], repos: ['repositories', 'code'],
    forks: ['forks', 'branch'], gists: ['gists', 'book'],
    issues: ['open issues', 'eye'], prs: ['open PRs', 'branch']
  };
  const missing = ['issues', 'prs'].includes(conf.metric) && typeof stats[conf.metric] !== 'number';
  const selected = Object.hasOwn(metrics, conf.metric) && !missing;
  const [label, icon] = selected ? metrics[conf.metric] : metrics.stars;
  return renderBadge({
    label: conf.title || (selected ? label : `${formatCount(stats.stars)} stars`),
    message: selected ? formatCount(stats[conf.metric]) : '',
    icon: conf.icon || icon,
    accent: conf.accent || '#eab308',
    style: conf.finish,
    font: conf.font,
    animation: conf.animation,
    speed: conf.speed,
    theme
  });
}
