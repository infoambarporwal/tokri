// Runs the everyday tests, then saves the result for the hosted Test runner page to show.
import { spawnSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
const { status } = spawnSync(process.execPath, ['node_modules/@playwright/test/cli.js', 'test', '--project=chromium', '--project=mobile'], { stdio: 'inherit' });
const { suites, stats } = JSON.parse(readFileSync('test-results/results.json', 'utf8'));
const tests = [];
const walk = (s) => {
  s.specs?.forEach((spec) => spec.tests.forEach((t) => { const r = t.results.at(-1); if (r) tests.push({ title: spec.title, file: spec.file, project: t.projectName, status: r.status, ms: r.duration }); }));
  s.suites?.forEach(walk);
};
suites.forEach(walk);
writeFileSync('site/data/last-run.json', JSON.stringify({ finishedAt: new Date(new Date(stats.startTime).getTime() + stats.duration).toISOString(), ms: stats.duration, tests }, null, 1) + '\n');
console.log(`Saved ${tests.length} results to site/data/last-run.json`);
process.exit(status ?? 1);
