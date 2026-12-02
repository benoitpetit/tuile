/**
 * Extrait les tracés des logos officiels depuis simple-icons.
 * Le résultat est commité dans assets/js/brand-icons.js : le site reste
 * statique et ne dépend d'aucun CDN à l'exécution.
 *
 *   npm run icons
 */
import { writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as si from 'simple-icons';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');

// Logos réellement utilisés dans les catalogues (vignettes + en-têtes).
const slugs = [
  'typescript', 'javascript', 'python', 'go', 'rust', 'openjdk', 'kotlin',
  'c', 'cplusplus', 'ruby', 'php', 'swift', 'shell', 'sqlite', 'html5', 'css',
  'lua', 'dart', 'zig', 'elixir',
  'react', 'vuedotjs', 'svelte', 'angular', 'nextdotjs', 'nuxt', 'astro',
  'django', 'flask', 'fastapi', 'spring', 'express', 'nestjs', 'tailwindcss',
  'bootstrap', 'vite', 'webpack',
  'git', 'docker', 'kubernetes', 'nginx', 'linux', 'nodedotjs', 'npm', 'pnpm',
  'postgresql', 'mysql', 'mongodb', 'redis', 'graphql', 'terraform',
  'github', 'gitea', 'figma', 'discord', 'gitlab', 'codeberg',
  'vercel', 'supabase', 'netlify', 'prisma', 'bun', 'turborepo',

  // AI et agents
  'claude', 'claudecode', 'anthropic', 'googlegemini', 'langchain', 'crewai',
  'huggingface', 'ollama', 'deepseek', 'mistralai', 'cursor', 'windsurf',
  'githubcopilot', 'aisdk', 'metaai', 'braintrust',

  // Outils de développement
  'deno', 'vitest', 'jest', 'biome', 'eslint', 'prettier', 'storybook',
  'webassembly', 'elasticsearch', 'opentelemetry', 'grafana', 'prometheus',
  'rabbitmq', 'apachekafka', 'sentry', 'postman', 'swagger', 'pypi', 'homebrew',

  // Nouvelles langues, frameworks et outils
  'gleam', 'ocaml', 'markdown', 'yaml', 'json', 'solid', 'qwik', 'remix',
  'githubactions', 'cloudflarepages', 'sqlite',

  // Dons et paiements (CB absente de simple-icons ; Visa/Mastercard couvrent la carte)
  'paypal', 'liberapay', 'opencollective', 'githubsponsors', 'polars',
  'stripe', 'visa', 'mastercard', 'applepay', 'googlepay', 'venmo',
  'cashapp', 'alipay', 'payoneer', 'wise', 'revolut', 'bitcoin', 'monero',

  // Extensions du catalogue
  'c', 'haskell', 'julia', 'r', 'nim', 'perl', 'erlang', 'fsharp', 'crystal',
  'solidity', 'laravel', 'rubyonrails', 'flutter', 'dotnet', 'htmx', 'cloudflare',
  'jenkins', 'circleci', 'helm', 'ansible', 'neovim', 'obsidian', 'vllm', 'qwen',
  'perplexity', 'openrouter', 'pydantic',

  // Réseaux sociaux (LinkedIn retiré de simple-icons pour des raisons de marque)
  'x', 'mastodon', 'bluesky', 'facebook', 'tiktok', 'instagram', 'youtube',
  'threads', 'twitch', 'reddit', 'whatsapp', 'telegram', 'snapchat', 'pinterest',
  'dribbble', 'behance', 'medium', 'kofi', 'buymeacoffee', 'patreon', 'substack',
  'rss', 'tumblr', 'vk', 'wechat'
];

const out = {};
for (const slug of slugs) {
  const key = 'si' + slug[0].toUpperCase() + slug.slice(1);
  const icon = si[key];
  if (!icon) {
    console.warn(`! logo introuvable : ${slug}`);
    continue;
  }
  out[slug] = { title: icon.title, hex: '#' + icon.hex, path: icon.path };
}

const content = `/**
 * Logos officiels extraits de simple-icons (${si.version ?? '16.x'}).
 * Généré par scripts/generate-icons.mjs — ne pas éditer à la main.
 */
export const BRAND_ICONS = ${JSON.stringify(out, null, 2)};
`;
await writeFile(resolve(root, 'assets/js/brand-icons.js'), content, 'utf8');
console.log(`${Object.keys(out).length} logos écrits dans assets/js/brand-icons.js`);
