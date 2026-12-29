import { art } from './art.js';
import { $, cart, chrome, download, esc, getJSON, rupees, store } from './app.js';
chrome();
const view = $('#view');
const [products, coupons] = await Promise.all([getJSON('products'), getJSON('coupons')]);
const localDate = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const lines = () => Object.entries(cart.all()).map(([id, qty]) => ({ ...products.find((p) => p.id === id), qty })).filter((l) => l.name);

function totals() {
  const subtotal = lines().reduce((s, l) => s + l.price * l.qty, 0);
  const code = store.get('coupon'), rule = coupons[code];
  const discount = rule && subtotal >= rule.minimum ? Math.round(rule.flat ?? (subtotal * rule.percent) / 100) : 0;
  const delivery = subtotal >= 500 ? 0 : 30;
  return { subtotal, code, discount, delivery, total: subtotal - discount + delivery };
}

function drawLines() {
  const notes = store.get('notes', {});
  $('#lines').innerHTML = lines().map((l) => `
    <div class="line" data-testid="cart-line" data-id="${l.id}" role="group" aria-label="${esc(l.name)}">${art(l.id)}
      <div><strong>${esc(l.name)}</strong> <span class="muted">${esc(l.unit)}</span><div class="note" data-testid="note" title="Double-click to edit">${esc(notes[l.id] ?? 'Double-click to add a note')}</div></div>
      <div class="qty"><button class="plain" data-step="-1" aria-label="One less ${esc(l.name)}">−</button><input inputmode="numeric" value="${l.qty}" aria-label="Quantity of ${esc(l.name)}"><button class="plain" data-step="1" aria-label="One more ${esc(l.name)}">+</button></div>
      <div><strong data-testid="line-total">${rupees(l.price * l.qty)}</strong><br><button class="link" data-remove aria-label="Remove ${esc(l.name)}">Remove</button></div>
    </div>`).join('');
  const t = totals();
  $('#sum').innerHTML = `<dt>Items</dt><dd data-testid="subtotal">${rupees(t.subtotal)}</dd>
    ${t.discount ? `<dt>Code ${esc(t.code)}</dt><dd data-testid="discount">−${rupees(t.discount)}</dd>` : ''}
    <dt>Delivery</dt><dd data-testid="delivery">${t.delivery ? rupees(t.delivery) : 'Free'}</dd>
    <dt class="total">To pay</dt><dd class="total" data-testid="total">${rupees(t.total)}</dd>`;
}
const refresh = () => (lines().length ? drawLines() : drawEmpty());
const drawEmpty = () => { view.innerHTML = '<p>Your cart is empty. Add a few things and they will show up here.</p><p><a class="btn" href="shop.html">Go to the shop</a></p><br>'; };

function drawCart() {
  const tomorrow = new Date(); tomorrow.setDate(tomorrow.getDate() + 1);
  view.innerHTML = `<div class="cart"><section aria-label="Items"><div id="lines"></div><dl class="sum" id="sum"></dl>
    <div class="error" id="coupon-error" role="alert"></div>
    <button class="plain" id="coupon">Use a discount code</button> <button class="link" id="empty">Empty cart</button></section>
  <form class="panel" id="checkout" novalidate aria-label="Delivery details"><h2>Delivery details</h2><br>
    <div class="field"><label for="name">Full name</label><input id="name" autocomplete="name" aria-describedby="name-error"><div class="error" id="name-error"></div></div>
    <div class="row2"><div class="field"><label for="phone">Mobile number</label><input id="phone" type="tel" autocomplete="tel-national" aria-describedby="phone-error"><div class="error" id="phone-error"></div></div>
    <div class="field"><label for="pin">PIN code</label><input id="pin" inputmode="numeric" autocomplete="postal-code" aria-describedby="pin-error"><div class="error" id="pin-error"></div></div></div>
    <div class="field"><label for="address">Address</label><textarea id="address" rows="2" autocomplete="street-address" aria-describedby="address-error"></textarea><div class="error" id="address-error"></div></div>
    <div class="row2"><div class="field"><label for="date">Delivery date</label><input id="date" type="date" min="${localDate(tomorrow)}" aria-describedby="date-error"><div class="error" id="date-error"></div></div>
    <div class="field"><label for="slot">Time slot</label><select id="slot"><optgroup label="Morning"><option value="7-9">7 to 9 am</option><option value="9-11">9 to 11 am</option></optgroup><optgroup label="Evening"><option value="5-7">5 to 7 pm</option><option value="7-9pm">7 to 9 pm</option></optgroup></select></div></div>
    <fieldset><legend>Pay with</legend><label><input type="radio" name="pay" value="UPI" checked>UPI</label><label><input type="radio" name="pay" value="Card">Card on delivery</label><label><input type="radio" name="pay" value="Cash">Cash on delivery</label></fieldset>
    <p><label style="font-weight:400"><input type="checkbox" id="swap">Replace sold-out items with something similar</label></p>
    <button>Place order</button></form></div>`;
  drawLines();

  $('#lines').onclick = (e) => {
    const id = e.target.closest('.line')?.dataset.id, name = products.find((p) => p.id === id)?.name;
    if (e.target.dataset.step) { const next = cart.all()[id] + Number(e.target.dataset.step); if (next > 0) { cart.set(id, next); refresh(); } }
    if ('remove' in e.target.dataset && confirm(`Remove ${name} from your cart?`)) { cart.set(id, 0); refresh(); }
  };
  $('#lines').onchange = (e) => {
    if (!e.target.closest('.qty')) return;
    const id = e.target.closest('.line').dataset.id, qty = parseInt(e.target.value, 10);
    if (qty > 0) cart.set(id, qty);
    refresh();
  };
  $('#lines').ondblclick = (e) => {
    const note = e.target.closest('.note');
    if (!note || note.querySelector('input')) return;
    const id = note.closest('.line').dataset.id, notes = store.get('notes', {});
    note.innerHTML = `<input aria-label="Note" value="${esc(notes[id] ?? '')}">`;
    const input = note.firstChild; input.focus();
    input.onkeydown = (ev) => {
      if (ev.key === 'Enter') { ev.preventDefault(); if (input.value.trim()) notes[id] = input.value.trim(); else delete notes[id]; store.set('notes', notes); drawLines(); }
      if (ev.key === 'Escape') drawLines();
    };
  };
  $('#coupon').onclick = () => {
    const typed = prompt('Enter your discount code', store.get('savedCode', ''));
    if (typed === null) return;
    const code = typed.trim().toUpperCase(), rule = coupons[code];
    const problem = !rule ? `“${code}” is not a code we recognise` : totals().subtotal < rule.minimum ? `Spend ${rupees(rule.minimum)} or more to use ${code}` : '';
    $('#coupon-error').textContent = problem;
    if (problem) store.remove('coupon'); else store.set('coupon', code);
    refresh();
  };
  $('#empty').onclick = () => { if (confirm('Remove everything from your cart?')) { cart.clear(); refresh(); } };

  $('#checkout').onsubmit = (e) => {
    e.preventDefault();
    const val = (id) => $('#' + id).value.trim();
    const problems = {
      name: val('name').length < 2 && 'Enter your full name',
      phone: !/^[6-9]\d{9}$/.test(val('phone')) && 'Enter a 10-digit mobile number',
      pin: !/^[1-9]\d{5}$/.test(val('pin')) && 'Enter a 6-digit PIN code',
      address: val('address').length < 8 && 'Enter your full address',
      date: (!val('date') || val('date') < $('#date').min) && 'Choose a date from tomorrow onwards',
    };
    let first;
    for (const [id, text] of Object.entries(problems)) {
      $(`#${id}-error`).textContent = text || '';
      $('#' + id).setAttribute('aria-invalid', Boolean(text));
      if (text) first ??= $('#' + id);
    }
    if (first) return first.focus();
    const orders = store.get('orders', []);
    const t = totals();
    const order = { id: `TK-${2001 + orders.length}`, placedOn: localDate(new Date()), customer: val('name'), items: lines().map(({ id, name, qty, price }) => ({ id, name, qty, price })), total: t.total, status: 'Packing', pay: $('[name=pay]:checked').value, date: val('date'), slot: $('#slot').selectedOptions[0].text };
    store.set('orders', [...orders, order]);
    cart.clear();
    drawDone(order);
  };
}

function drawDone(o) {
  $('h1').textContent = 'Order placed';
  view.innerHTML = `<div class="done" role="status"><p>Thank you, ${esc(o.customer)}. Order <strong data-testid="order-id">${o.id}</strong> arrives on ${esc(o.date)}, ${esc(o.slot)}.</p>
    <p>You will pay <strong>${rupees(o.total)}</strong> by ${esc(o.pay)}.</p><button id="invoice">Download invoice</button> <a class="btn plain" href="shop.html">Keep shopping</a></div>`;
  $('#invoice').onclick = () => download(`invoice-${o.id}.txt`, [`Tokri invoice ${o.id}`, `Customer: ${o.customer}`, '', ...o.items.map((i) => `${i.name} x ${i.qty}  Rs ${i.price * i.qty}`), '', `Total: Rs ${o.total}`].join('\n'), 'text/plain');
}
if (lines().length) drawCart(); else drawEmpty();
