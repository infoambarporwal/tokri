import { $, chrome, getJSON, searchBox, searchMarkup, shelf, store, toast } from './app.js';
chrome();
$('#searchbox').innerHTML = searchMarkup();

const tick = () => {
  const now = new Date(), end = new Date(now);
  end.setHours(24, 0, 0, 0);
  const s = Math.max(0, Math.floor((end - now) / 1000));
  $('#countdown').textContent = [s / 3600, (s / 60) % 60, s % 60].map((n) => String(Math.floor(n)).padStart(2, '0')).join(':');
};
tick(); setInterval(tick, 1000);

try {
  const products = await getJSON('products');
  shelf($('#deals'), ['brinjal', 'mango', 'milk', 'dal', 'apple', 'chai'].map((id) => products.find((p) => p.id === id)).filter(Boolean));
  searchBox($('#search'), $('#suggestions'), products, (q) => { location.href = 'shop.html?q=' + encodeURIComponent(q); });
} catch {
  $('#deals').innerHTML = '<p role="alert">Prices could not be loaded. Refresh the page to try again.</p>';
}

$('#newsletter').addEventListener('submit', (e) => {
  e.preventDefault();
  const ok = /^\S+@\S+\.\S+$/.test($('#email').value);
  $('#email').setAttribute('aria-invalid', !ok);
  $('#email-error').textContent = ok ? '' : 'Enter an email address like name@example.com';
  if (ok) { toast('You’re on the list'); e.target.reset(); }
});

// First visit only: the welcome offer.
const offer = $('#offer');
if (!store.get('offerSeen', false)) setTimeout(() => offer.showModal(), 600);
offer.addEventListener('close', () => store.set('offerSeen', true));
$('#offer-close').onclick = () => offer.close();
$('#offer-use').onclick = () => { store.set('savedCode', 'TOKRI10'); offer.close(); toast('Code saved for your cart'); };
