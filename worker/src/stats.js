import { renderBadge } from '../../assets/js/tile-engine.js';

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
      const reposRes = await fetchImpl(
        `https://api.github.com/users/${login}/repos?per_page=100&type=owner`,
        { headers }
      );
      if (!reposRes.ok) throw new Error(`repos ${reposRes.status}`);
      profile = await profileRes.json();
      repos = await reposRes.json();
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

/** Tuile d'en-tête 960 × 200 affichant les compteurs d'un profil. */
export function renderStatsTile(stats, theme = 'dark') {
  const p = PALETTES[theme] || PALETTES.dark;
  const login = stats.login || 'github';
  const name = stats.name || login;
  const bio = stats.bio || '';
  const mono = "ui-monospace,SFMono-Regular,Menlo,Consolas,'Liberation Mono',monospace";
  const sans = "system-ui,-apple-system,'Segoe UI',Roboto,Helvetica,Arial,sans-serif";

  const metrics = [
    ['FOLLOWERS', formatCount(stats.followers)],
    ['REPOS', formatCount(stats.repos)],
    ['STARS', formatCount(stats.stars)]
  ].map(([label, value], i) => {
    const x = 470 + i * 160;
    return `<text x="${x}" y="86" font-family="${mono}" font-size="38" font-weight="700" fill="${p.text}">${esc(value)}</text>\n`
      + `  <text x="${x}" y="112" font-family="${mono}" font-size="11" letter-spacing="2" fill="${p.muted}">${label}</text>`;
  }).join('\n  ');

  return `<svg xmlns="http://www.w3.org/2000/svg" width="960" height="200" viewBox="0 0 960 200" role="img" aria-labelledby="gs-title gs-desc">
<title id="gs-title">${esc(name)} (@${esc(login)}) — GitHub stats</title>
<desc id="gs-desc">Followers, repositories and stars from GitHub</desc>
<rect width="960" height="200" fill="${p.bg}"/>
<circle cx="900" cy="0" r="190" fill="${p.accent}" fill-opacity=".08"/>
<text x="34" y="30" font-family="${mono}" font-size="11" letter-spacing="2" fill="${p.muted}">GITHUB / LIVE</text>
<text x="34" y="94" font-family="${sans}" font-size="36" font-weight="700" fill="${p.text}">@${esc(login)}</text>
<text x="34" y="126" font-family="${sans}" font-size="15" fill="${p.muted}">${esc(bio || name)}</text>
<text x="34" y="156" font-family="${mono}" font-size="13" fill="${p.accent}">${formatCount(stats.forks)} forks · ${formatCount(stats.gists)} gists</text>
  ${metrics}
<rect x=".5" y=".5" width="959" height="199" rx="6" fill="none" stroke="${p.line}" stroke-width="1"/>
</svg>`;
}

/** Petit badge 34 px avec le nombre d'étoiles, rendu par le moteur commun. */
export function renderStatsBadge(stats, theme = 'dark') {
  return renderBadge({
    label: `${formatCount(stats.stars)} stars`,
    icon: 'star',
    accent: '#eab308',
    style: 'chip',
    animation: 'none',
    theme
  });
}
