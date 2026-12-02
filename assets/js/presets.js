/**
 * Catalogue public de tuiles.
 *
 * Chaque entrée est générée en clair et en sombre dans tiles/ par
 * `npm run presets`. Les fichiers sont publics : leur URL peut être collée
 * directement dans un README (GitHub, Gitea, GitLab…).
 *
 * Format d'une ligne :
 * [catégorie, nom, style, icône, palette, titre, sous-titre, animation, tags?, puces?, progression?]
 */

export const CATEGORIES = ['All', 'Projects', 'Technologies', 'AI & Agents', 'Status', 'Data', 'Community', 'Social', 'Donations', 'Quotes'];

export const PALETTES = {
  clay: ['#c2663f', '#e2a15e'],
  amber: ['#b45309', '#fbbf24'],
  emerald: ['#059669', '#6ee7b7'],
  sky: ['#0284c7', '#7dd3fc'],
  violet: ['#7c3aed', '#c4b5fd'],
  rose: ['#e11d48', '#fda4af'],
  slate: ['#475569', '#94a3b8'],
  gold: ['#a16207', '#fcd34d'],
  indigo: ['#4f46e5', '#818cf8'],
  teal: ['#0d9488', '#5eead4'],
  cyan: ['#0891b2', '#67e8f9'],
  lime: ['#65a30d', '#bef264'],
  fuchsia: ['#c026d3', '#f0abfc'],
  stone: ['#57534e', '#d6d3d1']
};

export const STYLE_LABELS = {
  solstice: 'Gradient and highlights',
  terminal: 'Terminal window',
  neon: 'Neon halo',
  paper: 'Minimal paper',
  stack: 'Stacked chips',
  orbit: 'Animated orbit',
  progress: 'Progress bar',
  bars: 'Activity bars',
  trace: 'Traced outline',
  agent: 'AI agent and tools',
  metrics: 'Score and activity',
  status: 'Build or deploy state',
  spark: 'Sparkline panel',
  heatmap: 'Contribution grid'
};

const RAW = [
  // ---------------- Projets ----------------
  ['Projects', 'tuile', 'terminal', 'code', 'indigo', 'tuile', 'SVG badges and header tiles for READMEs', 'scan'],
  ['Projects', 'Studio', 'solstice', 'tile', 'clay', 'Studio', 'Nice things, made with care', 'shimmer'],
  ['Projects', 'Aurora', 'solstice', 'spark', 'violet', 'Aurora', 'A little light in the terminal', 'float'],
  ['Projects', 'Forge', 'solstice', 'bolt', 'amber', 'Forge', 'Build, test, forge, repeat', 'shimmer'],
  ['Projects', 'Nova', 'orbit', 'rocket', 'sky', 'Nova', 'A project that runs smoothly', 'orbit'],
  ['Projects', 'Pixel', 'neon', 'spark', 'rose', 'Pixel', 'Let your project shine', 'pulse'],
  ['Projects', 'Paper', 'paper', 'book', 'slate', 'Marginal notes', 'Ideas, paper and a bit of time', 'float'],
  ['Projects', 'Console', 'terminal', 'terminal', 'emerald', 'npm run dev', 'Everything starts here.', 'scan'],
  ['Projects', 'Horizon', 'solstice', 'globe', 'sky', 'Horizon', 'Built for the web', 'float'],
  ['Projects', 'Mini', 'paper', 'tile', 'clay', 'Mini', 'Small, but well thought out', 'float'],
  ['Projects', 'Halo', 'neon', 'star', 'violet', 'Halo', 'A glow above the code', 'pulse'],
  ['Projects', 'Module', 'stack', 'cube', 'slate', 'Modular', 'Simple, solid building blocks', 'float', [], ['core', 'api', 'ui']],
  ['Projects', 'Crono', 'progress', 'chart', 'amber', 'Progress', 'Version 1.0 is coming', 'pulse', [], [], 72],
  ['Projects', 'Screen', 'terminal', 'code', 'sky', 'write(code)', 'Read, write, repeat', 'scan'],
  ['Projects', 'Garden', 'solstice', 'heart', 'emerald', 'Garden', 'Grows good ideas', 'shimmer'],
  ['Projects', 'Summit', 'orbit', 'star', 'gold', 'Summit', 'Always a little higher', 'orbit'],
  ['Projects', 'Silence', 'paper', 'eye', 'slate', 'Silence', 'Less noise, more meaning', 'none'],

  // ---------------- Technologies ----------------
  ['Technologies', 'React', 'stack', 'react', 'sky', 'React', 'Modern interfaces, component by component', 'float', ['js', 'ui'], ['React', 'JS', 'CSS']],
  ['Technologies', 'Vue', 'stack', 'vuedotjs', 'emerald', 'Vue', 'The progressive framework', 'float', ['js', 'ui'], ['Vue', 'TS', 'Vite']],
  ['Technologies', 'Svelte', 'stack', 'svelte', 'rose', 'Svelte', 'Less code, more result', 'float', ['js', 'ui'], ['Svelte', 'JS']],
  ['Technologies', 'TypeScript', 'terminal', 'typescript', 'sky', 'tsc --strict', 'Types as a safety net', 'scan', ['js', 'types']],
  ['Technologies', 'Python', 'solstice', 'python', 'amber', 'Python', 'Simple, readable, effective', 'shimmer', ['language']],
  ['Technologies', 'Rust', 'neon', 'rust', 'clay', 'Rust', 'Safe, fast, no compromises', 'pulse', ['language']],
  ['Technologies', 'Go', 'orbit', 'go', 'sky', 'Go', 'Concise and concurrent', 'orbit', ['language']],
  ['Technologies', 'Node', 'stack', 'nodedotjs', 'emerald', 'Node.js', 'JavaScript everywhere', 'float', ['js', 'runtime'], ['Node', 'npm']],
  ['Technologies', 'Docker', 'stack', 'docker', 'sky', 'Docker', 'It works in my container', 'float', ['devops'], ['Docker', 'Compose']],
  ['Technologies', 'Kubernetes', 'orbit', 'kubernetes', 'sky', 'Kubernetes', 'Orchestrates it all', 'orbit', ['devops']],
  ['Technologies', 'PostgreSQL', 'stack', 'postgresql', 'violet', 'PostgreSQL', 'A solid database', 'float', ['data'], ['SQL', 'PG']],
  ['Technologies', 'GraphQL', 'neon', 'graphql', 'rose', 'GraphQL', 'Ask for exactly what you need', 'pulse', ['api']],
  ['Technologies', 'Tailwind', 'solstice', 'tailwindcss', 'sky', 'Tailwind CSS', 'Styling at your fingertips', 'float', ['css', 'ui']],
  ['Technologies', 'Git', 'terminal', 'git', 'clay', 'git commit -m', 'A story in every line', 'scan', ['tool']],
  ['Technologies', 'Linux', 'terminal', 'linux', 'slate', 'linux', 'Everything is a file', 'scan', ['tool']],
  ['Technologies', 'Web', 'solstice', 'globe', 'violet', 'The Web', 'Open to everyone', 'shimmer', ['web']],
  ['Technologies', 'Vercel', 'stack', 'vercel', 'slate', 'Vercel', 'Ship from the edge', 'float', ['web', 'devops'], ['React', 'Edge', 'CI']],
  ['Technologies', 'Supabase', 'orbit', 'supabase', 'emerald', 'Supabase', 'The open source backend', 'orbit', ['data'], [], 82],
  ['Technologies', 'Prisma', 'terminal', 'prisma', 'slate', 'prisma generate', 'Types all the way down', 'scan', ['data', 'types']],
  ['Technologies', 'Bun', 'terminal', 'bun', 'slate', 'bun run dev', 'Fast by default', 'blink', ['js', 'runtime']],

  // ---------------- Statuts ----------------
  ['Status', 'Build Passing', 'terminal', 'terminal', 'emerald', 'build: passing', '0 errors, 0 warnings', 'blink', ['ci']],
  ['Status', 'Tests OK', 'stack', 'shield', 'emerald', 'All tests pass', 'Verified on every commit', 'float', ['ci', 'tests'], ['tests', '100%']],
  ['Status', 'Coverage', 'progress', 'chart', 'emerald', 'Coverage', '98% of the code tested', 'shimmer', ['tests'], [], 98],
  ['Status', 'Version', 'paper', 'tile', 'sky', 'Version 2.4', 'A clean, documented release', 'float', ['release']],
  ['Status', 'MIT License', 'paper', 'book', 'clay', 'MIT License', 'Free to use, modify and share', 'float', ['license']],
  ['Status', 'Maintained', 'progress', 'heart', 'emerald', 'Maintained', 'The project is actively maintained', 'shimmer', ['status'], [], 100],
  ['Status', 'WIP', 'progress', 'bolt', 'amber', 'Work in progress', 'Still a bit of polish', 'shimmer', ['status'], [], 35],
  ['Status', 'Beta', 'progress', 'rocket', 'violet', 'Beta', 'Open to feedback', 'pulse', ['status'], [], 60],
  ['Status', 'Stable', 'orbit', 'shield', 'emerald', 'Stable', 'Ready for production', 'orbit', ['status']],
  ['Status', 'Open Source', 'progress', 'heart', 'rose', 'Open Source', 'Open code, MIT license', 'shimmer', ['free'], [], 100],
  ['Status', 'No dependencies', 'stack', 'cube', 'slate', 'Zero dependencies', 'Just the browser', 'float', ['free'], ['0', 'deps']],
  ['Status', 'Typed', 'stack', 'code', 'sky', 'Strict types', 'Compiler safety', 'float', ['types'], ['TS', 'strict']],
  ['Status', 'Free', 'solstice', 'heart', 'gold', 'Free', 'No account, no payment', 'shimmer', ['free']],
  ['Status', 'Open', 'neon', 'shield', 'emerald', 'Open', 'Made to be remixed', 'pulse', ['free']],
  ['Status', 'New', 'solstice', 'spark', 'rose', 'New', 'Fresh out of the oven', 'float', ['status']],
  ['Status', 'Deprecated', 'paper', 'eye', 'slate', 'Deprecated', 'See the next version', 'none', ['status']],

  // ---------------- Communauté ----------------
  ['Community', 'Star', 'solstice', 'star', 'gold', 'Star this repo', 'One click, and it motivates me', 'shimmer', ['github']],
  ['Community', 'Contribute', 'orbit', 'branch', 'violet', 'Contribute', 'PRs are welcome', 'orbit', ['github']],
  ['Community', 'Discord', 'neon', 'globe', 'violet', 'Discord', 'Let\'s talk together', 'pulse', ['chat']],
  ['Community', 'Documentation', 'paper', 'book', 'sky', 'Documentation', 'Everything is explained there', 'float', ['docs']],
  ['Community', 'Guide', 'paper', 'book', 'clay', 'Getting started', 'From zero to ready in five minutes', 'float', ['docs']],
  ['Community', 'Changelog', 'terminal', 'code', 'slate', 'changelog', 'What changed, simply', 'scan', ['docs']],
  ['Community', 'Roadmap', 'progress', 'chart', 'amber', 'Roadmap', 'The next part of the journey', 'shimmer', ['github'], [], 65],
  ['Community', 'Sponsor', 'solstice', 'heart', 'rose', 'Sponsor', 'Support the project', 'shimmer', ['github']],
  ['Community', 'Discussions', 'stack', 'globe', 'sky', 'Discussions', 'A question? Come say hello', 'float', ['chat'], ['issues', 'talk']],
  ['Community', 'Newsletter', 'solstice', 'music', 'violet', 'Newsletter', 'News, not noise', 'float', ['contact']],
  ['Community', 'Follow', 'orbit', 'eye', 'clay', 'Follow me', 'The rest of the adventures', 'orbit', ['contact']],
  ['Community', 'Contact', 'paper', 'heart', 'emerald', 'Contact me', 'A message and we talk', 'float', ['contact']],

  // ---------------- Citations ----------------
  ['Quotes', 'Made with love', 'solstice', 'heart', 'rose', 'Made with love', 'And a lot of coffee', 'shimmer', ['fun']],
  ['Quotes', 'Less but better', 'paper', 'spark', 'slate', 'Less but better', 'Fewer options, more quality', 'float', ['fun']],
  ['Quotes', 'Local', 'terminal', 'terminal', 'emerald', 'It works locally', 'Cross my heart', 'scan', ['fun']],
  ['Quotes', 'Ship it', 'neon', 'rocket', 'amber', 'Ship it', 'Ship it and see what happens', 'pulse', ['fun']],
  ['Quotes', 'Simple', 'solstice', 'bolt', 'sky', 'Simple and fast', 'No magic, just code', 'shimmer', ['fun']],
  ['Quotes', 'No bugs', 'stack', 'shield', 'emerald', 'No bugs', 'Just surprises', 'float', ['fun'], ['0', 'bugs']],
  ['Quotes', 'Coffee', 'solstice', 'heart', 'clay', 'Coffee required', 'The real engine of the project', 'float', ['fun']],
  ['Quotes', 'For the web', 'orbit', 'globe', 'violet', 'Built for the Web', 'Open, light, lasting', 'orbit', ['fun']],
  ['Quotes', 'Open by default', 'neon', 'eye', 'emerald', 'Open by default', 'Nothing to hide', 'pulse', ['fun']],
  ['Quotes', 'Small but mighty', 'progress', 'bolt', 'gold', 'Small but mighty', '88% power, 0% fat', 'pulse', ['fun'], [], 88],
  ['Quotes', 'Unpretentious', 'paper', 'tile', 'slate', 'Unpretentious', 'Just a tile, simply', 'float', ['fun']],
  ['Quotes', 'Still in dev', 'terminal', 'code', 'amber', 'Still in dev', 'Never quite finished', 'scan', ['fun']],

  // ---------------- IA et agents ----------------
  ['AI & Agents', 'Agent', 'agent', 'spark', 'violet', 'AI Agent', 'Reasoning, tools and memory', 'trace', ['ai', 'agent'], ['tools', 'memory', 'api']],
  ['AI & Agents', 'Claude Code', 'agent', 'claudecode', 'clay', 'Claude Code', 'An agent inside your terminal', 'pulse', ['ai', 'agent', 'coding'], ['read', 'edit', 'run']],
  ['AI & Agents', 'MCP Server', 'agent', 'cube', 'sky', 'MCP Server', 'Tools and context, connected', 'orbit', ['ai', 'mcp'], ['resources', 'tools', 'prompts']],
  ['AI & Agents', 'Multi-agent', 'agent', 'crewai', 'rose', 'Multi-agent', 'Specialists working together', 'trace', ['ai', 'agent'], ['plan', 'research', 'build']],
  ['AI & Agents', 'Gemini', 'agent', 'googlegemini', 'violet', 'Gemini', 'Multimodal by design', 'pulse', ['ai', 'model'], ['text', 'image', 'code']],
  ['AI & Agents', 'LangChain', 'stack', 'langchain', 'emerald', 'LangChain', 'Compose LLM applications', 'float', ['ai', 'framework'], ['chains', 'agents', 'tools']],
  ['AI & Agents', 'RAG', 'orbit', 'cube', 'sky', 'RAG pipeline', 'Retrieve, augment, generate', 'orbit', ['ai', 'rag'], [], 88],
  ['AI & Agents', 'Evals', 'metrics', 'chart', 'emerald', 'Evaluations', 'Results you can measure', 'pulse', ['ai', 'evals'], ['accuracy'], 94],
  ['AI & Agents', 'Latency', 'metrics', 'bolt', 'amber', 'Latency', 'Fast enough to feel instant', 'float', ['ai', 'perf'], ['p95'], 82],
  ['AI & Agents', 'Local LLM', 'terminal', 'ollama', 'slate', 'ollama run', 'Models on your machine', 'scan', ['ai', 'local']],
  ['AI & Agents', 'Hugging Face', 'stack', 'huggingface', 'gold', 'Hugging Face', 'Models, datasets and spaces', 'float', ['ai', 'models'], ['models', 'datasets']],
  ['AI & Agents', 'Prompts', 'paper', 'spark', 'violet', 'Prompt engineering', 'Words are the interface', 'float', ['ai', 'prompt']],
  ['AI & Agents', 'Agent Skills', 'stack', 'layers', 'indigo', 'Agent skills', 'Reusable capabilities', 'float', ['ai', 'skills'], ['read', 'write', 'search']],
  ['AI & Agents', 'Guardrails', 'trace', 'shield', 'emerald', 'Guardrails', 'Safe by construction', 'trace', ['ai', 'safety']],
  ['AI & Agents', 'DeepSeek', 'neon', 'deepseek', 'sky', 'DeepSeek', 'Reasoning at speed', 'pulse', ['ai', 'model']],
  ['AI & Agents', 'Mistral', 'solstice', 'mistralai', 'amber', 'Mistral AI', 'Open weights, open ideas', 'shimmer', ['ai', 'model']],

  // ---------------- États de build ----------------
  ['Status', 'Build pending', 'status', 'clock', 'amber', 'Build pending', 'Waiting in the queue', 'pulse', ['ci', 'queue'], ['queued', 'build', 'test', 'deploy'], 15],
  ['Status', 'Building', 'status', 'bolt', 'sky', 'Building', 'Compiling and bundling', 'blink', ['ci', 'build'], ['install', 'build', 'test', 'ship'], 45],
  ['Status', 'Running tests', 'status', 'shield', 'emerald', 'Tests running', 'Checking every commit', 'pulse', ['ci', 'tests'], ['lint', 'unit', 'e2e', 'done'], 68],
  ['Status', 'Deploying', 'status', 'cloud', 'violet', 'Deploying', 'Shipping to the edge', 'shimmer', ['ci', 'deploy'], ['build', 'push', 'live'], 85],
  ['Status', 'All systems go', 'status', 'check', 'emerald', 'All systems go', 'Everything is green', 'pulse', ['ci', 'status'], ['build', 'tests', 'deploy'], 100],
  ['Status', 'Shipped', 'status', 'rocket', 'gold', 'Shipped', 'Version 2.4 is live', 'pulse', ['release', 'ci'], ['tag', 'release', 'live'], 100],
  ['Status', 'Maintenance', 'status', 'wrench', 'amber', 'Maintenance', 'A short pause, back soon', 'blink', ['status'], ['pause', 'upgrade', 'resume'], 30],

  // ---------------- Données et tableaux de bord ----------------
  ['Data', 'Analytics', 'metrics', 'chart', 'sky', 'Analytics', 'Numbers that guide the work', 'pulse', ['data', 'charts'], ['sessions'], 64],
  ['Data', 'Growth', 'metrics', 'chart', 'emerald', 'Growth', 'Steady progress, week after week', 'float', ['data', 'charts'], ['mrr'], 82],
  ['Data', 'Traffic', 'bars', 'globe', 'violet', 'Traffic', 'Visitors over time', 'float', ['data', 'web']],
  ['Data', 'Dashboard', 'status', 'database', 'slate', 'Dashboard', 'Everything at a glance', 'blink', ['data', 'status'], ['live', 'sync', 'ready'], 100],
  ['Data', 'Benchmark', 'metrics', 'bolt', 'amber', 'Benchmark', 'Measured, not guessed', 'pulse', ['data', 'tests'], ['score'], 91],
  ['Data', 'Overview', 'trace', 'layers', 'clay', 'Overview', 'A clear view of the project', 'trace', ['data']],
  ['Data', 'Stars', 'solstice', 'star', 'gold', 'Stars', 'The community is watching', 'shimmer', ['data', 'github']],
  ['Data', 'Latency', 'metrics', 'clock', 'rose', 'Latency', 'Fast where it counts', 'pulse', ['data', 'perf'], ['p95'], 42],

  // ---------------- Nouveaux modèles par catégorie ----------------
  ['Data', 'Sparkline', 'bars', 'chart', 'emerald', 'Sparkline', 'Activity at a glance', 'float', ['data', 'charts']],
  ['Data', 'Report', 'metrics', 'book', 'sky', 'Report', 'Numbers worth reading', 'pulse', ['data'], ['pages'], 76],
  ['Data', 'Uptime', 'status', 'shield', 'emerald', 'Uptime', 'Available when it matters', 'blink', ['data', 'status'], ['live', 'check'], 100],
  ['Data', 'Query', 'terminal', 'database', 'violet', 'SELECT * FROM data', 'Ask, then answer', 'scan', ['data', 'sql']],
  ['Data', 'Export', 'progress', 'download', 'amber', 'Export', 'Ready to share', 'shimmer', ['data'], [], 88],
  ['Data', 'Dashboard light', 'solstice', 'layers', 'clay', 'Dashboard', 'A softer view of the numbers', 'shimmer', ['data']],

  ['Projects', 'CLI tool', 'terminal', 'terminal', 'emerald', 'my-cli --help', 'A small tool, well made', 'scan', ['cli']],
  ['Projects', 'Library', 'paper', 'book', 'slate', 'Library', 'Code you can build on', 'float', ['library']],
  ['Projects', 'API service', 'solstice', 'cloud', 'sky', 'API service', 'Fast, typed and documented', 'float', ['api']],
  ['Projects', 'Docs site', 'neon', 'book', 'violet', 'Docs site', 'Answers before questions', 'pulse', ['docs']],
  ['Projects', 'Starter kit', 'stack', 'cube', 'amber', 'Starter kit', 'From zero to shipping', 'float', ['starter'], ['cli', 'ci', 'docs']],
  ['Projects', 'Monorepo', 'orbit', 'layers', 'indigo', 'Monorepo', 'Many packages, one home', 'orbit', ['monorepo']],

  ['Technologies', 'SQLite', 'stack', 'sqlite', 'sky', 'SQLite', 'A database in a file', 'float', ['data'], ['sql', 'lite']],
  ['Technologies', 'WebAssembly', 'neon', 'webassembly', 'violet', 'WebAssembly', 'Fast in every browser', 'pulse', ['web', 'wasm']],
  ['Technologies', 'GitHub Actions', 'terminal', 'githubactions', 'slate', 'actions.yml', 'Automation on every push', 'scan', ['ci']],
  ['Technologies', 'Edge', 'orbit', 'cloud', 'amber', 'Edge', 'Close to everyone', 'orbit', ['web', 'edge']],
  ['Technologies', 'JSON API', 'terminal', 'json', 'clay', 'GET /api', 'Data in, data out', 'scan', ['api', 'data']],
  ['Technologies', 'YAML config', 'paper', 'yaml', 'emerald', 'config.yml', 'Configuration made clear', 'float', ['config']],

  ['AI & Agents', 'Prompt chain', 'stack', 'link', 'violet', 'Prompt chain', 'Steps that build on each other', 'float', ['ai', 'prompt'], ['plan', 'call', 'answer']],
  ['AI & Agents', 'Vector store', 'orbit', 'database', 'sky', 'Vector store', 'Find the right context', 'orbit', ['ai', 'rag']],
  ['AI & Agents', 'Tool call', 'agent', 'bolt', 'amber', 'Tool call', 'The agent reaches for a tool', 'pulse', ['ai', 'tools'], ['read', 'run', 'write']],
  ['AI & Agents', 'Reasoning', 'neon', 'spark', 'rose', 'Reasoning', 'Thinking before answering', 'pulse', ['ai', 'model']],
  ['AI & Agents', 'Eval suite', 'metrics', 'chart', 'emerald', 'Eval suite', 'Score every change', 'pulse', ['ai', 'tests'], ['accuracy'], 93],

  ['Status', 'Recovered', 'status', 'check', 'emerald', 'Recovered', 'Back to normal', 'pulse', ['status'], ['incident', 'fix', 'live'], 100],
  ['Status', 'Degraded', 'status', 'eye', 'amber', 'Degraded', 'Slower than usual', 'blink', ['status'], ['watch', 'fix', 'live'], 55],
  ['Status', 'Synced', 'status', 'check', 'sky', 'Synced', 'Everything is up to date', 'pulse', ['status'], ['pull', 'merge', 'live'], 100],
  ['Status', 'Booting', 'status', 'bolt', 'violet', 'Booting', 'Warming up', 'blink', ['status'], ['init', 'ready', 'live'], 20],
  ['Status', 'Verified', 'trace', 'shield', 'emerald', 'Verified', 'Checked and trusted', 'trace', ['status']],

  ['Community', 'Wiki', 'paper', 'book', 'slate', 'Wiki', 'Knowledge, shared', 'float', ['docs']],
  ['Community', 'Security', 'trace', 'shield', 'rose', 'Security', 'Report a vulnerability', 'trace', ['github', 'safety']],
  ['Community', 'Help wanted', 'solstice', 'flag', 'amber', 'Help wanted', 'Your PR is welcome', 'shimmer', ['github']],
  ['Community', 'Contributing', 'stack', 'layers', 'indigo', 'Contributing', 'Start with a small change', 'float', ['github'], ['fork', 'branch', 'pr']],
  ['Community', 'Good first issue', 'orbit', 'heart', 'emerald', 'Good first issue', 'An easy way to start', 'orbit', ['github']],

  ['Quotes', 'Ship small', 'paper', 'rocket', 'clay', 'Ship small', 'Then ship again', 'float', ['fun']],
  ['Quotes', 'Keep it simple', 'solstice', 'spark', 'sky', 'Keep it simple', 'Complexity can wait', 'shimmer', ['fun']],
  ['Quotes', 'Tested', 'terminal', 'shield', 'emerald', 'It is tested', 'Sleep better at night', 'scan', ['fun']],
  ['Quotes', 'Open first', 'neon', 'eye', 'violet', 'Open by default', 'Ideas travel further', 'pulse', ['fun']],

  // ---------------- Nouveaux styles ----------------
  ['Projects', 'Signal', 'bars', 'chart', 'sky', 'Signal', 'Small bars, steady rhythm', 'float', ['activity']],
  ['Status', 'Live', 'bars', 'bolt', 'emerald', 'Live', 'Activity in real time', 'pulse', ['status'], [], 88],
  ['Status', 'Pulse', 'bars', 'heart', 'rose', 'Pulse', 'Always on', 'float', ['status'], [], 96],
  ['Community', 'Outline', 'trace', 'eye', 'slate', 'Outline', 'A clean frame around the work', 'trace', ['design']],
  ['Technologies', 'Cycle', 'trace', 'branch', 'violet', 'Cycle', 'Every loop starts again', 'trace', ['devops']],

  // ---------------- Courbes et grilles ----------------
  ['Data', 'Weekly trend', 'spark', 'chart', 'teal', 'Weekly trend', 'Small steps, every week', 'float', ['data', 'charts']],
  ['Data', 'Throughput', 'spark', 'bolt', 'cyan', 'Throughput', 'Requests handled per minute', 'pulse', ['data', 'perf']],
  ['Data', 'Commit activity', 'heatmap', 'git', 'lime', 'Commit activity', 'Every push, a little square', 'shimmer', ['data', 'github']],
  ['Data', 'Activity grid', 'heatmap', 'chart', 'fuchsia', 'Activity', 'A year of steady work', 'pulse', ['data']],
  ['Community', 'Ship together', 'stack', 'heart', 'teal', 'Ship together', 'Every contribution counts', 'float', ['github'], ['fork', 'pr', 'merge']],
  ['Community', 'Open circle', 'paper', 'globe', 'stone', 'Open circle', 'Quiet, shared, lasting', 'float', ['contact']],
  ['Quotes', 'Fresh take', 'neon', 'spark', 'fuchsia', 'Fresh take', 'Ideas with a little glow', 'pulse', ['fun']],
  ['Quotes', 'Green light', 'orbit', 'check', 'lime', 'Green light', 'Everything is on track', 'orbit', ['fun']],

  // ---------------- Réseaux sociaux ----------------
  ['Social', 'Follow me on X', 'neon', 'x', 'slate', 'Follow me on X', 'Short posts, quick replies', 'pulse', ['social', 'x']],
  ['Social', 'Mastodon', 'orbit', 'mastodon', 'violet', 'Mastodon', 'Find me in the fediverse', 'orbit', ['social', 'fediverse']],
  ['Social', 'Bluesky', 'stack', 'bluesky', 'sky', 'Bluesky', 'Say hello on the open social web', 'float', ['social'], ['post', 'reply', 'repost']],
  ['Social', 'YouTube', 'solstice', 'youtube', 'rose', 'YouTube', 'Videos, tutorials and demos', 'shimmer', ['social', 'video']],
  ['Social', 'Instagram', 'solstice', 'instagram', 'fuchsia', 'Instagram', 'Behind the scenes, in pictures', 'blink', ['social', 'photo']],
  ['Social', 'TikTok', 'neon', 'tiktok', 'slate', 'TikTok', 'Short clips, every week', 'scan', ['social', 'video']],
  ['Social', 'Twitch', 'neon', 'twitch', 'violet', 'Twitch', 'Live coding, come along', 'pulse', ['social', 'live']],
  ['Social', 'Newsletter Substack', 'paper', 'substack', 'amber', 'Newsletter', 'One letter, every week, on Substack', 'trace', ['social', 'newsletter']],
  ['Social', 'Support Patreon', 'solstice', 'patreon', 'rose', 'Support me', 'Keep the projects coming on Patreon', 'orbit', ['social', 'support']],

  // ---------------- Dons et paiements ----------------
  ['Donations', 'Donate', 'solstice', 'heart', 'rose', 'Donate', 'Every contribution keeps this alive', 'shimmer', ['donate', 'support']],
  ['Donations', 'Liberapay', 'orbit', 'liberapay', 'amber', 'Liberapay', 'Recurring donations, open platform', 'orbit', ['donate', 'liberapay']],
  ['Donations', 'Open Collective', 'stack', 'opencollective', 'emerald', 'Open Collective', 'Fund the project, transparently', 'float', ['donate'], ['backers', 'goals']],
  ['Donations', 'GitHub Sponsors', 'solstice', 'githubsponsors', 'rose', 'GitHub Sponsors', 'Sponsor the work where you code', 'pulse', ['donate', 'github']],
  ['Donations', 'Buy me a coffee', 'paper', 'buymeacoffee', 'clay', 'Buy me a coffee', 'One coffee keeps one bug away', 'float', ['donate', 'coffee']],
  ['Donations', 'Ko-fi', 'neon', 'kofi', 'rose', 'Ko-fi', 'Small support, warm feeling', 'pulse', ['donate', 'kofi']],
  ['Donations', 'Bitcoin', 'solstice', 'bitcoin', 'gold', 'Bitcoin', 'On-chain support, no middleman', 'shimmer', ['donate', 'crypto']],
  ['Donations', 'Stripe', 'trace', 'stripe', 'indigo', 'Payments', 'Checkout handled by Stripe', 'trace', ['payments']]
];

const slug = (s) => String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

export const PRESETS = RAW.map(([category, name, style, icon, palette, title, subtitle, animation, tags = [], chips = [], progress = 72]) => {
  const [accent, accent2] = PALETTES[palette];
  return {
    id: `${slug(name)}-${style}-${palette}`,
    name,
    category,
    description: `${STYLE_LABELS[style]}. Palette: ${palette}. Icon: ${icon}.`,
    tags: [slug(category), ...tags.map(slug)],
    config: { style, title, subtitle, icon, accent, accent2, animation, chips, progress }
  };
});

export function presetById(id) {
  return PRESETS.find((p) => p.id === id) || null;
}
