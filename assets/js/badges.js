/**
 * Catalogue public des vignettes techniques (petits badges de README).
 *
 * Format : [catégorie, libellé, icône, couleur, style, animation, suffixe?]
 * Chaque vignette est générée en clair et en sombre dans badges/.
 */

export const BADGE_CATEGORIES = ['All', 'Languages', 'Frameworks', 'Tools', 'AI & Agents', 'Stats', 'Status', 'Licenses', 'Community', 'Static'];

const RAW = [
  // ---------------- Langages ----------------
  ['Languages', 'TypeScript', 'typescript', '#3178c6', 'chip', 'shimmer'],
  ['Languages', 'JavaScript', 'javascript', '#eab308', 'chip', 'shimmer'],
  ['Languages', 'Python', 'python', '#3776ab', 'flat', 'pulse'],
  ['Languages', 'Go', 'go', '#00add8', 'flat', 'shimmer'],
  ['Languages', 'Rust', 'rust', '#dea584', 'outline', 'wobble'],
  ['Languages', 'Java', 'openjdk', '#e76f00', 'chip', 'float'],
  ['Languages', 'Kotlin', 'kotlin', '#a97bff', 'soft', 'none'],
  ['Languages', 'C++', 'cplusplus', '#00599c', 'flat', 'shimmer'],
  ['Languages', 'C#', 'code', '#68217a', 'chip', 'none'],
  ['Languages', 'Ruby', 'ruby', '#cc342d', 'flat', 'breath'],
  ['Languages', 'PHP', 'php', '#777bb4', 'outline', 'pulse'],
  ['Languages', 'Swift', 'swift', '#f05138', 'chip', 'shimmer'],
  ['Languages', 'Shell', 'shell', '#4a9c2d', 'chip', 'spin'],
  ['Languages', 'SQL', 'sqlite', '#e38c00', 'chip', 'none'],
  ['Languages', 'HTML', 'html5', '#e34f26', 'flat', 'wobble'],
  ['Languages', 'CSS', 'css', '#1572b6', 'soft', 'shimmer'],
  ['Languages', 'Lua', 'lua', '#2c2d72', 'outline', 'none'],
  ['Languages', 'Dart', 'dart', '#0175c2', 'chip', 'float'],
  ['Languages', 'Zig', 'zig', '#f7a41d', 'outline', 'spin'],
  ['Languages', 'Elixir', 'elixir', '#6e4a9e', 'flat', 'breath'],

  // ---------------- Frameworks ----------------
  ['Frameworks', 'React', 'react', '#61dafb', 'chip', 'shimmer'],
  ['Frameworks', 'Vue', 'vuedotjs', '#42b883', 'flat', 'pulse'],
  ['Frameworks', 'Svelte', 'svelte', '#ff3e00', 'flat', 'shimmer'],
  ['Frameworks', 'Angular', 'angular', '#dd0031', 'chip', 'none'],
  ['Frameworks', 'Next.js', 'nextdotjs', '#8b949e', 'outline', 'wobble'],
  ['Frameworks', 'Nuxt', 'nuxt', '#00dc82', 'soft', 'shimmer'],
  ['Frameworks', 'Astro', 'astro', '#bc52ee', 'outline', 'float'],
  ['Frameworks', 'Django', 'django', '#0e6b4f', 'chip', 'none'],
  ['Frameworks', 'Flask', 'flask', '#4b8bbe', 'flat', 'breath'],
  ['Frameworks', 'FastAPI', 'fastapi', '#009688', 'flat', 'shimmer'],
  ['Frameworks', 'Spring', 'spring', '#6db33f', 'soft', 'pulse'],
  ['Frameworks', 'Express', 'express', '#d19a66', 'chip', 'spin'],
  ['Frameworks', 'NestJS', 'nestjs', '#e0234e', 'chip', 'shimmer'],
  ['Frameworks', 'Tailwind CSS', 'tailwindcss', '#38bdf8', 'chip', 'wobble'],
  ['Frameworks', 'Bootstrap', 'bootstrap', '#7952b3', 'flat', 'none'],
  ['Frameworks', 'Vite', 'vite', '#646cff', 'outline', 'float'],
  ['Frameworks', 'Webpack', 'webpack', '#8dd6f9', 'chip', 'shimmer'],
  ['Frameworks', 'Prisma', 'prisma', '#2d3748', 'chip', 'breath'],
  ['Frameworks', 'Turborepo', 'turborepo', '#ff1e56', 'outline', 'trace'],

  // ---------------- Outils ----------------
  ['Tools', 'Git', 'git', '#f05033', 'flat', 'shimmer'],
  ['Tools', 'Docker', 'docker', '#2496ed', 'flat', 'breath'],
  ['Tools', 'Kubernetes', 'kubernetes', '#326ce5', 'chip', 'shimmer'],
  ['Tools', 'Nginx', 'nginx', '#009639', 'chip', 'none'],
  ['Tools', 'Linux', 'linux', '#e0a800', 'chip', 'spin'],
  ['Tools', 'Node.js', 'nodedotjs', '#339933', 'flat', 'pulse'],
  ['Tools', 'npm', 'npm', '#cb3837', 'chip', 'shimmer'],
  ['Tools', 'pnpm', 'pnpm', '#f9ad00', 'soft', 'wobble'],
  ['Tools', 'PostgreSQL', 'postgresql', '#4169e1', 'flat', 'shimmer'],
  ['Tools', 'MySQL', 'mysql', '#00758f', 'chip', 'none'],
  ['Tools', 'MongoDB', 'mongodb', '#47a248', 'flat', 'float'],
  ['Tools', 'Redis', 'redis', '#dc382d', 'soft', 'shimmer'],
  ['Tools', 'GraphQL', 'graphql', '#e10098', 'outline', 'breath'],
  ['Tools', 'Terraform', 'terraform', '#7b42bc', 'outline', 'pulse'],
  ['Tools', 'GitHub', 'github', '#8b949e', 'chip', 'shimmer'],
  ['Tools', 'Gitea', 'gitea', '#609926', 'flat', 'wobble'],
  ['Tools', 'VS Code', 'code', '#007acc', 'chip', 'shimmer'],
  ['Tools', 'Figma', 'figma', '#f24e1e', 'soft', 'float'],
  ['Tools', 'Vercel', 'vercel', '#000000', 'chip', 'spin'],
  ['Tools', 'Netlify', 'netlify', '#000000', 'flat', 'pulse'],
  ['Tools', 'Supabase', 'supabase', '#3fcf8e', 'soft', 'wobble'],
  ['Tools', 'Bun', 'bun', '#000000', 'chip', 'float'],

  // ---------------- Nouveaux outils ----------------
  ['Tools', 'Deno', 'deno', '#000000', 'soft', 'float'],
  ['Tools', 'Vitest', 'vitest', '#00ff74', 'outline', 'pulse'],
  ['Tools', 'Jest', 'jest', '#c21325', 'chip', 'breath'],
  ['Tools', 'Biome', 'biome', '#60a5fa', 'soft', 'float'],
  ['Tools', 'ESLint', 'eslint', '#4b32c3', 'flat', 'trace'],
  ['Tools', 'Prettier', 'prettier', '#f7b93e', 'soft', 'wobble'],
  ['Tools', 'Storybook', 'storybook', '#ff4785', 'outline', 'float'],
  ['Tools', 'WebAssembly', 'webassembly', '#654ff0', 'chip', 'breath'],
  ['Tools', 'Elasticsearch', 'elasticsearch', '#005571', 'flat', 'pulse'],
  ['Tools', 'OpenTelemetry', 'opentelemetry', '#000000', 'outline', 'trace'],
  ['Tools', 'Grafana', 'grafana', '#f46800', 'flat', 'breath'],
  ['Tools', 'Prometheus', 'prometheus', '#e6522c', 'chip', 'pulse'],
  ['Tools', 'RabbitMQ', 'rabbitmq', '#ff6600', 'soft', 'float'],
  ['Tools', 'Kafka', 'apachekafka', '#231f20', 'outline', 'trace'],
  ['Tools', 'Sentry', 'sentry', '#362d59', 'soft', 'breath'],
  ['Tools', 'Postman', 'postman', '#ff6c37', 'chip', 'wobble'],
  ['Tools', 'Swagger', 'swagger', '#85ea2d', 'flat', 'pulse'],
  ['Tools', 'PyPI', 'pypi', '#3775a9', 'soft', 'float'],
  ['Tools', 'Homebrew', 'homebrew', '#fbb040', 'chip', 'spin'],

  // ---------------- Statistiques ----------------
  ['Stats', 'GitHub stars', 'star', '#eab308', 'flat', 'breath'],
  ['Stats', 'Forks', 'branch', '#8b5cf6', 'chip', 'float'],
  ['Stats', 'Followers', 'heart', '#ec4899', 'soft', 'pulse'],
  ['Stats', 'Contributors', 'layers', '#0ea5e9', 'chip', 'breath'],
  ['Stats', 'Releases', 'tag', '#22c55e', 'outline', 'trace'],
  ['Stats', 'Downloads', 'download', '#3b82f6', 'flat', 'wobble'],
  ['Stats', 'Commits', 'code', '#64748b', 'chip', 'spin'],
  ['Stats', 'Pull requests', 'branch', '#a855f7', 'soft', 'float'],
  ['Stats', 'Open issues', 'eye', '#f97316', 'outline', 'trace'],
  ['Stats', 'Sponsors', 'heart', '#ec4899', 'flat', 'pulse'],
  ['Stats', 'Live stats', 'chart', '#14b8a6', 'chip', 'breath'],

  // ---------------- États de build ----------------
  ['Status', 'Build pending', 'clock', '#f59e0b', 'chip', 'pulse'],
  ['Status', 'Building', 'bolt', '#0ea5e9', 'flat', 'pulse'],
  ['Status', 'Queued', 'clock', '#64748b', 'soft', 'breath'],
  ['Status', 'Running tests', 'shield', '#16a34a', 'chip', 'trace'],
  ['Status', 'Deploying', 'cloud', '#8b5cf6', 'soft', 'pulse'],
  ['Status', 'Shipped', 'rocket', '#eab308', 'flat', 'breath'],
  ['Status', 'Blocked', 'eye', '#e11d48', 'outline', 'pulse'],
  ['Status', 'Failed', 'eye', '#ef4444', 'flat', 'pulse'],
  ['Status', 'Cancelled', 'eye', '#6b7280', 'soft', 'none'],
  ['Status', 'Scheduled', 'clock', '#6366f1', 'outline', 'trace'],
  ['Status', 'Review needed', 'eye', '#a855f7', 'chip', 'breath'],
  ['Status', 'Maintenance', 'wrench', '#f59e0b', 'soft', 'pulse'],
  ['Status', 'Operational', 'check', '#22c55e', 'chip', 'pulse'],
  ['Status', 'In progress', 'bolt', '#0ea5e9', 'soft', 'pulse'],
  ['Status', 'All green', 'check', '#16a34a', 'flat', 'breath'],

  // ---------------- IA et agents ----------------
  ['AI & Agents', 'Claude Code', 'claudecode', '#d97757', 'chip', 'breath'],
  ['AI & Agents', 'Claude', 'claude', '#d97757', 'soft', 'pulse'],
  ['AI & Agents', 'Anthropic', 'anthropic', '#191919', 'outline', 'trace'],
  ['AI & Agents', 'Gemini', 'googlegemini', '#8e75b2', 'flat', 'breath'],
  ['AI & Agents', 'LangChain', 'langchain', '#7fc8ff', 'chip', 'trace'],
  ['AI & Agents', 'CrewAI', 'crewai', '#ff5a50', 'flat', 'float'],
  ['AI & Agents', 'MCP', 'cube', '#4f46e5', 'outline', 'trace'],
  ['AI & Agents', 'RAG', 'database', '#0ea5e9', 'chip', 'pulse'],
  ['AI & Agents', 'LLM', 'spark', '#8b5cf6', 'soft', 'breath'],
  ['AI & Agents', 'Agent', 'branch', '#ec4899', 'chip', 'float'],
  ['AI & Agents', 'Prompt', 'code', '#3b82f6', 'outline', 'trace'],
  ['AI & Agents', 'Skills', 'layers', '#14b8a6', 'soft', 'wobble'],
  ['AI & Agents', 'Ollama', 'ollama', '#000000', 'chip', 'float'],
  ['AI & Agents', 'Hugging Face', 'huggingface', '#ffd21e', 'flat', 'wobble'],
  ['AI & Agents', 'DeepSeek', 'deepseek', '#5786fe', 'chip', 'breath'],
  ['AI & Agents', 'Mistral', 'mistralai', '#fa520f', 'outline', 'trace'],
  ['AI & Agents', 'Cursor', 'cursor', '#000000', 'chip', 'pulse'],
  ['AI & Agents', 'Copilot', 'githubcopilot', '#000000', 'soft', 'breath'],
  ['AI & Agents', 'AI SDK', 'aisdk', '#000000', 'outline', 'trace'],

  // ---------------- Statuts ----------------
  ['Status', 'Version 1.0', 'tag', '#8b5cf6', 'chip', 'trace'],
  ['Status', 'Build passing', 'shield', '#22c55e', 'chip', 'spin'],
  ['Status', 'Tests OK', 'shield', '#16a34a', 'flat', 'trace'],
  ['Status', 'Coverage 98%', 'chart', '#0ea5e9', 'flat', 'trace'],
  ['Status', 'Open Source', 'heart', '#ec4899', 'chip', 'trace'],
  ['Status', 'Maintained', 'heart', '#22c55e', 'soft', 'trace'],
  ['Status', 'WIP', 'wrench', '#f59e0b', 'outline', 'spin'],
  ['Status', 'Beta', 'rocket', '#8b5cf6', 'outline', 'trace'],
  ['Status', 'Stable', 'shield', '#10b981', 'chip', 'none'],
  ['Status', 'New', 'spark', '#f43f5e', 'flat', 'trace'],
  ['Status', 'Deprecated', 'eye', '#6b7280', 'soft', 'none'],
  ['Status', '100% free', 'heart', '#14b8a6', 'flat', 'trace'],
  ['Status', 'No dependencies', 'cube', '#64748b', 'outline', 'trace'],
  ['Status', 'Strict types', 'code', '#3b82f6', 'chip', 'spin'],

  // ---------------- Licences ----------------
  ['Licenses', 'MIT', 'book', '#c2663f', 'chip', 'trace'],
  ['Licenses', 'Apache 2.0', 'book', '#d22128', 'flat', 'trace'],
  ['Licenses', 'GPL v3', 'book', '#a32c2c', 'soft', 'none'],
  ['Licenses', 'BSD 3-Clause', 'book', '#7d5ba6', 'outline', 'trace'],
  ['Licenses', 'MPL 2.0', 'book', '#4b9cd3', 'flat', 'trace'],
  ['Licenses', 'ISC', 'book', '#5b7c8d', 'chip', 'none'],
  ['Licenses', 'Unlicense', 'book', '#6b7280', 'outline', 'trace'],

  // ---------------- Communauté ----------------
  ['Community', 'Star this repo', 'star', '#eab308', 'flat', 'shimmer'],
  ['Community', 'Contribute', 'branch', '#8b5cf6', 'chip', 'breath'],
  ['Community', 'Documentation', 'book', '#0ea5e9', 'chip', 'none'],
  ['Community', 'Discord', 'discord', '#5865f2', 'flat', 'pulse'],
  ['Community', 'Sponsor', 'heart', '#ec4899', 'soft', 'shimmer'],
  ['Community', 'Newsletter', 'music', '#a855f7', 'outline', 'wobble'],
  ['Community', 'Changelog', 'code', '#64748b', 'chip', 'spin'],
  ['Community', 'Roadmap', 'chart', '#f59e0b', 'outline', 'float'],

  // ---------------- Statiques (liens README) ----------------
  ['Static', 'TypeScript', 'typescript', '#3178c6', 'chip', 'none', 'static'],
  ['Static', 'Go', 'go', '#00add8', 'chip', 'none', 'static'],
  ['Static', 'React', 'react', '#61dafb', 'chip', 'none', 'static'],
  ['Static', 'Docker', 'docker', '#2496ed', 'chip', 'none', 'static'],
  ['Static', 'Git', 'git', '#f05033', 'chip', 'none', 'static'],
  ['Static', 'Build passing', 'shield', '#22c55e', 'chip', 'none', 'static'],
  ['Static', 'Open Source', 'heart', '#ec4899', 'chip', 'none', 'static'],
  ['Static', 'MIT', 'book', '#c2663f', 'chip', 'none', 'static']
];

const slug = (s) => String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

export const BADGES = RAW.map(([category, label, icon, accent, style, animation, suffix = '']) => ({
  id: `${slug(label)}-${style}${suffix ? '-' + suffix : ''}`,
  label,
  category,
  config: { label, icon, accent, style, animation }
}));

export function badgeById(id) {
  return BADGES.find((b) => b.id === id) || null;
}
