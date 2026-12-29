// Posts the test result on the pull request, and updates the same comment on every run.
// Usage: node comment-results.mjs <pr> <sanity|qa> <success|failure> <results.json>
import { existsSync, readFileSync } from 'node:fs';
import { plain, upsertComment } from './github.mjs';

const [pr, kind, outcome, file] = process.argv.slice(2);
const { RUN_URL, COMMIT = '' } = process.env;
const words = kind === 'sanity'
  ? { bad: 'Sanity tests failed: this pull request cannot be merged yet', good: 'Sanity tests passed: this pull request can be merged after review', next: 'Fix the problem and push to the same branch. The tests run again on their own.', then: 'After the merge, the QA build starts by itself.' }
  : { bad: 'The QA check failed after this pull request was merged', good: 'The QA deployment passed its tests', next: 'This build will not be offered for release. Open a new pull request with the fix.', then: 'This build now waits for approval before it goes public.' };

const failures = [], passed = [];
if (existsSync(file)) {
  const walk = (s) => {
    s.specs?.forEach((spec) => spec.tests.forEach((t) => {
      if (['expected', 'flaky'].includes(t.status) && t.projectName !== 'setup') passed.push(spec.title);
      if (t.status === 'unexpected') failures.push({ title: spec.title, project: t.projectName, where: `${spec.file}:${spec.line}`, error: t.results.at(-1)?.error?.message ?? 'No error message' });
    }));
    s.suites?.forEach(walk);
  };
  JSON.parse(readFileSync(file, 'utf8')).suites.forEach(walk);
}

const links = `[Open the run and its report](${RUN_URL}) · commit ${COMMIT.slice(0, 7)}`;
if (outcome === 'success') {
  const names = kind === 'sanity' ? `<details><summary>See the ${passed.length} tests</summary>\n\n${passed.map((t) => `- ✅ ${plain(t)}`).join('\n')}\n</details>\n\n` : '';
  await upsertComment(pr, kind, `### ✅ ${words.good}\n\n**${passed.length} passed, 0 failed**\n\n${names}${words.then}\n\n${links}`);
} else {
  const rows = failures.slice(0, 20).map((f) => `| ${plain(f.title)} (${plain(f.project)}) | ${plain(f.where)} | ${plain(f.error.slice(0, 250))} |`);
  const table = rows.length
    ? `**${failures.length} failing**\n\n| Test | File | What went wrong |\n|---|---|---|\n${rows.join('\n')}`
    : 'No individual test failed, so a step before or around the tests did. The run log shows which.';
  await upsertComment(pr, kind, `### ❌ ${words.bad}\n\n${table}\n\n${words.next}\n\n${links}`);
}
