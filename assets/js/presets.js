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

export const CATEGORIES = ['All', 'Projects', 'Technologies', 'Status', 'Community', 'Quotes'];

export const PALETTES = {
  terracotta: ['#c2663f', '#e2a15e'],
  amber: ['#b45309', '#fbbf24'],
  emerald: ['#059669', '#6ee7b7'],
  sky: ['#0284c7', '#7dd3fc'],
  violet: ['#7c3aed', '#c4b5fd'],
  rose: ['#e11d48', '#fda4af'],
  slate: ['#475569', '#94a3b8'],
  gold: ['#a16207', '#fcd34d'],
  indigo: ['#4f46e5', '#818cf8']
};

export const STYLE_LABELS = {
  solstice: 'Gradient and highlights',
  terminal: 'Terminal window',
  neon: 'Neon halo',
  papier: 'Minimal paper',
  stack: 'Stacked chips',
  orbite: 'Animated orbit',
  progression: 'Progress bar'
};

const RAW = [
  // ---------------- Projets ----------------
  ['Projects', 'tuile', 'terminal', 'code', 'indigo', 'tuile', 'SVG badges and header tiles for READMEs', 'scan'],
  ['Projects', 'Studio', 'solstice', 'tile', 'terracotta', 'Studio', 'Nice things, made with care', 'shimmer'],
  ['Projects', 'Aurora', 'solstice', 'spark', 'violet', 'Aurora', 'A little light in the terminal', 'float'],
  ['Projects', 'Forge', 'solstice', 'bolt', 'amber', 'Forge', 'Build, test, forge, repeat', 'shimmer'],
  ['Projects', 'Nova', 'orbite', 'rocket', 'sky', 'Nova', 'A project that runs smoothly', 'orbit'],
  ['Projects', 'Pixel', 'neon', 'spark', 'rose', 'Pixel', 'Let your project shine', 'shimmer'],
  ['Projects', 'Paper', 'papier', 'book', 'slate', 'Marginal notes', 'Ideas, paper and a bit of time', 'float'],
  ['Projects', 'Console', 'terminal', 'terminal', 'emerald', 'npm run dev', 'Everything starts here.', 'scan'],
  ['Projects', 'Horizon', 'solstice', 'globe', 'sky', 'Horizon', 'Built for the web', 'float'],
  ['Projects', 'Mini', 'papier', 'tile', 'terracotta', 'Mini', 'Small, but well thought out', 'pulse'],
  ['Projects', 'Halo', 'neon', 'star', 'violet', 'Halo', 'A glow above the code', 'shimmer'],
  ['Projects', 'Module', 'stack', 'cube', 'slate', 'Modular', 'Simple, solid building blocks', 'float', [], ['core', 'api', 'ui']],
  ['Projects', 'Crono', 'progression', 'chart', 'amber', 'Progress', 'Version 1.0 is coming', 'pulse', [], [], 72],
  ['Projects', 'Screen', 'terminal', 'code', 'sky', 'write(code)', 'Read, write, repeat', 'scan'],
  ['Projects', 'Garden', 'solstice', 'heart', 'emerald', 'Garden', 'Grows good ideas', 'shimmer'],
  ['Projects', 'Summit', 'orbite', 'star', 'gold', 'Summit', 'Always a little higher', 'orbit'],
  ['Projects', 'Silence', 'papier', 'eye', 'slate', 'Silence', 'Less noise, more meaning', 'none'],

  // ---------------- Technologies ----------------
  ['Technologies', 'React', 'stack', 'react', 'sky', 'React', 'Modern interfaces, component by component', 'shimmer', ['js', 'ui'], ['React', 'JS', 'CSS']],
  ['Technologies', 'Vue', 'stack', 'vuedotjs', 'emerald', 'Vue', 'The progressive framework', 'float', ['js', 'ui'], ['Vue', 'TS', 'Vite']],
  ['Technologies', 'Svelte', 'stack', 'svelte', 'rose', 'Svelte', 'Less code, more result', 'pulse', ['js', 'ui'], ['Svelte', 'JS']],
  ['Technologies', 'TypeScript', 'terminal', 'typescript', 'sky', 'tsc --strict', 'Types as a safety net', 'scan', ['js', 'types']],
  ['Technologies', 'Python', 'solstice', 'python', 'amber', 'Python', 'Simple, readable, effective', 'shimmer', ['language']],
  ['Technologies', 'Rust', 'neon', 'rust', 'terracotta', 'Rust', 'Safe, fast, no compromises', 'shimmer', ['language']],
  ['Technologies', 'Go', 'orbite', 'go', 'sky', 'Go', 'Concise and concurrent', 'orbit', ['language']],
  ['Technologies', 'Node', 'stack', 'nodedotjs', 'emerald', 'Node.js', 'JavaScript everywhere', 'float', ['js', 'runtime'], ['Node', 'npm']],
  ['Technologies', 'Docker', 'stack', 'docker', 'sky', 'Docker', 'It works in my container', 'pulse', ['devops'], ['Docker', 'Compose']],
  ['Technologies', 'Kubernetes', 'orbite', 'kubernetes', 'sky', 'Kubernetes', 'Orchestrates it all', 'orbit', ['devops']],
  ['Technologies', 'PostgreSQL', 'stack', 'postgresql', 'violet', 'PostgreSQL', 'A solid database', 'shimmer', ['data'], ['SQL', 'PG']],
  ['Technologies', 'GraphQL', 'neon', 'graphql', 'rose', 'GraphQL', 'Ask for exactly what you need', 'float', ['api']],
  ['Technologies', 'Tailwind', 'solstice', 'tailwindcss', 'sky', 'Tailwind CSS', 'Styling at your fingertips', 'float', ['css', 'ui']],
  ['Technologies', 'Git', 'terminal', 'git', 'terracotta', 'git commit -m', 'A story in every line', 'scan', ['tool']],
  ['Technologies', 'Linux', 'terminal', 'linux', 'slate', 'linux', 'Everything is a file', 'scan', ['tool']],
  ['Technologies', 'Web', 'solstice', 'globe', 'violet', 'The Web', 'Open to everyone', 'shimmer', ['web']],

  // ---------------- Statuts ----------------
  ['Status', 'Build Passing', 'terminal', 'terminal', 'emerald', 'build: passing', '0 errors, 0 warnings', 'scan', ['ci']],
  ['Status', 'Tests OK', 'stack', 'shield', 'emerald', 'All tests pass', 'Verified on every commit', 'pulse', ['ci', 'tests'], ['tests', '100%']],
  ['Status', 'Coverage', 'progression', 'chart', 'emerald', 'Coverage', '98% of the code tested', 'shimmer', ['tests'], [], 98],
  ['Status', 'Version', 'papier', 'tile', 'sky', 'Version 2.4', 'A clean, documented release', 'float', ['release']],
  ['Status', 'MIT License', 'papier', 'book', 'terracotta', 'MIT License', 'Free to use, modify and share', 'pulse', ['license']],
  ['Status', 'Maintained', 'progression', 'heart', 'emerald', 'Maintained', 'The project is actively maintained', 'shimmer', ['status'], [], 100],
  ['Status', 'WIP', 'progression', 'bolt', 'amber', 'Work in progress', 'Still a bit of polish', 'float', ['status'], [], 35],
  ['Status', 'Beta', 'progression', 'rocket', 'violet', 'Beta', 'Open to feedback', 'pulse', ['status'], [], 60],
  ['Status', 'Stable', 'orbite', 'shield', 'emerald', 'Stable', 'Ready for production', 'orbit', ['status']],
  ['Status', 'Open Source', 'progression', 'heart', 'rose', 'Open Source', 'Open code, MIT license', 'shimmer', ['free'], [], 100],
  ['Status', 'No dependencies', 'stack', 'cube', 'slate', 'Zero dependencies', 'Just the browser', 'float', ['free'], ['0', 'deps']],
  ['Status', 'Typed', 'stack', 'code', 'sky', 'Strict types', 'Compiler safety', 'pulse', ['types'], ['TS', 'strict']],
  ['Status', 'Free', 'solstice', 'heart', 'gold', 'Free', 'No account, no payment', 'shimmer', ['free']],
  ['Status', 'Open', 'neon', 'shield', 'emerald', 'Open', 'Made to be remixed', 'shimmer', ['free']],
  ['Status', 'New', 'solstice', 'spark', 'rose', 'New', 'Fresh out of the oven', 'float', ['status']],
  ['Status', 'Deprecated', 'papier', 'eye', 'slate', 'Deprecated', 'See the next version', 'none', ['status']],

  // ---------------- Communauté ----------------
  ['Community', 'Star', 'solstice', 'star', 'gold', 'Star ce repo', 'One click, and it motivates me', 'shimmer', ['github']],
  ['Community', 'Contribute', 'orbite', 'branch', 'violet', 'Contribute', 'PRs are welcome', 'orbit', ['github']],
  ['Community', 'Discord', 'neon', 'globe', 'violet', 'Discord', 'Let\'s talk together', 'float', ['chat']],
  ['Community', 'Documentation', 'papier', 'book', 'sky', 'Documentation', 'Everything is explained there', 'pulse', ['docs']],
  ['Community', 'Guide', 'papier', 'book', 'terracotta', 'Getting started', 'From zero to ready in five minutes', 'shimmer', ['docs']],
  ['Community', 'Changelog', 'terminal', 'code', 'slate', 'changelog', 'What changed, simply', 'scan', ['docs']],
  ['Community', 'Roadmap', 'progression', 'chart', 'amber', 'Roadmap', 'The next part of the journey', 'float', ['github'], [], 65],
  ['Community', 'Sponsor', 'solstice', 'heart', 'rose', 'Sponsor', 'Support the project', 'shimmer', ['github']],
  ['Community', 'Discussions', 'stack', 'globe', 'sky', 'Discussions', 'A question? Come say hello', 'pulse', ['chat'], ['issues', 'talk']],
  ['Community', 'Newsletter', 'solstice', 'music', 'violet', 'Newsletter', 'News, not noise', 'float', ['contact']],
  ['Community', 'Follow', 'orbite', 'eye', 'terracotta', 'Follow me', 'The rest of the adventures', 'orbit', ['contact']],
  ['Community', 'Contact', 'papier', 'heart', 'emerald', 'Contact me', 'A message and we talk', 'shimmer', ['contact']],

  // ---------------- Citations ----------------
  ['Quotes', 'Made with love', 'solstice', 'heart', 'rose', 'Made with love', 'And a lot of coffee', 'shimmer', ['fun']],
  ['Quotes', 'Less but better', 'papier', 'spark', 'slate', 'Less but better', 'Fewer options, more quality', 'float', ['fun']],
  ['Quotes', 'Local', 'terminal', 'terminal', 'emerald', 'It works locally', 'Cross my heart', 'scan', ['fun']],
  ['Quotes', 'Ship it', 'neon', 'rocket', 'amber', 'Ship it', 'Ship it and see what happens', 'pulse', ['fun']],
  ['Quotes', 'Simple', 'solstice', 'bolt', 'sky', 'Simple and fast', 'No magic, just code', 'shimmer', ['fun']],
  ['Quotes', 'No bugs', 'stack', 'shield', 'emerald', 'No bugs', 'Just surprises', 'shimmer', ['fun'], ['0', 'bugs']],
  ['Quotes', 'Coffee', 'solstice', 'heart', 'terracotta', 'Café requis', 'The real engine of the project', 'float', ['fun']],
  ['Quotes', 'For the web', 'orbite', 'globe', 'violet', 'Built for the Web', 'Open, light, lasting', 'orbit', ['fun']],
  ['Quotes', 'Open by default', 'neon', 'eye', 'emerald', 'Open by default', 'Nothing to hide', 'float', ['fun']],
  ['Quotes', 'Small but mighty', 'progression', 'bolt', 'gold', 'Small but mighty', '88% power, 0% fat', 'pulse', ['fun'], [], 88],
  ['Quotes', 'Unpretentious', 'papier', 'tile', 'slate', 'Unpretentious', 'Just a tile, simply', 'shimmer', ['fun']],
  ['Quotes', 'Still in dev', 'terminal', 'code', 'amber', 'Still in dev', 'Never quite finished', 'scan', ['fun']]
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
