import { $, chrome, esc } from './app.js';
chrome();
const SUITES = [
  ['sanity', 'Sanity', 'Is the site up and usable? The quick check.'],
  ['regression', 'Regression', 'Search, filters, cart, checkout and dashboard in depth.'],
  ['interactions', 'Interactions', 'Alerts, popups, frames, keyboard, drag and drop, files.'],
  ['api', 'API and network', 'JSON data, mocked responses, failures and slow networks.'],
  ['a11y', 'Accessibility', 'Automated WCAG checks on every page.'],
  ['mobile', 'Mobile', 'The sanity suite on a phone-sized screen.'],
  ['visual', 'Visual', 'Compares screenshots with the saved ones.'],
  ['all', 'Everything', 'Desktop and mobile, all suites except visual.'],
  ['failure', 'Failure example', 'One test that fails on purpose, to show the report.'],
];
$('#suites').insertAdjacentHTML('beforeend', SUITES.map(([id, name, about], i) => `<label><input type="radio" name="suite" value="${id}" ${i ? '' : 'checked'}><strong>${name}</strong><small>${about}</small></label>`).join(''));

let total = 0, passed = 0, failed = 0, stopper;
const secs = (ms) => (ms / 1000).toFixed(1) + ' s';
function paint() {
  $('#passed').textContent = passed; $('#failed').textContent = failed;
  $('#ok').style.width = `${(passed / (total || 1)) * 100}%`; $('#bad').style.width = `${(failed / (total || 1)) * 100}%`;
}
function addTest(t) {
  if (t.status === 'passed') passed++; else if (t.status !== 'skipped') failed++;
  const cls = ['passed', 'skipped'].includes(t.status) ? t.status : 'failed';
  $('#log').insertAdjacentHTML('beforeend', `<li class="${cls}"><span><span class="sr">${cls}: </span>${esc(t.title)}<small>${esc(t.file)}${t.project === 'mobile' ? ', mobile' : ''}</small></span><span class="muted">${secs(t.ms)}</span>${t.error ? `<pre>${esc(t.error)}</pre>` : ''}</li>`);
  $('#log').scrollTop = $('#log').scrollHeight;
  paint();
}
function reset() { total = passed = failed = 0; $('#log').innerHTML = ''; $('#log').hidden = $('#board').hidden = false; $('#report').hidden = true; $('#time').textContent = ''; paint(); }

const local = ['localhost', '127.0.0.1'].includes(location.hostname);
if (!local) {
  $('#hosted').hidden = false; $('#go').disabled = $('#headed').disabled = true;
  try {
    const res = await fetch('data/last-run.json');
    if (!res.ok) throw new Error();
    const run = await res.json();
    reset(); total = run.tests.length; run.tests.forEach(addTest);
    $('#log').scrollTop = 0;
    $('#heading').textContent = 'Last saved run'; $('#sub').textContent = new Date(run.finishedAt).toLocaleString('en-IN', { dateStyle: 'long', timeStyle: 'short' }); $('#time').textContent = secs(run.ms);
  } catch { $('#heading').textContent = 'No saved run yet'; $('#sub').textContent = 'Run “npm run publish-results” to save one here.'; }
}

$('#stop').onclick = () => stopper?.abort();
$('#run').onsubmit = async (e) => {
  e.preventDefault();
  const suite = $('[name=suite]:checked').value, name = SUITES.find((s) => s[0] === suite)[1];
  reset(); stopper = new AbortController();
  $('#go').disabled = true; $('#stop').hidden = false;
  $('#heading').textContent = `Running ${name}`; $('#sub').textContent = 'Starting the browser';
  let end;
  try {
    const res = await fetch('api/run', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ suite, headed: $('#headed').checked }), signal: stopper.signal });
    if (!res.ok) throw new Error((await res.json()).error);
    const reader = res.body.pipeThrough(new TextDecoderStream()).getReader();
    let buffer = '';
    for (;;) {
      const { value, done } = await reader.read();
      if (done) break;
      buffer += value;
      const parts = buffer.split('\n'); buffer = parts.pop();
      for (const part of parts.filter(Boolean)) {
        const msg = JSON.parse(part);
        if (msg.type === 'begin') { total = msg.total; $('#sub').textContent = `${total} ${total === 1 ? 'test' : 'tests'}`; }
        if (msg.type === 'test') addTest(msg);
        if (msg.type === 'end') end = msg;
      }
    }
    if (!end || end.problem) throw new Error(end?.problem || 'The run ended early. Look at the terminal for details.');
    $('#heading').textContent = failed ? `${name}: ${failed} failed` : `${name}: all ${passed} passed`;
    $('#time').textContent = `in ${secs(end.ms)}`; $('#report').hidden = false;
  } catch (err) {
    const stopped = err.name === 'AbortError';
    $('#heading').textContent = stopped ? 'Run stopped' : 'The tests could not run';
    $('#sub').textContent = stopped ? 'Start it again whenever you like.' : err.message;
  }
  $('#go').disabled = false; $('#stop').hidden = true;
};
