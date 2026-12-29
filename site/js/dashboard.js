import { $, chrome, download, esc, getJSON, rupees, store } from './app.js';
chrome();
const view = $('#view');
const PER_PAGE = 8;
const midnight = (d = new Date()) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
const short = (d) => d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });

// Sign-in is a demonstration gate for the tests, not real protection.
function login() {
  $('#logout').hidden = true;
  view.innerHTML = `<form class="login" id="login" novalidate><p>Demo sign-in: username <code>manager</code>, password <code>basket123</code></p>
    <div class="field"><label for="user">Username</label><input id="user" autocomplete="username"></div>
    <div class="field"><label for="pass">Password</label><input id="pass" type="password" autocomplete="current-password"></div>
    <div class="error" id="login-error" role="alert"></div><br><button>Sign in</button></form>`;
  $('#login').onsubmit = (e) => {
    e.preventDefault();
    if ($('#user').value === 'manager' && $('#pass').value === 'basket123') { store.set('auth', { user: 'manager' }); board(); }
    else $('#login-error').textContent = 'That username and password do not match';
  };
}
$('#logout').onclick = () => { store.remove('auth'); login(); };

async function board() {
  $('#logout').hidden = false;
  let base, products;
  try { [base, products] = await Promise.all([getJSON('orders'), getJSON('products')]); }
  catch { view.innerHTML = '<p role="alert">Orders could not be loaded. Refresh the page to try again.</p>'; return; }
  const today = midnight();
  const back = (n) => new Date(today.getFullYear(), today.getMonth(), today.getDate() - n);
  const orders = [...base.map((o) => ({ ...o, date: back(o.daysAgo) })), ...store.get('orders', []).map((o) => ({ ...o, date: new Date(o.placedOn + 'T00:00') }))].reverse();
  const state = { days: 14, status: '', find: '', sort: 'date', dir: -1, page: 0 };

  view.innerHTML = `<div class="bar"><label for="range">Show <select id="range"><option value="7">Last 7 days</option><option value="14" selected>Last 14 days</option><option value="30">Last 30 days</option></select></label><button class="plain" id="export">Export orders as CSV</button></div>
    <dl class="tiles" id="tiles"></dl>
    <div class="charts"><section><h2>Sales by day</h2><div class="chart" id="sales"></div></section><section><h2>Best sellers</h2><div class="chart" id="best"></div></section></div>
    <section style="padding-bottom:4rem"><h2>Orders</h2><div class="bar filters"><label for="find">Customer <input id="find" type="search"></label><label for="status">Status <select id="status"><option value="">All</option><option>Packing</option><option>Out for delivery</option><option>Delivered</option><option>Cancelled</option></select></label></div>
    <div class="scroll" tabindex="0" role="region" aria-label="Orders table"><table id="orders"><thead><tr>${[['id', 'Order'], ['date', 'Date'], ['customer', 'Customer'], ['status', 'Status'], ['total', 'Total']].map(([k, n]) => `<th data-key="${k}" ${k === 'total' ? 'class="num"' : ''}><button>${n}</button></th>`).join('')}</tr></thead><tbody></tbody></table></div>
    <div class="pager"><button class="plain" id="prev">Previous</button><span id="page" data-testid="page-label"></span><button class="plain" id="next">Next</button></div></section>`;

  const inRange = () => orders.filter((o) => o.date >= back(state.days - 1));
  const rows = () => inRange().filter((o) => (!state.status || o.status === state.status) && o.customer.toLowerCase().includes(state.find))
    .sort((a, b) => (a[state.sort] > b[state.sort] ? 1 : a[state.sort] < b[state.sort] ? -1 : 0) * state.dir);

  function drawTop() {
    const all = inRange(), good = all.filter((o) => o.status !== 'Cancelled'), sales = good.reduce((s, o) => s + o.total, 0);
    $('#tiles').innerHTML = [['Sales', rupees(sales), 'sales'], ['Orders', all.length, 'orders'], ['Average order', rupees(good.length ? Math.round(sales / good.length) : 0), 'average'], ['Cancelled', all.length - good.length, 'cancelled']]
      .map(([k, v, id]) => `<div class="tile"><dt>${k}</dt><dd data-testid="kpi-${id}">${v}</dd></div>`).join('');
    const days = Array.from({ length: state.days }, (_, i) => { const d = back(state.days - 1 - i); return { d, v: good.filter((o) => +o.date === +d).reduce((s, o) => s + o.total, 0) }; });
    columns($('#sales'), days);
    const sold = {};
    good.forEach((o) => o.items.forEach((i) => { sold[i.id] = (sold[i.id] ?? 0) + i.qty; }));
    bars($('#best'), Object.entries(sold).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([id, v]) => ({ name: products.find((p) => p.id === id)?.name ?? id, v })));
  }
  function drawTable() {
    const list = rows(), pages = Math.max(1, Math.ceil(list.length / PER_PAGE));
    state.page = Math.min(state.page, pages - 1);
    $('#orders tbody').innerHTML = list.slice(state.page * PER_PAGE, (state.page + 1) * PER_PAGE).map((o) => `<tr><td>${esc(o.id)}</td><td>${short(o.date)}</td><td>${esc(o.customer)}</td><td><span class="status ${o.status.split(' ')[0]}">${esc(o.status)}</span></td><td class="num">${rupees(o.total)}</td></tr>`).join('') || '<tr><td colspan="5">No orders match.</td></tr>';
    document.querySelectorAll('#orders th').forEach((th) => { if (th.dataset.key === state.sort) th.setAttribute('aria-sort', state.dir > 0 ? 'ascending' : 'descending'); else th.removeAttribute('aria-sort'); });
    $('#page').textContent = `Page ${state.page + 1} of ${pages}`;
    $('#prev').disabled = state.page === 0; $('#next').disabled = state.page >= pages - 1;
  }
  const change = (patch) => { Object.assign(state, { page: 0 }, patch); drawTable(); };
  $('#range').onchange = (e) => { change({ days: Number(e.target.value) }); drawTop(); };
  $('#find').oninput = (e) => change({ find: e.target.value.trim().toLowerCase() });
  $('#status').onchange = (e) => change({ status: e.target.value });
  $('#prev').onclick = () => change({ page: state.page - 1 });
  $('#next').onclick = () => change({ page: state.page + 1 });
  $('#orders thead').onclick = (e) => { const key = e.target.closest('th')?.dataset.key; if (key) change({ sort: key, dir: state.sort === key ? -state.dir : 1 }); };
  $('#export').onclick = () => {
    const cell = (v) => `"${String(v).replace(/^[=+\-@]/, "'$&").replace(/"/g, '""')}"`;
    download('tokri-orders.csv', ['Order,Date,Customer,Status,Total', ...rows().map((o) => [o.id, short(o.date), o.customer, o.status, o.total].map(cell).join(','))].join('\n'), 'text/csv');
  };
  drawTop(); drawTable();
}

/* ---- charts: plain SVG with a tooltip on hover and keyboard focus ---- */
function tooltip(root) {
  const tip = document.createElement('div'); tip.className = 'float'; tip.hidden = true; root.append(tip);
  root.querySelectorAll('g[data-tip]').forEach((g) => {
    const show = () => { const b = g.querySelector('.bar-mark').getBoundingClientRect(), r = root.getBoundingClientRect(); tip.textContent = g.dataset.tip; tip.hidden = false; tip.style.left = `${b.left - r.left + b.width / 2}px`; tip.style.top = `${b.top - r.top}px`; };
    g.onmouseenter = show; g.onfocus = show; g.onmouseleave = g.onblur = () => { tip.hidden = true; };
  });
}
function columns(root, days) {
  const W = 640, H = 260, L = 48, B = 28, T = 10, peak = Math.max(...days.map((d) => d.v), 1);
  const step = [250, 500, 1000, 2000, 2500, 5000, 10000, 25000, 50000].find((s) => peak / s <= 4) ?? Math.ceil(peak / 4), top = Math.ceil(peak / step) * step;
  const y = (v) => T + (H - T - B) * (1 - v / top), slot = (W - L) / days.length, w = Math.min(24, slot - 4), every = Math.ceil(days.length / 7);
  let s = '';
  for (let v = 0; v <= top; v += step) s += `<line class="${v ? 'grid' : 'base'}" x1="${L}" x2="${W}" y1="${y(v)}" y2="${y(v)}"/><text x="${L - 8}" y="${y(v) + 4}" text-anchor="end">${rupees(v)}</text>`;
  days.forEach(({ d, v }, i) => {
    const x = L + slot * i + (slot - w) / 2, h = y(0) - y(v), r = Math.min(4, h);
    s += `<g data-tip="${short(d)}: ${rupees(v)}" tabindex="0" role="img" aria-label="${short(d)}, ${rupees(v)}"><rect x="${L + slot * i}" y="${T}" width="${slot}" height="${H - B - T}" fill="transparent"/><path class="bar-mark" d="M${x} ${y(0)}v${-(h - r)}q0-${r} ${r}-${r}h${w - 2 * r}q${r} 0 ${r} ${r}v${h - r}z"/></g>`;
    if (i % every === 0) s += `<text x="${x + w / 2}" y="${H - 8}" text-anchor="middle">${short(d)}</text>`;
  });
  root.innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="group" aria-label="Sales by day">${s}</svg>`;
  tooltip(root);
}
function bars(root, list) {
  const W = 400, row = 40, L = 130, top = Math.max(...list.map((b) => b.v), 1);
  root.innerHTML = `<svg viewBox="0 0 ${W} ${row * list.length}" role="group" aria-label="Best sellers by units">${list.map((b, i) => {
    const w = Math.max(8, (W - L - 40) * (b.v / top)), y = i * row + 10;
    return `<g data-tip="${esc(b.name)}: ${b.v} sold" tabindex="0" role="img" aria-label="${esc(b.name)}, ${b.v} sold"><text x="${L - 10}" y="${y + 14}" text-anchor="end">${esc(b.name)}</text><path class="bar-mark" d="M${L} ${y}h${w - 4}q4 0 4 4v12q0 4-4 4h${-(w - 4)}z"/><text class="v" x="${L + w + 8}" y="${y + 15}">${b.v}</text></g>`;
  }).join('')}</svg>`;
  tooltip(root);
}
if (store.get('auth')) board(); else login();
