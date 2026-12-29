// Serves the site on your own computer and lets the Test runner page launch Playwright.
// No dependencies. It only listens on this machine and only runs the suites listed below.
import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT ?? 4173);
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.zip': 'application/zip', '.webm': 'video/webm', '.txt': 'text/plain', '.md': 'text/plain', '.ttf': 'font/ttf' };
const tag = (t) => ['--project=chromium', '--grep', t];
const SUITES = {
  sanity: tag('@sanity'), regression: tag('@regression'), interactions: tag('@interactions'), api: tag('@api'), a11y: tag('@a11y'),
  mobile: ['--project=mobile'], visual: ['--project=visual'], all: ['--project=chromium', '--project=mobile'], failure: ['--project=failure-demo'],
};
let running = null;

function send(res, code, body, type = 'application/json') { res.writeHead(code, { 'content-type': type, 'cache-control': 'no-store' }); res.end(body); }

async function serveFile(res, base, rel) {
  let file = path.resolve(base, '.' + path.posix.normalize('/' + rel));
  if (file !== base && !file.startsWith(base + path.sep)) return send(res, 403, 'Forbidden', 'text/plain');
  if (rel === '' || rel.endsWith('/')) file = path.join(file, 'index.html');
  try { send(res, 200, await readFile(file), TYPES[path.extname(file)] ?? 'application/octet-stream'); }
  catch { send(res, 404, 'Not found', 'text/plain'); }
}

async function run(req, res) {
  // Other websites must not be able to start runs on this computer.
  const hosts = [`localhost:${PORT}`, `127.0.0.1:${PORT}`];
  if (!hosts.includes(req.headers.host) || !hosts.some((h) => req.headers.origin === `http://${h}`)) return send(res, 403, '{"error":"Runs can only be started from this site."}');
  let body = '';
  for await (const chunk of req) { body += chunk; if (body.length > 1000) return send(res, 413, '{"error":"Request too large"}'); }
  let ask;
  try { ask = JSON.parse(body); } catch { return send(res, 400, '{"error":"Bad request"}'); }
  if (!Object.hasOwn(SUITES, ask.suite)) return send(res, 400, '{"error":"Unknown suite"}');
  if (running) return send(res, 409, '{"error":"A run is already going. Wait for it to finish."}');

  const args = [path.join(ROOT, 'node_modules/@playwright/test/cli.js'), 'test', ...SUITES[ask.suite]];
  if (ask.headed) args.push('--headed', '--workers=1');
  // First visual run on this kind of computer: save the screenshots to compare with later.
  if (ask.suite === 'visual' && !existsSync(path.join(ROOT, 'tests/visual/screenshots', process.platform))) args.push('--update-snapshots=all');
  res.writeHead(200, { 'content-type': 'application/x-ndjson', 'cache-control': 'no-store' });
  const child = running = spawn(process.execPath, args, { cwd: ROOT, env: { ...process.env, LIVE: '1', TRACE: 'on', PORT: String(PORT), SLOWMO: ask.headed ? '350' : '0' } });
  let ended = false, buffer = '', stderr = '';
  child.stdout.on('data', (d) => {
    buffer += d;
    const parts = buffer.split('\n'); buffer = parts.pop();
    for (const line of parts) {
      if (line.startsWith('@@')) { if (line.includes('"type":"end"')) ended = true; res.write(line.slice(2) + '\n'); } else if (line.trim()) console.log(line);
    }
  });
  child.stderr.on('data', (d) => { stderr += d; process.stderr.write(d); });
  child.on('error', (e) => { stderr += e.message; });
  child.on('close', () => { running = null; if (!ended) res.write(JSON.stringify({ type: 'end', problem: stderr.slice(0, 500) || 'Playwright stopped before finishing.' }) + '\n'); res.end(); });
  res.on('close', () => { if (running === child) child.kill('SIGINT'); });
}

http.createServer((req, res) => {
  let url;
  try { url = decodeURIComponent(new URL(req.url, 'http://x').pathname); } catch { return send(res, 400, 'Bad request', 'text/plain'); }
  if (url === '/api/run' && req.method === 'POST') return run(req, res);
  if (url.startsWith('/report/')) return serveFile(res, path.join(ROOT, 'playwright-report'), url.slice(8));
  return serveFile(res, path.join(ROOT, 'site'), url.slice(1));
}).listen(PORT, '127.0.0.1', () => console.log(`Tokri is at http://localhost:${PORT}\nLaunch tests from http://localhost:${PORT}/tests.html`));
