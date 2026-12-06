/* Graphiques de données GitHub, rendus côté Worker puis servis en SVG. */
import {
  liveConfig, palette, fontFamily, animationClass, animationCss, iconMarkup, speedSeconds
} from './live-config.js';

export const CHART_TYPES = ['activity', 'languages', 'top-repos', 'events', 'contributors'];

const PALETTES = {
  dark: {
    bg: '#0d1117', surface: '#151b25', text: '#f3f6fa', muted: '#93a1b3',
    line: '#32322f', accent: '#e08a63', accent2: '#f3bd75'
  },
  light: {
    bg: '#fbf7f3', surface: '#ffffff', text: '#1d1b19', muted: '#6d645c',
    line: '#d4d4ce', accent: '#c2663f', accent2: '#e2a15e'
  }
};

const esc = (value) => String(value ?? '')
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
const num = (value) => String(Math.round(Number(value) * 100) / 100);

function compact(value) {
  const n = Number(value) || 0;
  if (n >= 1e6) return (n / 1e6).toFixed(1).replace(/\.0$/, '') + 'M';
  if (n >= 1e3) return (n / 1e3).toFixed(1).replace(/\.0$/, '') + 'k';
  return String(n);
}

function authHeaders(env, authenticated) {
  const headers = {
    Accept: 'application/vnd.github+json',
    'User-Agent': 'tuile-charts',
    'X-GitHub-Api-Version': '2022-11-28'
  };
  if (authenticated && env.GITHUB_TOKEN) headers.Authorization = `Bearer ${env.GITHUB_TOKEN}`;
  return headers;
}

/** Les endpoints /stats répondent 202 le temps du calcul : on réessaie 3 fois. */
async function getJSON(fetchImpl, url, headers, attempts = 3) {
  let res = null;
  for (let i = 0; i < attempts; i++) {
    res = await fetchImpl(url, { headers });
    const retryable = res.status === 202 || res.status >= 500;
    if (!retryable || i === attempts - 1) break;
    await new Promise((resolve) => setTimeout(resolve, 400 * (i + 1)));
  }
  if (!res.ok) throw new Error(`GitHub API responded ${res.status}`);
  return res.json();
}

/** Token d'abord, puis repli sur l'API publique (60 req/h) si GitHub le refuse. */
async function requestJSON(fetchImpl, path, env) {
  const token = env.GITHUB_TOKEN ? String(env.GITHUB_TOKEN) : '';
  const attempts = token ? [true, false] : [false];
  let lastError = null;
  for (const authenticated of attempts) {
    try {
      return await getJSON(fetchImpl, `https://api.github.com${path}`, authHeaders(env, authenticated));
    } catch (error) {
      lastError = error;
    }
  }
  throw lastError || new Error('GitHub API unavailable');
}

/**
 * @returns {{title: string, subtitle: string, labels: string[], values: number[]}}
 */
export async function fetchChartData({ type, user, repo, env = {}, fetchImpl = fetch }) {
  const login = String(user || '').trim().replace(/^@/, '');
  if (!/^[A-Za-z0-9-]{1,39}$/.test(login)) throw new Error('Invalid GitHub username');
  const needsRepo = ['activity', 'languages', 'contributors'].includes(type);
  const repoName = String(repo || '').trim();
  if (needsRepo && !/^[A-Za-z0-9._-]{1,100}$/.test(repoName)) throw new Error('Invalid repository name');

  if (type === 'activity') {
    let weeks = await requestJSON(fetchImpl, `/repos/${login}/${repoName}/stats/commit_activity`, env);
    if (!Array.isArray(weeks)) {
      const participation = await requestJSON(
        fetchImpl, `/repos/${login}/${repoName}/stats/participation`, env
      );
      if (participation && Array.isArray(participation.all)) {
        weeks = participation.all.map((total) => ({ total }));
      }
    }
    if (!Array.isArray(weeks)) throw new Error('Commit activity is still computing');
    return {
      title: 'Commit activity',
      subtitle: `${login}/${repoName} · last 52 weeks`,
      labels: [],
      values: weeks.map((week) => week.total || 0)
    };
  }

  if (type === 'languages') {
    const raw = await requestJSON(fetchImpl, `/repos/${login}/${repoName}/languages`, env);
    const entries = Object.entries(raw || {}).sort((a, b) => b[1] - a[1]).slice(0, 6);
    return {
      title: 'Languages',
      subtitle: `${login}/${repoName} · bytes of code`,
      labels: entries.map(([name]) => name),
      values: entries.map(([, bytes]) => bytes)
    };
  }

  if (type === 'top-repos') {
    // L'API GitHub ne propose pas de tri par étoiles sur /users/{user}/repos :
    // `sort=stars` est ignoré et renvoie l'ordre de création. On récupère donc
    // les pages de 100 repos (jusqu'à 1000) et on trie côté worker.
    const repos = [];
    for (let page = 1; page <= 10; page++) {
      const batch = await requestJSON(
        fetchImpl, `/users/${login}/repos?per_page=100&page=${page}&type=owner`, env
      );
      if (!Array.isArray(batch)) break;
      repos.push(...batch);
      if (batch.length < 100) break;
    }
    const own = repos
      .filter((r) => !r.fork)
      .sort((a, b) => (b.stargazers_count || 0) - (a.stargazers_count || 0))
      .slice(0, 5);
    return {
      title: 'Top repositories',
      subtitle: `@${login} · stars`,
      labels: own.map((r) => r.name),
      values: own.map((r) => r.stargazers_count || 0)
    };
  }

  if (type === 'events') {
    const events = await requestJSON(fetchImpl, `/users/${login}/events/public?per_page=100`, env);
    const values = new Array(14).fill(0);
    const dayIndex = (date) => Math.floor(Date.UTC(
      date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()
    ) / 86400000);
    const today = dayIndex(new Date());
    for (const event of Array.isArray(events) ? events : []) {
      const days = today - dayIndex(new Date(event.created_at));
      if (days >= 0 && days < 14) values[13 - days]++;
    }
    return { title: 'Public activity', subtitle: `@${login} · last 14 days`, labels: [], values };
  }

  if (type === 'contributors') {
    const people = await requestJSON(fetchImpl, `/repos/${login}/${repoName}/contributors?per_page=8`, env);
    const list = Array.isArray(people) ? people : [];
    return {
      title: 'Contributors',
      subtitle: `${login}/${repoName} · commits`,
      labels: list.map((c) => c.login),
      values: list.map((c) => c.contributions || 0)
    };
  }

  throw new Error('Unknown chart type');
}

/** Rendu 960 × 200 : barres verticales (séries) ou horizontales (classements). */
export function renderChart(type, data, theme = 'dark', meta = {}) {
  const conf = meta.config || liveConfig(new URLSearchParams());
  const p = palette(PALETTES[theme] || PALETTES.dark, conf);
  const sans = fontFamily(conf.font);
  const motion = animationCss('gc', conf);
  if (conf.animation === 'shimmer') {
    motion.splice(motion.findIndex((rule) => rule.includes('prefers-reduced-motion')), 0,
      '@keyframes gc-sweep{to{transform:translateX(1920px)}}');
  }
  const css = `<style>${motion.join('')}</style>`;
  const anim = animationClass('gc', conf);
  const animAttr = anim ? ` class="${anim}"` : '';
  const frameAttr = conf.animation === 'trace' ? animAttr : '';
  const values = Array.isArray(data.values) ? data.values : [];
  const labels = Array.isArray(data.labels) ? data.labels : [];
  const colors = [p.accent, p.accent2, '#38bdf8', '#a78bfa', '#f472b6', '#34d399'];
  const horizontal = ['languages', 'top-repos', 'contributors'].includes(type);
  const style = meta.style || 'bars';
  const donut = style === 'donut' && horizontal && values.length > 0;
  const stacked = style === 'stacked' && horizontal && values.length > 0;
  const waterfall = style === 'waterfall' && horizontal && values.length > 0;
  const line = style === 'line' && !horizontal && values.length > 1;
  const area = style === 'area' && !horizontal && values.length > 1;
  const mono = "ui-monospace,SFMono-Regular,Menlo,Consolas,'Liberation Mono',monospace";
  const max = Math.max(1, ...values);
  const truncate = (value, limit) => {
    const text = String(value || '');
    if (text.length <= limit) return text;
    const cut = text.slice(0, limit - 1);
    const space = cut.lastIndexOf(' ');
    return (space > limit / 2 ? cut.slice(0, space) : cut).trimEnd() + '…';
  };

  let defs = '';
  if (area) {
    defs = `<linearGradient id="gc-area" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${p.accent}" stop-opacity=".45"/><stop offset="1" stop-color="${p.accent}" stop-opacity=".02"/></linearGradient>`;
  }
  if (conf.animation === 'shimmer') {
    defs += '<linearGradient id="gc-shine" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".3"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>';
  }

  let body;
  if (donut) {
    const total = values.reduce((a, b) => a + b, 0) || 1;
    const r = 36;
    const cx = 82;
    const cy = 124;
    const circumference = 2 * Math.PI * r;
    let offset = 0;
    const segments = values.map((value, i) => {
      const length = circumference * value / total;
      const dash = `${num(length)} ${num(circumference - length)}`;
      const arc = `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${colors[i % colors.length]}" stroke-width="15" stroke-dasharray="${dash}" stroke-dashoffset="${num(-offset)}" transform="rotate(-90 ${cx} ${cy})"/>`;
      offset += length;
      return arc;
    }).join('');
    const shown = values.slice(0, 6);
    const legend = shown.map((value, i) => {
      const y = cy + (i - (shown.length - 1) / 2) * 18;
      const raw = value / total * 100;
      const pct = raw > 0 && raw < 1 ? '&lt;1' : String(Math.round(raw));
      return `<circle cx="160" cy="${num(y)}" r="4.5" fill="${colors[i % colors.length]}"/>`
        + `<text x="174" y="${num(y + 4)}" font-family="${mono}" font-size="12" fill="${p.text}">${esc(String(labels[i] || '').slice(0, 18))} · ${pct}%</text>`;
    }).join('\n  ');
    const summary = `<text x="916" y="120" text-anchor="end" font-family="${mono}" font-size="34" font-weight="700" fill="${p.accent}">${compact(total)}</text>`
      + `<text x="916" y="146" text-anchor="end" font-family="${mono}" font-size="11" letter-spacing="2" fill="${p.muted}">TOTAL</text>`;
    body = `<rect x="24" y="72" width="912" height="104" rx="12" fill="${p.surface}" stroke="${p.line}"/>\n  ${segments}\n  ${legend}\n  ${summary}`;
  } else if (waterfall) {
    const items = values.map((value, i) => ({ value, label: labels[i] || '' }))
      .sort((a, b) => b.value - a.value).slice(0, 5);
    const maxValue = Math.max(1, ...items.map((item) => item.value));
    const slot = 880 / Math.max(1, items.length);
    const width = Math.min(84, slot - 20);
    let previousY = null;
    const bars = items.map((item, i) => {
      const height = Math.max(3, Math.round(80 * item.value / maxValue));
      const x = 40 + i * slot + (slot - width) / 2;
      const y = 160 - height;
      const link = previousY === null ? '' : `<line x1="${num(x - slot + (slot - width) / 2 + width)}" y1="${num(previousY)}" x2="${num(x)}" y2="${y}" stroke="${p.line}" stroke-dasharray="3 4"/>`;
      previousY = y;
      return link
        + `<rect x="${num(x)}" y="${y}" width="${num(width)}" height="${height}" rx="4" fill="${colors[i % colors.length]}"/>`
        + `<text x="${num(x + width / 2)}" y="182" text-anchor="middle" font-family="${mono}" font-size="11" fill="${p.muted}">${esc(String(item.label).slice(0, 14))}</text>`
        + `<text x="${num(x + width / 2)}" y="${y - 8}" text-anchor="middle" font-family="${mono}" font-size="12" font-weight="700" fill="${p.text}">${compact(item.value)}</text>`;
    }).join('\n  ');
    body = `<line x1="40" y1="161" x2="920" y2="161" stroke="${p.line}"/>\n  ${bars}`;
  } else if (stacked) {
    const total = values.reduce((a, b) => a + b, 0) || 1;
    let x = 34;
    const segments = values.slice(0, 6).map((value, i) => {
      const w = Math.round(892 * value / total);
      const rect = `<rect x="${num(x)}" y="92" width="${w}" height="24" fill="${colors[i % colors.length]}"/>`;
      x += w;
      return rect;
    }).join('');
    const legend = values.slice(0, 6).map((value, i) => {
      const lx = 34 + (i % 3) * 300;
      const ly = 140 + Math.floor(i / 3) * 22;
      return `<circle cx="${lx}" cy="${ly}" r="5" fill="${colors[i % colors.length]}"/>`
        + `<text x="${lx + 12}" y="${ly + 4}" font-family="${mono}" font-size="11" fill="${p.text}">${esc(String(labels[i] || '').slice(0, 14))} · ${compact(value)}</text>`;
    }).join('\n  ');
    body = `${segments}\n  ${legend}`;
  } else if (line || area) {
    const points = values.map((value, i) => {
      const x = 40 + i * 880 / (values.length - 1);
      const y = 165 - 80 * value / max;
      return [num(x), num(y)];
    });
    const poly = points.map(([x, y]) => `${x},${y}`).join(' ');
    const dots = points.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3" fill="${p.accent2}"/>`).join('');
    const fill = area ? 'url(#gc-area)' : p.accent;
    const opacity = area ? '' : ' fill-opacity=".14"';
    body = `<path d="M40,170 L${poly} L920,170 Z" fill="${fill}"${opacity}/>`
      + `<polyline points="${poly}" fill="none" stroke="${p.accent}" stroke-width="2.5" stroke-linejoin="round"/>`
      + dots;
  } else if (horizontal) {
    body = values.slice(0, 6).map((value, i) => {
      const y = 84 + i * 18;
      const w = Math.round(500 * value / max);
      return `<text x="34" y="${y + 9}" font-family="${mono}" font-size="12" fill="${p.text}">${esc(String(labels[i] || '').slice(0, 18))}</text>`
        + `<rect x="230" y="${y}" width="${w}" height="11" rx="4" fill="${colors[i % colors.length]}"/>`
        + `<text x="${230 + w + 8}" y="${y + 9}" font-family="${mono}" font-size="11" fill="${p.muted}">${compact(value)}</text>`;
    }).join('\n  ');
  } else {
    const slot = 880 / Math.max(1, values.length);
    const width = Math.max(3, slot - 3);
    const bars = values.map((value, i) => {
      const height = Math.max(2, Math.round(80 * value / max));
      return `<rect x="${num(40 + i * slot)}" y="${172 - height}" width="${num(width)}" height="${height}" rx="2" fill="${i % 2 ? p.accent2 : p.accent}"/>`;
    }).join('');
    body = `<line x1="40" y1="173" x2="920" y2="173" stroke="${p.line}"/>\n  ${bars}`;
  }

  const subtitle = truncate(conf.subtitle || data.subtitle || `${meta.user || ''}${meta.repo ? '/' + meta.repo : ''}`, 70);
  const title = conf.title || data.title;
  const iconSvg = iconMarkup(conf, 920, 96, 30, p.accent);
  const icon = iconSvg && anim ? `<g${animAttr}>${iconSvg}</g>` : iconSvg;
  const sweep = conf.animation === 'shimmer'
    ? `<rect x="-960" y="0" width="960" height="200" fill="url(#gc-shine)"${animAttr} style="animation:gc-sweep ${speedSeconds(conf, 3)}s linear infinite"/>`
    : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" width="960" height="200" viewBox="0 0 960 200" role="img" aria-labelledby="gc-title gc-desc">
<title id="gc-title">${esc(title)}</title>
<desc id="gc-desc">${esc(subtitle)}</desc>
<defs>${defs}</defs>
${css}
<rect width="960" height="200" fill="${p.bg}"/>
<circle cx="930" cy="0" r="170" fill="${p.accent}" fill-opacity=".07"${animAttr}/>
${icon}
<text x="34" y="36" font-family="${sans}" font-size="22" font-weight="700" fill="${p.text}">${esc(title)}</text>
<text x="34" y="60" font-family="${sans}" font-size="13" fill="${p.muted}">${esc(subtitle)}</text>
<text x="926" y="36" text-anchor="end" font-family="${mono}" font-size="11" letter-spacing="2" fill="${p.muted}">GITHUB / ${style.toUpperCase().slice(0, 12)}</text>
  ${body}
${sweep}
<rect x=".5" y=".5" width="959" height="199" rx="6" fill="none" stroke="${p.line}" stroke-width="1"${frameAttr}/>
</svg>`;
}
