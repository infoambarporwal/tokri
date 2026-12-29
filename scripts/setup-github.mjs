// Creates the public GitHub repository and turns on the merge rules. Run once:
//   node scripts/setup-github.mjs tokri
// Whoever runs it becomes the approver, for pull requests and for the public site.
// Needs git and the GitHub CLI (https://cli.github.com), signed in with: gh auth login
import { spawnSync } from 'node:child_process';
import { existsSync, writeFileSync } from 'node:fs';
import { createInterface } from 'node:readline/promises';

const name = process.argv[2];
if (!name || name.startsWith('-')) { console.error('Give the repository a name: node scripts/setup-github.mjs tokri'); process.exit(1); }
function sh(cmd, args, { input, quiet, allowFail } = {}) {
  const r = spawnSync(cmd, args, { input, encoding: 'utf8', stdio: [input === undefined ? 'inherit' : 'pipe', quiet ? 'pipe' : 'inherit', quiet ? 'pipe' : 'inherit'] });
  if (r.status !== 0 && !allowFail) { console.error(r.error?.message ?? r.stderr ?? '', `\nStopped at: ${cmd} ${args.slice(0, 4).join(' ')}`); process.exit(1); }
  return { ok: r.status === 0, out: r.stdout?.trim() ?? '' };
}
const api = (method, path, body, opts) => sh('gh', ['api', '-X', method, path, '--input', '-'], { input: JSON.stringify(body), quiet: true, ...opts });

const me = JSON.parse(sh('gh', ['api', 'user'], { quiet: true }).out);
const repo = `${me.login}/${name}`;
const ask = createInterface({ input: process.stdin, output: process.stdout });
const go = await ask.question(`This creates the PUBLIC repository ${repo} and uploads this folder to it. Continue? (y/n) `);
if (go.trim().toLowerCase() !== 'y') process.exit(0);
const server = (await ask.question('OpenShift server address (https://api...:6443): ')).trim();
const namespace = (await ask.question('OpenShift project (usually yourname-dev): ')).trim();
ask.close();

writeFileSync('.github/CODEOWNERS', `# Every pull request needs approval from this person.\n* @${me.login}\n`);
if (!existsSync('.git')) sh('git', ['init', '-b', 'main']);
sh('git', ['add', '-A']);
if (sh('git', ['status', '--porcelain'], { quiet: true }).out) sh('git', ['commit', '-q', '-m', 'Add Tokri and its delivery pipeline']);
if (!sh('gh', ['repo', 'view', repo], { quiet: true, allowFail: true }).ok) sh('gh', ['repo', 'create', repo, '--public']);
if (!sh('git', ['remote', 'get-url', 'origin'], { quiet: true, allowFail: true }).ok) sh('git', ['remote', 'add', 'origin', `https://github.com/${repo}.git`]);
sh('gh', ['auth', 'setup-git']);

sh('gh', ['variable', 'set', 'OPENSHIFT_SERVER', '-R', repo, '--body', server]);
sh('gh', ['variable', 'set', 'OPENSHIFT_NAMESPACE', '-R', repo, '--body', namespace]);
console.log('\nPaste each secret when asked. It stays hidden and goes straight to GitHub.');
sh('gh', ['secret', 'set', 'OPENSHIFT_TOKEN', '-R', repo]);
sh('gh', ['secret', 'set', 'GEMINI_API_KEY', '-R', repo]);

// The public site waits for your approval.
api('PUT', `repos/${repo}/environments/github-pages`, { reviewers: [{ type: 'User', id: me.id }], deployment_branch_policy: null });
sh('git', ['push', '-u', 'origin', 'main']);
if (!sh('gh', ['api', `repos/${repo}/pages`], { quiet: true, allowFail: true }).ok) api('POST', `repos/${repo}/pages`, { build_type: 'workflow' });

const onMain = { target: 'branch', enforcement: 'active', conditions: { ref_name: { include: ['~DEFAULT_BRANCH'], exclude: [] } } };
const rulesets = [
  // Nobody can skip this one, the owner included.
  { ...onMain, name: 'Sanity must pass', bypass_actors: [], rules: [
    { type: 'deletion' }, { type: 'non_fast_forward' },
    { type: 'required_status_checks', parameters: { strict_required_status_checks_policy: true, required_status_checks: [{ context: 'Sanity gate', integration_id: 15368 }] } },
  ] },
  // GitHub does not let people approve their own pull request, so the owner (role 5, admin) may merge theirs without it.
  { ...onMain, name: 'Owner must approve', bypass_actors: [{ actor_type: 'RepositoryRole', actor_id: 5, bypass_mode: 'pull_request' }], rules: [
    { type: 'pull_request', parameters: { required_approving_review_count: 1, dismiss_stale_reviews_on_push: true, require_code_owner_review: true, require_last_push_approval: false, required_review_thread_resolution: true } },
  ] },
];
const existing = JSON.parse(sh('gh', ['api', `repos/${repo}/rulesets`], { quiet: true }).out);
for (const rules of rulesets) {
  const old = existing.find((r) => r.name === rules.name);
  api(old ? 'PUT' : 'POST', `repos/${repo}/rulesets${old ? `/${old.id}` : ''}`, rules);
}
console.log(`\nDone. Watch the first run: https://github.com/${repo}/actions`);
