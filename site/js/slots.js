const $ = (s) => document.querySelector(s);
const stores = await (await fetch('../data/stores.json')).json();
const store = stores.find((s) => s.id === new URLSearchParams(location.search).get('store'));
$('#list').innerHTML = (store?.slots ?? []).map((t) => `<label style="display:inline-block;margin-right:1rem"><input type="radio" name="slot" value="${t}">${t}</label>`).join('');
$('#list').onchange = (e) => { $('#picked').textContent = `Slot held: ${e.target.value}`; };
