import { art } from './art.js';

export const $ = (sel, root = document) => root.querySelector(sel);
export const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
export const rupees = (n) => '₹' + Number(n).toLocaleString('en-IN');
export const MAX_QTY = 10;

export async function getJSON(name) {
  const res = await fetch(`data/${name}.json`);
  if (!res.ok) throw new Error(`${name}.json returned ${res.status}`);
  return res.json();
}

/* ---- saved state ---- */
export const store = {
  get: (key, fallback) => { try { return JSON.parse(localStorage.getItem('tokri.' + key)) ?? fallback; } catch { return fallback; } },
  set: (key, value) => localStorage.setItem('tokri.' + key, JSON.stringify(value)),
  remove: (key) => localStorage.removeItem('tokri.' + key),
};
export const cart = {
  all: () => store.get('cart', {}),
  count: () => Object.values(cart.all()).reduce((a, b) => a + b, 0),
  set(id, qty) {
    const items = cart.all();
    if (qty > MAX_QTY) { alert(`You can order up to ${MAX_QTY} of one item.`); qty = MAX_QTY; }
    if (qty <= 0) delete items[id]; else items[id] = qty;
    store.set('cart', items);
    paintCount();
  },
  add(product, qty = 1) {
    cart.set(product.id, (cart.all()[product.id] ?? 0) + qty);
    toast(`${product.name} added to cart`);
  },
  clear() { store.set('cart', {}); store.remove('coupon'); store.remove('notes'); paintCount(); },
};
function paintCount() { const el = $('#cart-count'); if (el) el.textContent = cart.count(); }

/* ---- shared page furniture ---- */
const TABS = [['index.html', 'Home'], ['shop.html', 'Shop'], ['cart.html', 'Cart'], ['help.html', 'Help'], ['dashboard.html', 'Dashboard'], ['tests.html', 'Test runner']];
export function chrome() {
  const here = location.pathname.split('/').pop().replace(/\.html$/, '') || 'index';
  const links = TABS.map(([href, name]) => `<a href="${href}" ${href === here + '.html' ? 'aria-current="page"' : ''}>${name}${name === 'Cart' ? ' <span class="count" id="cart-count" data-testid="cart-count">0</span>' : ''}</a>`).join('');
  document.body.insertAdjacentHTML('afterbegin', `<a class="skip" href="#main">Skip to content</a><header class="top"><div class="wrap"><a class="logo" href="index.html">Tokri</a><nav class="tabs" aria-label="Main">${links}</nav></div></header>`);
  document.body.insertAdjacentHTML('beforeend', '<footer><div class="wrap"><p>Tokri is a demonstration store. No real orders are taken and nothing is charged.</p></div></footer><div id="toasts" role="status" aria-live="polite"></div>');
  const tabs = $('.tabs'), current = $('.tabs [aria-current]');
  if (current) tabs.scrollLeft = current.offsetLeft - tabs.offsetLeft - 40;
  paintCount();
  addEventListener('storage', paintCount);
}
let toastTimer;
export function toast(message) {
  $('#toasts').innerHTML = `<div class="toast">${esc(message)}</div>`;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { $('#toasts').innerHTML = ''; }, 3000);
}

/* ---- product shelf: click, hover, drag and right-click ---- */
export function shelf(root, products) {
  root.classList.add('shelf');
  root.innerHTML = products.map((p) => `
    <article class="item" data-testid="product" data-id="${p.id}" aria-label="${esc(p.name)}">
      <div class="stand" tabindex="0" role="group" aria-label="${esc(p.name)} details" draggable="${p.stock > 0}">${art(p.id)}<span class="tip" role="tooltip">${esc(p.about)} ${esc(p.brand)}.</span></div>
      <div class="tag" data-testid="price">${rupees(p.price)}<s>${rupees(p.mrp)}</s></div>
      <div class="txt"><h3>${esc(p.name)}</h3><span>${esc(p.unit)}</span></div>
      <div class="act"><button ${p.stock ? '' : 'disabled'} aria-label="${p.stock ? 'Add to cart' : 'Sold out'}, ${esc(p.name)}">${p.stock ? 'Add to cart' : 'Sold out'}</button></div>
    </article>`).join('');
  const find = (node) => products.find((p) => p.id === node.closest('.item')?.dataset.id);
  root.onclick = (e) => { if (e.target.closest('.act button')) cart.add(find(e.target)); };
  root.ondragstart = (e) => e.dataTransfer.setData('text/plain', find(e.target).id);
  root.oncontextmenu = (e) => {
    const p = find(e.target);
    if (!p?.stock) return;
    e.preventDefault();
    $('.menu')?.remove();
    const menu = document.createElement('div');
    menu.className = 'menu';
    menu.setAttribute('role', 'menu');
    menu.style.cssText = `left:${Math.min(e.pageX, innerWidth - 210)}px;top:${e.pageY}px`;
    menu.innerHTML = '<button role="menuitem">Add 1</button><button role="menuitem">Add 5</button>';
    menu.onclick = (ev) => { cart.add(p, ev.target.textContent === 'Add 5' ? 5 : 1); menu.remove(); };
    document.body.append(menu);
    menu.firstChild.focus();
  };
}
addEventListener('click', (e) => { if (!e.target.closest('.menu')) $('.menu')?.remove(); });
addEventListener('keydown', (e) => {
  if (e.key === 'Escape') $('.menu')?.remove();
  if (e.key === '/' && !e.target.matches('input,textarea,select') && $('#search')) { e.preventDefault(); $('#search').focus(); }
});

/* ---- search box with suggestions ---- */
export function searchBox(input, list, products, onPick) {
  let hits = [], active = -1, timer;
  const close = () => { list.hidden = true; active = -1; input.setAttribute('aria-expanded', 'false'); input.removeAttribute('aria-activedescendant'); };
  const mark = () => [...list.children].forEach((li, i) => {
    li.setAttribute('aria-selected', i === active);
    if (i === active) input.setAttribute('aria-activedescendant', li.id);
  });
  const pick = (p) => { input.value = p.name; close(); onPick(p.name); };
  const show = () => {
    const q = input.value.trim().toLowerCase();
    if (!q) return close();
    hits = products.filter((p) => p.name.toLowerCase().includes(q) || p.category.toLowerCase().includes(q)).slice(0, 6);
    active = -1;
    list.innerHTML = hits.length
      ? hits.map((p, i) => `<li role="option" id="hit-${i}" aria-selected="false">${art(p.id)}<span>${esc(p.name)}</span><b>${rupees(p.price)}</b></li>`).join('')
      : `<li class="none" role="option" aria-disabled="true" aria-selected="false">No items match “${esc(input.value.trim())}”</li>`;
    list.hidden = false;
    input.setAttribute('aria-expanded', 'true');
  };
  input.addEventListener('input', () => { clearTimeout(timer); timer = setTimeout(show, 150); });
  input.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown' && !list.hidden && hits.length) { e.preventDefault(); active = (active + 1) % hits.length; mark(); }
    else if (e.key === 'ArrowUp' && !list.hidden && hits.length) { e.preventDefault(); active = (active - 1 + hits.length) % hits.length; mark(); }
    else if (e.key === 'Enter') { e.preventDefault(); clearTimeout(timer); if (active >= 0) pick(hits[active]); else { close(); onPick(input.value.trim()); } }
    else if (e.key === 'Escape') close();
  });
  list.addEventListener('mousedown', (e) => {
    e.preventDefault();
    const i = [...list.children].indexOf(e.target.closest('li'));
    if (hits[i]) pick(hits[i]);
  });
  input.addEventListener('blur', close);
}
export const searchMarkup = (value = '') => `<div class="search"><label for="search" class="sr">Search for groceries</label><input id="search" type="text" role="combobox" aria-expanded="false" aria-controls="suggestions" aria-autocomplete="list" autocomplete="off" placeholder="Search for atta, milk, mangoes" value="${esc(value)}"><ul class="suggest" id="suggestions" role="listbox" aria-label="Suggestions" hidden></ul></div>`;

/** Hand the browser a file to save. */
export function download(name, text, type) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([text], { type }));
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
