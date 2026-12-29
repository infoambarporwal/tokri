import { $, cart, chrome, esc, getJSON, rupees, searchBox, searchMarkup, shelf } from './app.js';
chrome();
let query = new URLSearchParams(location.search).get('q') ?? '';
$('#searchbox').innerHTML = searchMarkup(query);

try {
  const products = await getJSON('products');
  const unique = (list) => [...new Set(list)];
  $('#category').insertAdjacentHTML('beforeend', unique(products.map((p) => p.category)).map((c) => `<option>${esc(c)}</option>`).join(''));
  $('#diet').innerHTML = unique(products.flatMap((p) => p.diet)).map((d) => `<option>${esc(d)}</option>`).join('');
  $('#brand-list').innerHTML = unique(products.map((p) => p.brand)).map((b) => `<label><input type="checkbox" value="${esc(b)}">${esc(b)}</label>`).join('');

  const brands = () => [...document.querySelectorAll('#brand-list :checked')].map((i) => i.value);
  const draw = () => {
    const q = query.toLowerCase(), category = $('#category').value, chosen = brands(), max = Number($('#max').value);
    const diets = [...$('#diet').selectedOptions].map((o) => o.value);
    const found = products.filter((p) => (!q || (p.name + ' ' + p.category).toLowerCase().includes(q)) && (!category || p.category === category)
      && (!chosen.length || chosen.includes(p.brand)) && diets.every((d) => p.diet.includes(d)) && p.price <= max);
    const by = { low: (a, b) => a.price - b.price, high: (a, b) => b.price - a.price, name: (a, b) => a.name.localeCompare(b.name) }[$('#sort').value];
    if (by) found.sort(by);
    $('#max-out').textContent = rupees(max);
    $('#brand-button').textContent = chosen.length === 0 ? 'Any brand' : chosen.length === 1 ? chosen[0] : `${chosen.length} brands`;
    $('#result-count').textContent = `${found.length} ${found.length === 1 ? 'item' : 'items'}`;
    shelf($('#products'), found);
    if (!found.length) $('#products').innerHTML = '<p>Nothing matches. Clear a filter or search for something else.</p>';
  };
  draw();
  ['category', 'diet', 'sort', 'max', 'brand-list'].forEach((id) => $('#' + id).addEventListener('input', draw));
  searchBox($('#search'), $('#suggestions'), products, (q) => { query = q; draw(); });

  const openBrands = (open) => { $('#brand-list').hidden = !open; $('#brand-button').setAttribute('aria-expanded', open); };
  $('#brand-button').onclick = () => openBrands($('#brand-list').hidden);
  addEventListener('click', (e) => { if (!e.target.closest('.multi')) openBrands(false); });
  $('.multi').addEventListener('keydown', (e) => { if (e.key === 'Escape') { openBrands(false); $('#brand-button').focus(); } });

  $('#clear').onclick = () => {
    query = ''; $('#search').value = ''; $('#category').value = ''; $('#sort').value = ''; $('#max').value = 600;
    [...$('#diet').options].forEach((o) => { o.selected = false; });
    document.querySelectorAll('#brand-list input').forEach((i) => { i.checked = false; });
    draw();
  };

  const basket = $('#basket');
  basket.ondragover = (e) => { e.preventDefault(); basket.classList.add('over'); };
  basket.ondragleave = () => basket.classList.remove('over');
  basket.ondrop = (e) => {
    e.preventDefault(); basket.classList.remove('over');
    const p = products.find((x) => x.id === e.dataTransfer.getData('text/plain'));
    if (p) { cart.add(p); basket.textContent = `${p.name} is in your cart`; }
  };

  $('#list-file').onchange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const lines = (await file.text()).split(/\r?\n/).map((l) => l.trim().toLowerCase()).filter(Boolean);
    const matched = products.filter((p) => p.stock && lines.some((l) => p.name.toLowerCase().includes(l)));
    matched.forEach((p) => cart.add(p));
    $('#list-result').textContent = `Added ${matched.length} of ${lines.length} items from ${file.name}`;
  };
} catch {
  $('#result-count').textContent = 'Items unavailable';
  $('#products').innerHTML = '<p role="alert">We could not load the shop. Refresh the page to try again.</p>';
}
