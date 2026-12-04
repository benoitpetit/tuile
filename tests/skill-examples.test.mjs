import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const root = new URL('../', import.meta.url);
const read = (path) => readFile(new URL(path, root), 'utf8');
const skill = await read('skills/tuile/SKILL.md');

test('skill lists every shields-style live alias handled by the worker', async () => {
  const index = await read('worker/src/index.js');
  const line = index.split('\n').find((l) => l.includes('const match = /^\\/github'));
  assert.ok(line, 'worker shields alias regex found');
  const aliases = line.match(/\(([^)]+)\)/)[1].split('|').map((a) => a.replace(/\\\//g, '/'));
  assert.ok(aliases.includes('checks') && aliases.includes('issues-pr')
    && aliases.includes('deployments') && aliases.includes('license'));
  for (const alias of aliases) {
    assert.ok(skill.includes(`/github/${alias}/`), `skill must list /github/${alias}/`);
  }
  assert.match(skill, /\/github\/actions\/workflow\/status\//);
  for (const registry of ['npm', 'crates', 'pypi']) {
    assert.ok(skill.includes(`/${registry}/v/`), `skill must list /${registry}/v/`);
  }
});

test('skill documents shields badge escaping and percent decoding', () => {
  assert.match(skill, /`_` → space/);
  assert.match(skill, /`__` → `_`/);
  assert.match(skill, /`--` → `-`/);
  assert.match(skill, /decoded up to twice/);
  assert.match(skill, /%23/);
  assert.match(skill, /%25/);
  assert.match(skill, /code__style-prettier/);
});

test('skill reproduces the complete animation alias table from the README', async () => {
  const readme = await read('README.md');
  const rows = readme.split('\n').filter((line) => /^\| (Tiles|Badges|Live)(\s|\()/.test(line));
  assert.equal(rows.length, 3, 'README has three animation vocabulary rows');
  const pairs = rows.flatMap((row) => [...row.matchAll(/`([a-z-]+)`→`([a-z-]+)`/g)]
    .map(([, alias, canonical]) => `\`${alias}\`→\`${canonical}\``));
  assert.ok(pairs.includes('`typing`→`scan`'));
  assert.ok(pairs.includes('`reveal`→`breath`'));
  for (const pair of pairs) {
    assert.ok(skill.includes(pair), `skill must carry ${pair}`);
  }
});

test('skill documents live options, fork bases and the install command', () => {
  for (const token of [
    '`logo`', '`kind=badge`', '`repo`', '`title`', '`subtitle`', '`chips`',
    'npx skills add benoitpetit/tuile', 'PUBLIC_BASE', 'SVG_BASE',
    'STATS_BASE', 'CHART_BASE', '`base`'
  ]) {
    assert.ok(skill.includes(token), `skill must document ${token}`);
  }
  assert.match(skill, /chips[^\n]{0,160}(followers|stars|repos)/i);
});

test('the custom config example does not normalize twice', () => {
  const block = skill.match(/```js\n([\s\S]*?)```/)[1];
  assert.match(block, /configToHash\(\{/);
  assert.doesNotMatch(block, /normalizeConfig/);
});

test('root AGENTS.md points at the skill and repeats the critical rules', async () => {
  const agents = await read('AGENTS.md');
  assert.match(agents, /skills\/tuile\/SKILL\.md/);
  assert.match(agents, /manifest\.json/);
  assert.match(agents, /<picture>/);
  assert.match(agents, /&amp;/);
  assert.match(agents, /data:/);
  assert.match(agents, /[Nn]ever invent/);
});

test('the skill stays compact', () => {
  assert.ok(Buffer.byteLength(skill) < 12000, 'SKILL.md stays under 12 KB');
});

const loadValidator = async () => (await import('../scripts/validate-skill.mjs')).validateSkill;

test('README describes the real number of URL families', async () => {
  const readme = await read('README.md');
  assert.doesNotMatch(readme, /three URL families/);
  assert.match(readme, /five URL families/);
});

test('the skill validator accepts the published skill', async () => {
  const validateSkill = await loadValidator();
  const report = await validateSkill();
  assert.deepEqual(report.errors, []);
});

test('the skill validator rejects a guessed catalog id in an example', async () => {
  const validateSkill = await loadValidator();
  const report = await validateSkill(skill.replaceAll('paypal-chip', 'not-a-real-badge'));
  assert.ok(report.errors.some((error) => /not-a-real-badge/.test(error)),
    'the invented id must be reported');
});

test('the skill validator rejects drift from the source alias tables', async () => {
  const validateSkill = await loadValidator();
  const drifted = skill
    .replace('`typing`→`scan`', '')
    .replace('/github/checks/<owner>/<repo>', '');
  const report = await validateSkill(drifted);
  assert.ok(report.errors.some((error) => /typing/.test(error)), 'tile alias drift');
  assert.ok(report.errors.some((error) => /checks/.test(error)), 'shields alias drift');
});

test('the skill validator rejects unknown endpoints, params and values', async () => {
  const validateSkill = await loadValidator();
  const drifted = skill.replace('## Common mistakes', [
    '```markdown',
    '![bad](https://tuile-svg.devbyben.workers.dev/stats?user=octocat&view=bogus&wat=1)',
    '![bad](https://evil.example.com/badges/foo-dark.svg)',
    '```',
    '',
    '## Common mistakes'
  ].join('\n'));
  const report = await validateSkill(drifted);
  assert.ok(report.errors.some((error) => /view/.test(error)), 'bad view value');
  assert.ok(report.errors.some((error) => /wat/.test(error)), 'unknown parameter');
  assert.ok(report.errors.some((error) => /evil\.example/.test(error)), 'unknown URL family');
});

test('skill documents dynamic sources, /endpoint and shields compatibility', () => {
  for (const token of [
    '/badge/dynamic/json', '/badge/dynamic/xml', '/badge/dynamic/yaml',
    '/badge/dynamic/toml', '/badge/dynamic/regex', '/endpoint?url=',
    '`url=`', '`query`', '`search`', '`replace`', '`flags`', '`prefix`',
    '`suffix`', '`format=json`', '`isError`', '`cacheSeconds`',
    '`labelColor`', '`colorA`', '`logoColor`', '`messageColor`', '`link`',
    'HTTPS only', '30 requests per client per minute'
  ]) {
    assert.ok(skill.includes(token), `skill must document ${token}`);
  }
  for (const style of ['flat', 'flat-square', 'plastic', 'for-the-badge', 'social']) {
    assert.ok(skill.includes(`\`${style}\``), `skill must document shields style ${style}`);
  }
});

test('README documents dynamic badges from any source', async () => {
  const readme = await read('README.md');
  for (const token of [
    '## Dynamic badges from any source', '/badge/dynamic/json', '/badge/dynamic/xml',
    '/badge/dynamic/yaml', '/badge/dynamic/toml', '/badge/dynamic/regex',
    '/endpoint?url=', 'format=json', 'isError', 'schemaVersion', 'cacheSeconds',
    'shields.io', '5 seconds', '1 MB', '30 requests'
  ]) {
    assert.ok(readme.includes(token), `README must document ${token}`);
  }
});

test('the skill validator accepts dynamic badge and endpoint examples', async () => {
  const validateSkill = await loadValidator();
  const examples = [
    '![v](https://tuile-svg.devbyben.workers.dev/badge/dynamic/json?url=<https-source>&query=$.items[0].name&prefix=v&style=flat-square)',
    '![v](https://tuile-svg.devbyben.workers.dev/badge/dynamic/xml?url=<https-source>&query=//project/version/@value&labelColor=%23111213)',
    '![v](https://tuile-svg.devbyben.workers.dev/badge/dynamic/yaml?url=<https-source>&query=a.b&theme=light)',
    '![v](https://tuile-svg.devbyben.workers.dev/badge/dynamic/toml?url=<https-source>&query=package.version)',
    '![v](https://tuile-svg.devbyben.workers.dev/badge/dynamic/regex?url=<https-source>&search=version\\s+(\\S+)&replace=$1&flags=m&style=for-the-badge)',
    '![v](https://tuile-svg.devbyben.workers.dev/badge/dynamic/json?url=<https-source>&query=$.version&format=json&cacheSeconds=600)',
    '![v](https://tuile-svg.devbyben.workers.dev/endpoint?url=<https-source>&message=ok&logoColor=%23ffffff&messageColor=green&link=<repo-url>)',
    '![v](https://tuile-svg.devbyben.workers.dev/badge?label=build&message=passing&color=green&style=plastic)'
  ];
  const report = await validateSkill(`${skill}\n${examples.join('\n')}`);
  assert.deepEqual(report.errors, [], 'legitimate dynamic and shields examples must validate');
});

test('the skill validator requires the dynamic URL families and rules', async () => {
  const validateSkill = await loadValidator();
  const report = await validateSkill('# tuile');
  for (const pattern of [
    /badge\/dynamic\/json/, /badge\/dynamic\/regex/, /\/endpoint\?url=/,
    /format=json/, /isError/, /HTTPS only/, /30 requests per client per minute/
  ]) {
    assert.ok(report.errors.some((error) => pattern.test(error)), `validator must require ${pattern}`);
  }
});

test('the skill validator rejects invalid dynamic examples', async () => {
  const validateSkill = await loadValidator();
  const bad = [
    '![bad](https://tuile-svg.devbyben.workers.dev/badge/dynamic/bogus?url=<https-source>&query=$.x)',
    '![bad](https://tuile-svg.devbyben.workers.dev/badge/dynamic/json?url=<https-source>&search=x)',
    '![bad](https://tuile-svg.devbyben.workers.dev/badge/dynamic/regex?url=<https-source>&query=$.x&search=x)',
    '![bad](https://tuile-svg.devbyben.workers.dev/endpoint?url=http%3A%2F%2Fexample.com%2Fdata.json)',
    '![bad](https://tuile-svg.devbyben.workers.dev/badge/dynamic/json?url=<https-source>&query=$.x&style=bogus&cacheSeconds=99999)'
  ].join('\n');
  const report = await validateSkill(`${skill}\n${bad}`);
  assert.ok(report.errors.some((error) => /dynamic\/bogus/.test(error)), 'unknown dynamic format');
  assert.ok(report.errors.some((error) => /search/.test(error)), 'search on structured format');
  assert.ok(report.errors.some((error) => /query/.test(error)), 'query on regex format');
  assert.ok(report.errors.some((error) => /HTTPS/.test(error)), 'plain HTTP source');
  assert.ok(report.errors.some((error) => /style/.test(error)), 'unknown shields style');
  assert.ok(report.errors.some((error) => /cacheSeconds/.test(error)), 'cacheSeconds out of range');
});


test('skill and README document PNG output and the raster quota', async () => {
  const readme = await read('README.md');
  for (const token of [
    '`format=png`', '`.png`', '`image/png`', '`raster`',
    '`@cf-wasm/resvg`', 'embedded font', '1 MB', '30 requests per client per minute'
  ]) {
    assert.ok(skill.includes(token), `skill must document ${token}`);
  }
  assert.match(skill, /<picture>[\s\S]{0,700}\.png/, 'skill must include a PNG <picture> snippet');
  for (const token of ['format=png', '.png', 'image/png', 'raster', '@cf-wasm/resvg']) {
    assert.ok(readme.includes(token), `README must document ${token}`);
  }
});

test('skill and README list every status provider with its exact parameters', async () => {
  const { STATUS_TYPES } = await import('../assets/js/status-catalog.js');
  const readme = await read('README.md');
  const thirdParty = [
    'gitlab-release', 'gitlab-issues', 'gitea-release', 'jenkins-build',
    'circleci-build', 'nuget-version', 'discord-online'
  ];
  assert.deepEqual(thirdParty, STATUS_TYPES.slice(-7), 'catalog still ends with the seven providers');
  for (const type of STATUS_TYPES) {
    assert.ok(skill.includes(`\`${type}\``), 'skill must list ' + type);
    assert.ok(readme.includes(`\`${type}\``), 'README must list ' + type);
  }
  for (const token of [
    '`user`', '`repo`', '`host`', '`job`', '`package`', '`server`', 'gitea.com', 'codeberg.org',
    'HTTPS only', '5 s', 'redirect'
  ]) {
    assert.ok(skill.includes(token), `skill must document ${token}`);
  }
});

test('the skill validator accepts PNG and third-party status examples', async () => {
  const validateSkill = await loadValidator();
  const examples = [
    '![png](https://tuile-svg.devbyben.workers.dev/badge/build-passing-green.png)',
    '![png](https://tuile-svg.devbyben.workers.dev/badge?label=build&message=passing&color=green&format=png)',
    '![png](https://tuile-svg.devbyben.workers.dev/badge/dynamic/json?url=<https-source>&query=$.version&format=png)',
    '![png](https://tuile-svg.devbyben.workers.dev/endpoint?url=<https-source>&format=png)',
    '![s](https://tuile-svg.devbyben.workers.dev/status?type=coverage&user=codecov&repo=example-python)',
    '![s](https://tuile-svg.devbyben.workers.dev/status?type=gitlab-release&user=gitlab-org&repo=gitlab-runner)',
    '![s](https://tuile-svg.devbyben.workers.dev/status?type=gitlab-issues&user=gitlab-org&repo=gitlab-runner)',
    '![s](https://tuile-svg.devbyben.workers.dev/status?type=gitea-release&user=gitea&repo=tea&host=gitea.com)',
    '![s](https://tuile-svg.devbyben.workers.dev/status?type=jenkins-build&job=https%3A%2F%2Fjenkins.debian.net%2Fjob%2Fchroot-installation_bookworm_bootstrap%2Fapi%2Fjson)',
    '![s](https://tuile-svg.devbyben.workers.dev/status?type=circleci-build&user=circleci&repo=circleci-docs)',
    '![s](https://tuile-svg.devbyben.workers.dev/status?type=nuget-version&package=Newtonsoft.Json)',
    '![s](https://tuile-svg.devbyben.workers.dev/status?type=discord-online&server=81384788765712384)'
  ];
  const report = await validateSkill(`${skill}\n${examples.join('\n')}`);
  assert.deepEqual(report.errors, [], 'legitimate PNG and provider examples must validate');
});

test('the skill validator rejects invalid PNG, host and job examples', async () => {
  const validateSkill = await loadValidator();
  const bad = [
    '![bad](https://tuile-svg.devbyben.workers.dev/badge/dynamic/json?url=<https-source>&query=$.x&format=bogus)',
    '![bad](https://tuile-svg.devbyben.workers.dev/status?type=gitea-release&user=octocat&repo=hello&host=127.0.0.1)',
    '![bad](https://tuile-svg.devbyben.workers.dev/status?type=jenkins-build&job=http%3A%2F%2Fci.example.com%2Fjob%2Ftuile%2Fapi%2Fjson)'
  ].join('\n');
  const report = await validateSkill(`${skill}\n${bad}`);
  assert.ok(report.errors.some((error) => /format/.test(error)), 'bad PNG format value');
  assert.ok(report.errors.some((error) => /host/.test(error)), 'unbounded Gitea host');
  assert.ok(report.errors.some((error) => /job/.test(error)), 'plain HTTP Jenkins job');
});

test('skill, README and dynamic reference present Gitea host as any public instance', async () => {
  const readme = await read('README.md');
  const dynamic = await read('skills/tuile/references/dynamic.md');
  for (const [name, doc] of [['skill', skill], ['README', readme], ['dynamic.md', dynamic]]) {
    assert.match(doc, /normaliz/i, `${name} must document host normalization`);
    assert.match(doc, /any public/i, `${name} must allow any public instance`);
    assert.doesNotMatch(doc, /limited to\s*`?gitea\.com/i, `${name} must not bound host to gitea.com`);
    assert.doesNotMatch(doc, /host\s*∈/i, `${name} must not keep the old bounded host rule`);
  }
  assert.match(skill, /status\?type=gitea-release&user=gitea&repo=tea&host=forgejo\.example\.org/,
    'skill must include a generic public-host example');
  assert.match(dynamic, /## Custom Gitea\/Forgejo host/);
  assert.match(dynamic, /forgejo\.example\.org/);
});

test('the skill validator accepts arbitrary public Gitea hosts in examples', async () => {
  const validateSkill = await loadValidator();
  const examples = [
    '![s](https://tuile-svg.devbyben.workers.dev/status?type=gitea-release&user=gitea&repo=tea&host=codeberg.org)',
    '![s](https://tuile-svg.devbyben.workers.dev/status?type=gitea-release&user=gitea&repo=tea&host=forgejo.example.org)',
    '![s](https://tuile-svg.devbyben.workers.dev/status?type=gitea-release&user=gitea&repo=tea&host=https%3A%2F%2Fgit.example.org)',
    '![s](https://tuile-svg.devbyben.workers.dev/status?type=gitea-release&user=gitea&repo=tea&host=gitea.example.org%3A8443)'
  ].join('\n');
  assert.deepEqual((await validateSkill(`${skill}\n${examples}`)).errors, [],
    'any public hostname, https URL or optional port must validate');
});

test('the skill validator rejects private, credential and non-HTTPS Gitea hosts', async () => {
  const validateSkill = await loadValidator();
  const bad = [
    '![bad](https://tuile-svg.devbyben.workers.dev/status?type=gitea-release&user=gitea&repo=tea&host=127.0.0.1)',
    '![bad](https://tuile-svg.devbyben.workers.dev/status?type=gitea-release&user=gitea&repo=tea&host=localhost)',
    '![bad](https://tuile-svg.devbyben.workers.dev/status?type=gitea-release&user=gitea&repo=tea&host=api.internal)',
    '![bad](https://tuile-svg.devbyben.workers.dev/status?type=gitea-release&user=gitea&repo=tea&host=git.local)',
    '![bad](https://tuile-svg.devbyben.workers.dev/status?type=gitea-release&user=gitea&repo=tea&host=http%3A%2F%2Fforgejo.example.org)',
    '![bad](https://tuile-svg.devbyben.workers.dev/status?type=gitea-release&user=gitea&repo=tea&host=https%3A%2F%2Fuser%3Apass%40forgejo.example.org)'
  ].join('\n');
  const hostErrors = (await validateSkill(`${skill}\n${bad}`)).errors.filter((e) => /host=/.test(e));
  assert.equal(hostErrors.length, bad.split('\n').length, 'each unsafe host must be reported');
});

test('the skill validator rejects drift that re-bounds Gitea hosts', async () => {
  const validateSkill = await loadValidator();
  const drifted = skill.replace('any public Gitea/Forgejo instance',
    'only `gitea.com` and `codeberg.org`');
  const report = await validateSkill(drifted);
  assert.ok(report.errors.some((error) => /public/i.test(error)),
    'dropping the any-public-instance rule must be reported');
});

test('the skill validator rejects drift that drops host normalization', async () => {
  const validateSkill = await loadValidator();
  const drifted = skill.replace(/normaliz\w*/gi, '');
  const report = await validateSkill(drifted);
  assert.ok(report.errors.some((error) => /normaliz/i.test(error)),
    'dropping the normalization rule must be reported');
});

test('the skill validator requires PNG and third-party provider documentation', async () => {
  const validateSkill = await loadValidator();
  const report = await validateSkill('# tuile');
  for (const pattern of [
    /format=png/, /\.png/, /raster/, /image\/png/, /gitlab-release/, /gitea-release/,
    /jenkins-build/, /discord-online/, /codecov\/example-python/, /`host`/, /`server`/
  ]) {
    assert.ok(report.errors.some((error) => pattern.test(error)), 'validator must require ' + pattern);
  }
});

test('skill and README retire docker-pulls, Coveralls and Maven with a documented reason', async () => {
  const readme = await read('README.md');
  for (const [name, doc] of [['skill', skill], ['README', readme]]) {
    assert.doesNotMatch(doc, /docker-pulls/, `${name} must not advertise docker-pulls`);
    assert.doesNotMatch(doc, /coverage-coveralls/, `${name} must not advertise coverage-coveralls`);
    assert.doesNotMatch(doc, /DOCKER_TOKEN/, `${name} must not mention DOCKER_TOKEN`);
  }
  assert.doesNotMatch(skill, /`image`/, 'image is no longer a status parameter');
  assert.ok(skill.includes('`job`'), 'jenkins-build still requires job');
  assert.match(readme, /429/);
  assert.match(readme, /rate-limit/i);
  assert.match(readme, /Coveralls[\s\S]{0,200}(no public|does not expose|doesn't expose)/i);
});

test('the validator rejects retired status types and the image parameter in documentation', async () => {
  const validateSkill = await loadValidator();
  const drifted = `${skill}\nRetired: docker-pulls, coverage-coveralls, maven-version, \`image\` on /status.`;
  const report = await validateSkill(drifted);
  assert.ok(report.errors.some((error) => /docker-pulls/.test(error) && /retired|no longer/i.test(error)),
    'validator must require that docker-pulls be absent');
  assert.ok(report.errors.some((error) => /coverage-coveralls/.test(error) && /retired|no longer/i.test(error)),
    'validator must require that coverage-coveralls be absent');
  assert.ok(report.errors.some((error) => /image/.test(error)), 'validator must reject the image parameter');
});

test('the validator requires the verified live example targets and accepts them', async () => {
  const validateSkill = await loadValidator();
  const examples = [
    '![s](https://tuile-svg.devbyben.workers.dev/status?type=coverage&user=codecov&repo=example-python)',
    '![s](https://tuile-svg.devbyben.workers.dev/status?type=gitlab-release&user=gitlab-org&repo=gitlab-runner)',
    '![s](https://tuile-svg.devbyben.workers.dev/status?type=gitlab-issues&user=gitlab-org&repo=gitlab-runner)',
    '![s](https://tuile-svg.devbyben.workers.dev/status?type=gitea-release&user=gitea&repo=tea&host=gitea.com)',
    '![s](https://tuile-svg.devbyben.workers.dev/status?type=circleci-build&user=circleci&repo=circleci-docs)',
    '![s](https://tuile-svg.devbyben.workers.dev/status?type=jenkins-build&job=https%3A%2F%2Fjenkins.debian.net%2Fjob%2Fchroot-installation_bookworm_bootstrap%2Fapi%2Fjson)',
    '![s](https://tuile-svg.devbyben.workers.dev/status?type=discord-online&server=81384788765712384)'
  ].join('\n');
  assert.deepEqual((await validateSkill(`${skill}\n${examples}`)).errors, [],
    'verified example URLs must validate');

  for (const stale of ['codecov/example-python', 'gitlab-org/gitlab-runner', 'jenkins.debian.net']) {
    const drifted = skill.replace(stale, 'octocat/hello');
    const report = await validateSkill(drifted);
    assert.ok(report.errors.some((error) => error.includes(stale)),
      `validator must require the verified target ${stale}`);
  }
});
