// Runs tests in a visible, slowed-down browser, one at a time. Works on Windows, macOS and Linux.
// Usage: npm run demo            the interaction tests
//        npm run demo -- @sanity any other tag, or part of a test title
import { spawnSync } from 'node:child_process';
const grep = process.argv[2] ?? '@interactions';
const { status } = spawnSync(process.execPath, ['node_modules/@playwright/test/cli.js', 'test', '--project=chromium', '--grep', grep, '--headed', '--workers=1'], { stdio: 'inherit', env: { ...process.env, SLOWMO: process.env.SLOWMO ?? '400', TRACE: 'on' } });
process.exit(status ?? 1);
